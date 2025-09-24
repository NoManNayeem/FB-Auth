# Complete Facebook Authentication Implementation Guide

This comprehensive guide provides everything needed to implement Facebook Authentication across a Django REST Framework backend, Next.js frontend, and React Native mobile applications, based on official Facebook developer documentation and current 2025 best practices.

## Initial Setup and Configuration

### Creating Facebook Developer Account

**Prerequisites and Registration:**
- Active Facebook personal account with verified phone number and email
- Go to https://developers.facebook.com and click "Get Started"
- Complete phone and email verification process
- Select your role in the organization (doesn't impact functionality significantly)

**App Creation Process:**
1. Navigate to "My Apps" → "Create App"
2. Choose use case: "Authenticate and request data from users with Facebook Login"
3. Select "No, I'm not building a game" for non-gaming applications
4. Enter App Display Name and Contact Email
5. Note the **App ID** generated (required for all SDK integrations)
6. Obtain **App Secret** from Settings → Basic (keep secure, never expose client-side)

### Facebook App Configuration

**Platform Setup:**
```javascript
// Add platforms in Settings → Basic
// Website platform: https://yourdomain.com
// iOS Bundle ID: com.yourcompany.yourapp
// Android Package Name: com.yourcompany.yourapp
```

**Facebook Login Product Configuration:**
1. Add Facebook Login product from app dashboard
2. Configure Valid OAuth Redirect URIs:
   - Development: `http://localhost:3000`, `http://localhost:8000`
   - Production: `https://yourdomain.com/api/auth/callback/facebook`
   - Next.js: `https://yourdomain.com/api/auth/callback/facebook`

**App Domains and Security:**
```
App Domains: yourdomain.com, localhost (development only)
Privacy Policy URL: https://yourdomain.com/privacy
Terms of Service URL: https://yourdomain.com/terms
```

### JavaScript SDK Configuration

**Basic SDK Integration:**
```javascript
window.fbAsyncInit = function() {
    FB.init({
        appId: 'YOUR_APP_ID',
        cookie: true,
        xfbml: true,
        version: 'v18.0' // Use latest API version
    });
    
    // Check login status on page load
    FB.getLoginStatus(function(response) {
        if (response.status === 'connected') {
            getFbUserData();
        }
    });
};

// Load SDK asynchronously
(function(d, s, id) {
    var js, fjs = d.getElementsByTagName(s)[0];
    if (d.getElementById(id)) return;
    js = d.createElement(s); js.id = id;
    js.src = "https://connect.facebook.net/en_US/sdk.js";
    fjs.parentNode.insertBefore(js, fjs);
}(document, 'script', 'facebook-jssdk'));
```

## Django REST Framework Backend Implementation

### Installation and Dependencies

```bash
pip install django==5.2
pip install djangorestframework==3.14.0
pip install "dj-rest-auth[with_social]==4.0.0"
pip install django-allauth==0.52.0
pip install djangorestframework-simplejwt==5.3.0
pip install django-cors-headers==4.3.1
pip install requests==2.31.0
```

### Django Settings Configuration

```python
# settings.py
import os
from datetime import timedelta

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'django.contrib.sites',
    
    # REST Framework
    'rest_framework',
    'rest_framework.authtoken',
    'rest_framework_simplejwt',
    
    # Authentication
    'dj_rest_auth',
    'dj_rest_auth.registration',
    'allauth',
    'allauth.account',
    'allauth.socialaccount',
    'allauth.socialaccount.providers.facebook',
    
    # CORS
    'corsheaders',
    
    # Your apps
    'authentication',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'allauth.account.middleware.AccountMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# Site configuration
SITE_ID = 1

# REST Framework Configuration
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
        'rest_framework.authentication.TokenAuthentication',
        'rest_framework.authentication.SessionAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ],
}

# JWT Configuration
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
}

# Authentication backends
AUTHENTICATION_BACKENDS = [
    'django.contrib.auth.backends.ModelBackend',
    'allauth.account.auth_backends.AuthenticationBackend',
]

# Allauth configuration
ACCOUNT_EMAIL_REQUIRED = True
ACCOUNT_EMAIL_VERIFICATION = 'mandatory'
ACCOUNT_AUTHENTICATION_METHOD = 'email'
ACCOUNT_USERNAME_REQUIRED = True
ACCOUNT_UNIQUE_EMAIL = True

# Facebook OAuth2 Provider
SOCIALACCOUNT_PROVIDERS = {
    'facebook': {
        'APP': {
            'client_id': os.getenv('FACEBOOK_APP_ID'),
            'secret': os.getenv('FACEBOOK_APP_SECRET'),
            'key': '',
        },
        'METHOD': 'oauth2',
        'SDK_URL': '//connect.facebook.net/{locale}/sdk.js',
        'SCOPE': ['email', 'public_profile'],
        'AUTH_PARAMS': {'auth_type': 'reauthenticate'},
        'INIT_PARAMS': {'cookie': True},
        'FIELDS': [
            'id', 'first_name', 'last_name', 'name',
            'email', 'picture', 'short_name'
        ],
        'EXCHANGE_TOKEN': True,
        'LOCALE_FUNC': lambda request: 'en_US',
        'VERIFIED_EMAIL': False,
        'VERSION': 'v18.0',
    }
}

# CORS settings
CORS_ALLOWED_ORIGINS = [
    "https://yourdomain.com",
    "http://localhost:3000",  # Development
]
CORS_ALLOW_CREDENTIALS = True

# Email configuration
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = os.getenv('EMAIL_HOST', 'smtp.gmail.com')
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = os.getenv('EMAIL_USER')
EMAIL_HOST_PASSWORD = os.getenv('EMAIL_PASSWORD')
```

### Django Views Implementation

```python
# authentication/views.py
import requests
from django.conf import settings
from django.http import HttpResponseRedirect
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from dj_rest_auth.registration.views import SocialLoginView
from allauth.socialaccount.providers.facebook.views import FacebookOAuth2Adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model

User = get_user_model()

class FacebookLogin(SocialLoginView):
    """
    Facebook OAuth2 login view with JWT token support
    """
    adapter_class = FacebookOAuth2Adapter
    callback_url = "https://yourdomain.com/auth/facebook/callback/"
    client_class = OAuth2Client
    
    def get_response(self):
        """Override to return JWT tokens"""
        serializer_class = self.get_response_serializer()
        
        if getattr(settings, 'REST_USE_JWT', False):
            data = {
                'user': self.user,
                'access_token': self.access_token,
                'refresh_token': self.refresh_token,
            }
        else:
            data = {
                'user': self.user,
                'access_token': self.access_token,
            }
            
        serializer = serializer_class(
            instance=data, 
            context=self.get_serializer_context()
        )
        return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes([AllowAny])
def facebook_login_with_token(request):
    """
    Custom Facebook login that validates access token and returns JWT
    """
    access_token = request.data.get('access_token')
    
    if not access_token:
        return Response(
            {'error': 'Facebook access token is required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Validate Facebook access token
    facebook_user_data = validate_facebook_token(access_token)
    
    if not facebook_user_data:
        return Response(
            {'error': 'Invalid Facebook access token'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Get or create user
    user = get_or_create_facebook_user(facebook_user_data)
    
    # Generate JWT tokens
    refresh = RefreshToken.for_user(user)
    
    return Response({
        'refresh': str(refresh),
        'access': str(refresh.access_token),
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
        }
    })

def validate_facebook_token(access_token):
    """Validate Facebook access token with Graph API"""
    try:
        url = f"https://graph.facebook.com/me?fields=id,name,email,first_name,last_name&access_token={access_token}"
        response = requests.get(url, timeout=10)
        
        if response.status_code == 200:
            return response.json()
        else:
            return None
    except Exception as e:
        print(f"Facebook token validation error: {e}")
        return None

def get_or_create_facebook_user(facebook_data):
    """Get or create user based on Facebook data"""
    try:
        user = User.objects.get(email=facebook_data['email'])
        # Update user info from Facebook
        user.first_name = facebook_data.get('first_name', '')
        user.last_name = facebook_data.get('last_name', '')
        user.save()
        
    except User.DoesNotExist:
        # Create new user
        user = User.objects.create_user(
            username=facebook_data['email'],
            email=facebook_data['email'],
            first_name=facebook_data.get('first_name', ''),
            last_name=facebook_data.get('last_name', ''),
        )
        user.set_unusable_password()  # Social login users don't have passwords
        user.save()
    
    return user

def email_confirm_redirect(request, key):
    """Redirect email confirmation to frontend"""
    return HttpResponseRedirect(
        f"{settings.EMAIL_CONFIRM_REDIRECT_BASE_URL}{key}/"
    )
```

### URL Configuration

```python
# authentication/urls.py
from django.urls import path, include
from dj_rest_auth.registration.views import RegisterView, VerifyEmailView
from dj_rest_auth.views import LoginView, LogoutView, UserDetailsView
from rest_framework_simplejwt.views import (
    TokenObtainPairView, TokenRefreshView, TokenVerifyView
)
from .views import FacebookLogin, facebook_login_with_token

urlpatterns = [
    # Standard authentication
    path('register/', RegisterView.as_view(), name='rest_register'),
    path('login/', LoginView.as_view(), name='rest_login'),
    path('logout/', LogoutView.as_view(), name='rest_logout'),
    path('user/', UserDetailsView.as_view(), name='rest_user_details'),
    
    # JWT token endpoints
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    
    # Social authentication
    path('facebook/', FacebookLogin.as_view(), name='facebook_login'),
    path('facebook/token/', facebook_login_with_token, name='facebook_token_login'),
    
    # Email verification
    path('register/verify-email/', VerifyEmailView.as_view(), name='rest_verify_email'),
]
```

## Next.js Frontend Implementation

### Installation and Setup

```bash
npm install next-auth@latest
npm install @next-auth/prisma-adapter  # Optional: for database sessions
npm install react@latest react-dom@latest
```

### NextAuth.js Configuration

```javascript
// pages/api/auth/[...nextauth].js (Pages Router)
// OR app/api/auth/[...nextauth]/route.js (App Router)

import NextAuth from 'next-auth'
import FacebookProvider from 'next-auth/providers/facebook'

const handler = NextAuth({
  providers: [
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
      authorization: {
        params: {
          scope: 'public_profile email',
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, account, user }) {
      // Persist the OAuth access_token to the token right after signin
      if (account) {
        token.accessToken = account.access_token
        token.provider = account.provider
      }
      return token
    },
    async session({ session, token }) {
      // Send properties to the client
      session.accessToken = token.accessToken
      session.provider = token.provider
      return session
    },
    async signIn({ user, account, profile }) {
      // Send Facebook token to Django backend
      if (account.provider === 'facebook') {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/facebook/token/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              access_token: account.access_token
            }),
          });
          
          const data = await response.json();
          
          if (response.ok) {
            // Store Django JWT tokens
            user.djangoAccessToken = data.access;
            user.djangoRefreshToken = data.refresh;
            return true;
          }
        } catch (error) {
          console.error('Django authentication error:', error);
          return false;
        }
      }
      return true;
    }
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  secret: process.env.NEXTAUTH_SECRET,
})

export { handler as GET, handler as POST }
```

### Next.js Login Component

```javascript
// components/FacebookLogin.js
import { signIn, signOut, useSession } from 'next-auth/react'
import { useState } from 'react'

export default function FacebookLogin() {
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState(false)

  const handleFacebookLogin = async () => {
    setLoading(true)
    try {
      await signIn('facebook', { 
        callbackUrl: '/dashboard',
        redirect: false 
      })
    } catch (error) {
      console.error('Login error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/' })
  }

  if (status === 'loading') {
    return <div>Loading...</div>
  }

  if (session) {
    return (
      <div className="flex flex-col items-center space-y-4">
        <div className="flex items-center space-x-3">
          {session.user?.image && (
            <img 
              src={session.user.image} 
              alt="Profile" 
              className="w-10 h-10 rounded-full"
            />
          )}
          <div>
            <p className="font-medium">Welcome, {session.user?.name}!</p>
            <p className="text-sm text-gray-600">{session.user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
        >
          Sign Out
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <button
        onClick={handleFacebookLogin}
        disabled={loading}
        className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
        ) : (
          <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
        )}
        Continue with Facebook
      </button>
    </div>
  )
}
```

### Session Provider Setup

```javascript
// app/layout.js (App Router)
'use client'
import { SessionProvider } from 'next-auth/react'

export default function RootLayout({ 
  children,
  session 
}) {
  return (
    <html lang="en">
      <body>
        <SessionProvider session={session}>
          {children}
        </SessionProvider>
      </body>
    </html>
  )
}

// pages/_app.js (Pages Router)
import { SessionProvider } from 'next-auth/react'

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}) {
  return (
    <SessionProvider session={session}>
      <Component {...pageProps} />
    </SessionProvider>
  )
}
```

### Protected Routes Middleware

```javascript
// middleware.js
import { withAuth } from 'next-auth/middleware'

export default withAuth(
  function middleware(req) {
    // Additional middleware logic here
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: ['/dashboard/:path*', '/profile/:path*']
}
```

## React Native Mobile Implementation

### Installation and Setup

```bash
npm install react-native-fbsdk-next
npm install @react-native-async-storage/async-storage
npm install react-native-keychain  # For secure token storage

# iOS additional setup
cd ios && pod install
```

### iOS Configuration

**Info.plist Configuration:**
```xml
<key>CFBundleURLTypes</key>
<array>
    <dict>
        <key>CFBundleURLName</key>
        <string></string>
        <key>CFBundleURLSchemes</key>
        <array>
            <string>fb[YOUR_APP_ID]</string>
        </array>
    </dict>
</array>

<key>FacebookAppID</key>
<string>[YOUR_APP_ID]</string>
<key>FacebookDisplayName</key>
<string>[YOUR_APP_NAME]</string>

<key>LSApplicationQueriesSchemes</key>
<array>
    <string>fbapi</string>
    <string>fb-messenger-api</string>
    <string>fbauth2</string>
    <string>fbshareextension</string>
</array>
```

**AppDelegate Configuration:**
```objc
// AppDelegate.h
#import <React/RCTBridgeDelegate.h>
#import <UIKit/UIKit.h>
#import <FBSDKCoreKit/FBSDKCoreKit-Swift.h>

// AppDelegate.m
#import <AuthenticationServices/AuthenticationServices.h>
#import <SafariServices/SafariServices.h>

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
    [[FBSDKApplicationDelegate sharedInstance] application:application 
                             didFinishLaunchingWithOptions:launchOptions];
    
    // Your existing code
    return YES;
}

- (BOOL)application:(UIApplication *)app 
            openURL:(NSURL *)url 
            options:(NSDictionary<UIApplicationOpenURLOptionsKey,id> *)options {
    return [[FBSDKApplicationDelegate sharedInstance] application:app 
                                                          openURL:url 
                                                          options:options];
}
```

### Android Configuration

**android/app/build.gradle:**
```gradle
dependencies {
    implementation 'com.facebook.android:facebook-login:latest.release'
    // Other dependencies
}
```

**AndroidManifest.xml:**
```xml
<application android:label="@string/app_name">
    <meta-data 
        android:name="com.facebook.sdk.ApplicationId"
        android:value="@string/facebook_app_id"/>
    <meta-data 
        android:name="com.facebook.sdk.ClientToken" 
        android:value="@string/facebook_client_token"/>
</application>
```

**android/app/src/main/res/values/strings.xml:**
```xml
<resources>
    <string name="facebook_app_id">[YOUR_APP_ID]</string>
    <string name="facebook_client_token">[YOUR_CLIENT_TOKEN]</string>
</resources>
```

### React Native Implementation

```javascript
// FacebookAuth.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Button, 
  Text, 
  Alert, 
  StyleSheet,
  ActivityIndicator 
} from 'react-native';
import { 
  LoginManager, 
  AccessToken, 
  AuthenticationToken,
  Settings 
} from 'react-native-fbsdk-next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setInternetCredentials, getInternetCredentials } from 'react-native-keychain';

const API_BASE_URL = 'https://your-django-api.com/api/auth';

export default function FacebookAuth() {
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Initialize Facebook SDK
    Settings.initializeSDK();
    
    // Check existing login
    checkExistingLogin();
  }, []);

  const checkExistingLogin = async () => {
    try {
      // Check stored JWT token
      const credentials = await getInternetCredentials('user_tokens');
      if (credentials) {
        const response = await fetch(`${API_BASE_URL}/token/verify/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token: credentials.password // Access token stored as password
          }),
        });

        if (response.ok) {
          setIsLoggedIn(true);
          // Get user info from stored data
          const storedUser = await AsyncStorage.getItem('userInfo');
          if (storedUser) {
            setUserInfo(JSON.parse(storedUser));
          }
        }
      }
    } catch (error) {
      console.log('No existing login found');
    }
  };

  const loginWithFacebook = async () => {
    setLoading(true);
    try {
      const result = await LoginManager.logInWithPermissions([
        'public_profile', 
        'email'
      ]);
      
      if (result.isCancelled) {
        Alert.alert('Login Cancelled', 'Facebook login was cancelled');
        setLoading(false);
        return;
      }

      // Get access token
      const accessTokenData = await AccessToken.getCurrentAccessToken();
      
      if (accessTokenData) {
        // Standard Facebook Login
        await authenticateWithBackend(accessTokenData.accessToken);
      } else {
        // iOS Limited Login (for iOS SDK v17.0.0+)
        const authToken = await AuthenticationToken.getAuthenticationTokenIOS();
        if (authToken) {
          Alert.alert(
            'Limited Login', 
            'iOS Limited Login successful, but Graph API access is not available'
          );
        }
      }
    } catch (error) {
      console.error('Facebook login error:', error);
      Alert.alert('Login Error', 'Failed to login with Facebook');
    } finally {
      setLoading(false);
    }
  };

  const authenticateWithBackend = async (facebookAccessToken) => {
    try {
      const response = await fetch(`${API_BASE_URL}/facebook/token/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          access_token: facebookAccessToken
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store JWT tokens securely
        await setInternetCredentials(
          'user_tokens',
          data.user.email,
          data.access  // Store access token
        );
        
        // Store refresh token separately
        await AsyncStorage.setItem('refreshToken', data.refresh);
        
        // Store user info
        await AsyncStorage.setItem('userInfo', JSON.stringify(data.user));
        
        setUserInfo(data.user);
        setIsLoggedIn(true);
        
        Alert.alert('Success', 'Login successful!');
      } else {
        Alert.alert('Authentication Error', data.error || 'Failed to authenticate with server');
      }
    } catch (error) {
      console.error('Backend authentication error:', error);
      Alert.alert('Network Error', 'Failed to connect to server');
    }
  };

  const logout = async () => {
    try {
      // Facebook logout
      LoginManager.logOut();
      
      // Clear stored credentials
      await AsyncStorage.multiRemove(['userInfo', 'refreshToken']);
      await setInternetCredentials('user_tokens', '', '');
      
      setUserInfo(null);
      setIsLoggedIn(false);
      
      Alert.alert('Success', 'Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const refreshToken = async () => {
    try {
      const storedRefreshToken = await AsyncStorage.getItem('refreshToken');
      if (!storedRefreshToken) {
        throw new Error('No refresh token found');
      }

      const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refresh: storedRefreshToken
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Update stored access token
        const credentials = await getInternetCredentials('user_tokens');
        if (credentials) {
          await setInternetCredentials(
            'user_tokens',
            credentials.username,
            data.access
          );
        }
        return data.access;
      } else {
        throw new Error('Token refresh failed');
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      // Logout if refresh fails
      await logout();
      return null;
    }
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4267B2" />
          <Text style={styles.loadingText}>Authenticating...</Text>
        </View>
      ) : !isLoggedIn ? (
        <View style={styles.loginContainer}>
          <Text style={styles.title}>Welcome</Text>
          <Button
            title="Login with Facebook"
            onPress={loginWithFacebook}
            color="#4267B2"
          />
        </View>
      ) : (
        <View style={styles.userContainer}>
          <Text style={styles.welcomeText}>Welcome, {userInfo?.first_name}!</Text>
          <Text style={styles.emailText}>{userInfo?.email}</Text>
          <View style={styles.buttonContainer}>
            <Button title="Logout" onPress={logout} color="#dc3545" />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  loginContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#333',
  },
  userContainer: {
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  emailText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  buttonContainer: {
    width: 150,
  },
});
```

## Testing and Development

### Test Users Creation and Management

**Development Mode Setup:**
1. Set Facebook app to Development Mode in app settings
2. Navigate to Roles → Test Users in Facebook Developer Console
3. Create test users with specific permissions for testing scenarios
4. Generate access tokens for automated testing

**Test User Configuration:**
```javascript
// Example test scenarios
const testUsers = [
  {
    name: 'Basic User',
    permissions: ['public_profile', 'email'],
    scenario: 'Standard login flow testing'
  },
  {
    name: 'Limited Permissions User', 
    permissions: ['public_profile'],
    scenario: 'Test email permission denial handling'
  },
  {
    name: 'Business User',
    permissions: ['public_profile', 'email', 'user_friends'],
    scenario: 'Extended permissions testing'
  }
];
```

### Testing Procedures

**Authentication Flow Testing:**
```javascript
// Test cases for comprehensive coverage
describe('Facebook Authentication', () => {
  it('should handle successful login', async () => {
    // Test successful Facebook token exchange
  });
  
  it('should handle invalid tokens', async () => {
    // Test error handling for expired/invalid tokens  
  });
  
  it('should handle permission denials', async () => {
    // Test graceful handling of permission denials
  });
  
  it('should handle network errors', async () => {
    // Test offline/network error scenarios
  });
});
```

**Token Validation Testing:**
```bash
# Test token validation endpoint
curl -X POST https://your-api.com/api/auth/facebook/token/ \
  -H "Content-Type: application/json" \
  -d '{"access_token": "your_test_token"}'
```

### Development Environment Variables

```bash
# .env.local (Next.js)
NEXT_PUBLIC_FACEBOOK_APP_ID=your_app_id
FACEBOOK_CLIENT_ID=your_app_id
FACEBOOK_CLIENT_SECRET=your_app_secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
NEXT_PUBLIC_API_URL=http://localhost:8000

# Django .env
DEBUG=True
SECRET_KEY=your_secret_key
FACEBOOK_APP_ID=your_app_id
FACEBOOK_APP_SECRET=your_app_secret
DATABASE_URL=postgres://user:password@localhost:5432/dbname
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

## Production Deployment

### Security Configuration Checklist

**Django Production Settings:**
```python
# production_settings.py
DEBUG = False
ALLOWED_HOSTS = ['yourdomain.com', 'api.yourdomain.com']

# Security headers
SECURE_SSL_REDIRECT = True
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True

# Session security
SESSION_COOKIE_SECURE = True
SESSION_COOKIE_HTTPONLY = True
CSRF_COOKIE_SECURE = True
CSRF_COOKIE_HTTPONLY = True

# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME'),
        'USER': os.getenv('DB_USER'), 
        'PASSWORD': os.getenv('DB_PASSWORD'),
        'HOST': os.getenv('DB_HOST'),
        'PORT': '5432',
    }
}

# Caching
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.redis.RedisCache',
        'LOCATION': os.getenv('REDIS_URL'),
    }
}
```

**Facebook App Production Configuration:**
1. Switch app from Development to Live mode
2. Update Valid OAuth Redirect URIs with production URLs
3. Add production domains to App Domains
4. Complete app review process if using advanced permissions
5. Configure Business Verification if required

### HTTPS Requirements and Setup

**Production HTTPS Checklist:**
- [ ] Valid SSL certificate installed and configured
- [ ] All Facebook API calls use HTTPS
- [ ] OAuth redirect URIs use HTTPS
- [ ] Force HTTPS redirects enabled
- [ ] Security headers configured
- [ ] Certificate auto-renewal configured

**Nginx Configuration Example:**
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Advanced Features Implementation

**Re-authentication Flow:**
```javascript
// Force re-authentication for sensitive operations
const reAuthenticateUser = async () => {
  const result = await LoginManager.logInWithPermissions(
    ['public_profile', 'email'],
    'rerequest'  // Force re-authentication
  );
  
  if (result.isCancelled) {
    throw new Error('Re-authentication cancelled');
  }
  
  return result;
};
```

**User Mapping Strategy:**
```python
# Django user mapping for cross-app scenarios
def map_facebook_user(facebook_id, email):
    """Map Facebook user across different apps"""
    try:
        # Try to find user by Facebook ID first
        social_account = SocialAccount.objects.get(
            provider='facebook',
            uid=facebook_id
        )
        return social_account.user
    except SocialAccount.DoesNotExist:
        # Try to find by email for account linking
        try:
            user = User.objects.get(email=email)
            # Create social account link
            SocialAccount.objects.create(
                user=user,
                provider='facebook',
                uid=facebook_id
            )
            return user
        except User.DoesNotExist:
            return None
```

## Conclusion and Best Practices

### Security Best Practices Summary

1. **Token Security:**
   - Never expose App Secret client-side
   - Use HTTPS for all API communications
   - Validate tokens server-side
   - Implement proper token refresh mechanisms
   - Store tokens securely (Keychain/Keystore on mobile)

2. **Permission Management:**
   - Request minimal permissions initially
   - Use incremental permissions for better UX
   - Handle permission denials gracefully
   - Explain why permissions are needed

3. **Error Handling:**
   - Implement comprehensive error handling
   - Provide user-friendly error messages
   - Log security events appropriately
   - Handle network failures gracefully

4. **Production Considerations:**
   - Use environment variables for configuration
   - Implement proper logging and monitoring
   - Configure rate limiting and DDoS protection
   - Regular security audits and updates

### Performance Optimization

1. **Caching Strategy:**
   - Cache user profile data appropriately
   - Implement efficient token refresh
   - Use CDN for static assets
   - Database query optimization

2. **Mobile Optimization:**
   - Minimize network requests
   - Implement offline functionality
   - Use efficient data serialization
   - Battery usage optimization

This comprehensive implementation guide provides everything needed to implement secure, scalable Facebook authentication across your Django REST Framework backend, Next.js frontend, and React Native mobile applications. Each component follows current 2025 best practices and official Facebook developer guidelines for maximum security and user experience.