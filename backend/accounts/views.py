from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import FacebookProfile
import requests
import re
import logging

logger = logging.getLogger(__name__)
User = get_user_model()


class FacebookTokenLoginView(APIView):
    """Exchange a Facebook access token for DRF JWTs and persist FB profile.

    Flow:
    - Accepts a POST body with {"access_token": string}
    - Calls Graph API /me with a robust set of fields; if FB returns an
      unsupported field error, it removes the field and retries (up to 5x)
    - Upserts Django User and FacebookProfile models
    - Returns {refresh, access, user, facebook_profile}
    """
    permission_classes = [AllowAny]

    def post(self, request):
        logger.info("=== FACEBOOK TOKEN LOGIN DEBUG ===")
        logger.info(f"Request data: {request.data}")
        logger.info(f"Request headers: {dict(request.headers)}")
        
        access_token = request.data.get('access_token')
        logger.info(f"Access token received: {access_token[:20] if access_token else 'None'}...")
        
        if not access_token:
            logger.error("No access_token provided")
            return Response({'detail': 'access_token is required'}, status=status.HTTP_400_BAD_REQUEST)

        # Validate token with Facebook Graph API and get comprehensive data
        try:
            # Start with a broad set of fields; remove unsupported ones dynamically on error
            fields = [
                'id', 'name', 'email', 'first_name', 'last_name', 'picture',
                'verified', 'locale', 'timezone', 'gender', 'birthday',
                'location', 'hometown', 'website', 'link'
            ]

            fb_data = None
            max_attempts = 5
            attempt = 0
            while attempt < max_attempts:
                fields_str = ','.join(fields)
                url = (
                    f"https://graph.facebook.com/v23.0/me?fields={fields_str}"
                    f"&access_token={access_token}"
                )

                logger.info(f"Fetching Facebook data from: {url}")
                fb_response = requests.get(url, timeout=10)
                logger.info(f"Facebook API response status: {fb_response.status_code}")

                if fb_response.status_code == 200:
                    fb_data = fb_response.json()
                    break

                # On error, inspect if it's due to a nonexisting field and remove it, then retry
                try:
                    error_json = fb_response.json()
                except Exception:
                    error_json = {'error': {'message': fb_response.text}}

                error_message = (error_json.get('error') or {}).get('message', '')
                logger.error(f"Facebook API error: {fb_response.status_code} - {error_message}")

                match = re.search(r"nonexisting field \(([^)]+)\)", error_message, re.IGNORECASE)
                if match:
                    bad_field = match.group(1)
                    if bad_field in fields:
                        logger.info(f"Removing unsupported field '{bad_field}' and retrying")
                        fields.remove(bad_field)
                        attempt += 1
                        continue

                # If we can't recover by removing a field, bail out
                return Response({'detail': 'Invalid Facebook access token'}, status=status.HTTP_400_BAD_REQUEST)

            if fb_data is None:
                logger.error("Failed to fetch Facebook data after removing unsupported fields")
                return Response({'detail': 'Invalid Facebook access token'}, status=status.HTTP_400_BAD_REQUEST)

            logger.info(f"Facebook data received: {fb_data}")
            logger.info(f"Facebook user ID: {fb_data.get('id')}")
            logger.info(f"Facebook user name: {fb_data.get('name')}")
            logger.info(f"Facebook user email: {fb_data.get('email')}")

        except Exception as e:
            logger.error(f"Facebook validation failed: {str(e)}")
            return Response({'detail': 'Facebook validation failed'}, status=status.HTTP_400_BAD_REQUEST)

        # Get or create user
        email = fb_data.get('email')
        if not email:
            # Fallback: fabricate unique username/email for POC only
            email = f"fb_{fb_data.get('id')}@example.com"

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'username': email,
                'first_name': fb_data.get('first_name', ''),
                'last_name': fb_data.get('last_name', ''),
            },
        )

        # Update user info if not created
        if not created:
            user.first_name = fb_data.get('first_name', user.first_name)
            user.last_name = fb_data.get('last_name', user.last_name)
            user.save()

        # Create or update Facebook profile with comprehensive data
        fb_profile, profile_created = FacebookProfile.objects.get_or_create(
            facebook_id=fb_data.get('id'),
            defaults={
                'user': user,
                'name': fb_data.get('name', ''),
                'first_name': fb_data.get('first_name', ''),
                'last_name': fb_data.get('last_name', ''),
                'email': fb_data.get('email', ''),
                'picture_url': fb_data.get('picture', {}).get('data', {}).get('url', '') if isinstance(fb_data.get('picture'), dict) else fb_data.get('picture', ''),
                'verified': fb_data.get('verified', False),
                'locale': fb_data.get('locale', ''),
                'timezone': fb_data.get('timezone'),
                'gender': fb_data.get('gender', ''),
                'birthday': fb_data.get('birthday', ''),
                'location_name': fb_data.get('location', {}).get('name', '') if isinstance(fb_data.get('location'), dict) else '',
                'hometown_name': fb_data.get('hometown', {}).get('name', '') if isinstance(fb_data.get('hometown'), dict) else '',
                'bio': fb_data.get('bio', ''),
                'website': fb_data.get('website', ''),
                'link': fb_data.get('link', ''),
            }
        )

        # Update existing profile if not created
        if not profile_created:
            fb_profile.name = fb_data.get('name', fb_profile.name)
            fb_profile.first_name = fb_data.get('first_name', fb_profile.first_name)
            fb_profile.last_name = fb_data.get('last_name', fb_profile.last_name)
            fb_profile.email = fb_data.get('email', fb_profile.email)
            fb_profile.picture_url = fb_data.get('picture', {}).get('data', {}).get('url', fb_profile.picture_url) if isinstance(fb_data.get('picture'), dict) else fb_data.get('picture', fb_profile.picture_url)
            fb_profile.verified = fb_data.get('verified', fb_profile.verified)
            fb_profile.locale = fb_data.get('locale', fb_profile.locale)
            fb_profile.timezone = fb_data.get('timezone', fb_profile.timezone)
            fb_profile.gender = fb_data.get('gender', fb_profile.gender)
            fb_profile.birthday = fb_data.get('birthday', fb_profile.birthday)
            fb_profile.location_name = fb_data.get('location', {}).get('name', fb_profile.location_name) if isinstance(fb_data.get('location'), dict) else fb_profile.location_name
            fb_profile.hometown_name = fb_data.get('hometown', {}).get('name', fb_profile.hometown_name) if isinstance(fb_data.get('hometown'), dict) else fb_profile.hometown_name
            fb_profile.bio = fb_data.get('bio', fb_profile.bio)
            fb_profile.website = fb_data.get('website', fb_profile.website)
            fb_profile.link = fb_data.get('link', fb_profile.link)
            fb_profile.save()

        logger.info(f"Facebook profile {'created' if profile_created else 'updated'} for user {user.username}")

        refresh = RefreshToken.for_user(user)
        response_data = {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
            },
            'facebook_profile': {
                'id': fb_profile.facebook_id,
                'name': fb_profile.name,
                'email': fb_profile.email,
                'picture_url': fb_profile.picture_url,
                'verified': fb_profile.verified,
                'locale': fb_profile.locale,
                'gender': fb_profile.gender,
                'birthday': fb_profile.birthday,
                'location': fb_profile.location_name,
                'hometown': fb_profile.hometown_name,
                'bio': fb_profile.bio,
                'website': fb_profile.website,
                'link': fb_profile.link,
            }
        }
        
        logger.info(f"✅ Returning response data: {response_data}")
        logger.info("=== END FACEBOOK TOKEN LOGIN DEBUG ===")
        
        return Response(response_data)


class MeView(APIView):
    """Return the authenticated Django user and linked Facebook profile."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        try:
            fb_profile = user.facebook_profile
            facebook_data = {
                'id': fb_profile.facebook_id,
                'name': fb_profile.name,
                'email': fb_profile.email,
                'picture_url': fb_profile.picture_url,
                'verified': fb_profile.verified,
                'locale': fb_profile.locale,
                'gender': fb_profile.gender,
                'birthday': fb_profile.birthday,
                'location': fb_profile.location_name,
                'hometown': fb_profile.hometown_name,
                'bio': fb_profile.bio,
                'website': fb_profile.website,
                'link': fb_profile.link,
                'created_at': fb_profile.created_at,
                'updated_at': fb_profile.updated_at,
            }
        except FacebookProfile.DoesNotExist:
            facebook_data = None

        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'facebook_profile': facebook_data,
        })
