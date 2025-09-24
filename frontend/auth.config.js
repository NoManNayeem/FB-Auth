import Facebook from "next-auth/providers/facebook";
/**
 * Auth.js configuration for the FB Auth Tutorial.
 *
 * Key behaviors:
 * - Uses Facebook provider (v23.0 auth URL via provider default).
 * - In jwt callback, always attempts to exchange the Facebook access token with
 *   the Django backend to obtain DRF JWTs (access/refresh) and persisted user/profile.
 * - Includes an IPv4 retry (127.0.0.1) when localhost resolves to ::1 on Windows.
 * - Exposes Django and Facebook data on the session for the client UI.
 */

console.log('=== AUTH CONFIG LOADING ===');
console.log('FACEBOOK_CLIENT_ID:', process.env.FACEBOOK_CLIENT_ID);
console.log('FACEBOOK_CLIENT_SECRET:', process.env.FACEBOOK_CLIENT_SECRET ? 'SET' : 'NOT SET');
console.log('NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
console.log('NEXTAUTH_SECRET:', process.env.NEXTAUTH_SECRET ? 'SET' : 'NOT SET');

const authConfig = {
  providers: [
    Facebook({
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
      authorization: {
        url: 'https://www.facebook.com/v23.0/dialog/oauth',
        params: { scope: 'public_profile email' },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      console.log('=== JWT CALLBACK DEBUG ===');
      console.log('Token:', token);
      console.log('Account:', account);
      console.log('Profile:', profile);
      console.log('Account access_token exists:', !!account?.access_token);
      console.log('Token has fbAccessToken:', !!token.fbAccessToken);
      
      // Always try to exchange with Django if we have a Facebook token
      const fbToken = account?.access_token || token.fbAccessToken;
      if (fbToken) {
        token.fbAccessToken = fbToken;
        
        // Store comprehensive Facebook profile data
        if (profile) {
          token.fbProfile = {
            id: profile.id,
            name: profile.name,
            email: profile.email,
            first_name: profile.first_name,
            last_name: profile.last_name,
            picture: profile.picture?.data?.url || profile.picture,
            verified: profile.verified,
            locale: profile.locale,
            timezone: profile.timezone,
            gender: profile.gender,
            birthday: profile.birthday,
            location: profile.location,
            hometown: profile.hometown,
            bio: profile.bio,
            website: profile.website,
            link: profile.link,
          };
        }
        
        // Exchange with Django backend (retry with IPv4 if localhost resolves to ::1)
        try {
          console.log('=== DJANGO BACKEND DEBUG ===');
          console.log('Attempting to exchange Facebook token with Django backend...');
          console.log('API URL:', process.env.NEXT_PUBLIC_API_URL);
          console.log('Facebook access token (first 20 chars):', fbToken.substring(0, 20) + '...');

          const requestBody = { access_token: fbToken };
          console.log('Request body:', requestBody);

          // Prefer configured API URL, fallback to IPv4 localhost to avoid ::1 issues
          const baseApi = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
          const candidateBases = [baseApi];
          if (baseApi.includes('localhost')) {
            candidateBases.push(baseApi.replace('localhost', '127.0.0.1'));
          } else if (baseApi.includes('127.0.0.1')) {
            candidateBases.push(baseApi.replace('127.0.0.1', 'localhost'));
          }

          let success = false;
          let lastError = null;
          for (const base of candidateBases) {
            const url = `${base}/api/accounts/facebook/token/`;
            console.log('Trying Django URL:', url);
            try {
              const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody),
              });
              console.log('Django response status:', res.status);
              console.log('Django response headers:', Object.fromEntries(res.headers.entries()));

              if (res.ok) {
                const data = await res.json();
                console.log('✅ Django response data:', data);
                token.djangoAccess = data.access;
                token.djangoRefresh = data.refresh;
                token.djangoUser = data.user;
                token.djangoFacebookProfile = data.facebook_profile;
                console.log('✅ Django tokens stored in JWT token');
                success = true;
                break;
              } else {
                const errorText = await res.text();
                console.error('❌ Django backend error:', res.status, errorText);
                lastError = new Error(`HTTP ${res.status}: ${errorText}`);
              }
            } catch (err) {
              console.error('Fetch failed for URL:', url, err?.message || err);
              lastError = err;
              // Try next candidate (likely IPv4 vs IPv6)
            }
          }

          if (!success && lastError) {
            throw lastError;
          }
        } catch (error) {
          console.error('❌ Failed to connect to Django backend:', error);
          console.error('Error details:', error.message);
          console.error('Stack trace:', error.stack);
        }
        console.log('=== END DJANGO BACKEND DEBUG ===');
      }
      return token;
    },
    async session({ session, token }) {
      console.log('=== SESSION CALLBACK DEBUG ===');
      console.log('Session:', session);
      console.log('Token:', token);
      console.log('Django data in token:', {
        djangoAccess: token.djangoAccess,
        djangoRefresh: token.djangoRefresh,
        djangoUser: token.djangoUser,
        djangoFacebookProfile: token.djangoFacebookProfile
      });
      
      session.fbAccessToken = token.fbAccessToken;
      session.fbProfile = token.fbProfile;
      session.djangoAccess = token.djangoAccess;
      session.djangoRefresh = token.djangoRefresh;
      session.djangoUser = token.djangoUser;
      session.djangoFacebookProfile = token.djangoFacebookProfile;
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export default authConfig;

