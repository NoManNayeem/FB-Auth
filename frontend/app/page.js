"use client";
import { signIn, signOut, useSession } from "next-auth/react";
import { FaFacebook, FaUser, FaShieldAlt, FaDatabase, FaRocket } from "react-icons/fa";

export default function Home() {
  const { data: session, status } = useSession();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              FB Auth Tutorial
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Complete authentication flow with Django REST Framework & Next.js
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center mb-4">
                <FaUser className="text-blue-600 text-2xl mr-3" />
                <h3 className="text-lg font-semibold">User Management</h3>
              </div>
              <p className="text-gray-600">Secure user authentication with Facebook OAuth</p>
            </div>
            
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center mb-4">
                <FaShieldAlt className="text-green-600 text-2xl mr-3" />
                <h3 className="text-lg font-semibold">Security</h3>
              </div>
              <p className="text-gray-600">JWT tokens, CSRF protection, and secure sessions</p>
            </div>
            
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center mb-4">
                <FaDatabase className="text-purple-600 text-2xl mr-3" />
                <h3 className="text-lg font-semibold">Data Storage</h3>
              </div>
              <p className="text-gray-600">Comprehensive profile data storage and management</p>
            </div>
          </div>

          {/* Auth Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center">
              {status === "loading" && (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-600">Loading...</span>
                </div>
              )}
              
              {session ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-center mb-6">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                      <FaUser className="text-blue-600 text-2xl" />
                    </div>
                  </div>
                  
                  <h2 className="text-2xl font-semibold text-gray-900">
                    Welcome back!
                  </h2>
                  
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <p className="text-gray-700">
                      <strong>Signed in as:</strong> {session.user?.email || session.user?.name}
                    </p>
                    {session.fbProfile && (
                      <p className="text-sm text-gray-500 mt-1">
                        Facebook ID: {session.fbProfile.id}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={() => window.location.href = '/dashboard'}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 transition-colors"
                    >
                      <FaRocket className="text-lg" />
                      Go to Dashboard
                    </button>
                    
                    <button
                      onClick={() => signOut()}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-gray-600 px-6 py-3 text-white font-medium hover:bg-gray-700 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-center mb-6">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                      <FaFacebook className="text-blue-600 text-2xl" />
                    </div>
                  </div>
                  
                  <h2 className="text-2xl font-semibold text-gray-900">
                    Get Started
                  </h2>
                  
                  <p className="text-gray-600 max-w-md mx-auto">
                    Sign in with Facebook to access your personalized dashboard and explore all features.
                  </p>
                  
                  <button
                    onClick={() => signIn("facebook", { callbackUrl: "/dashboard" })}
                    className="inline-flex items-center gap-3 rounded-lg bg-blue-600 px-8 py-4 text-white font-medium text-lg hover:bg-blue-700 transition-colors shadow-lg"
                  >
                    <FaFacebook className="text-xl" />
                    Continue with Facebook
                  </button>
                  
                  <div className="text-sm text-gray-500">
                    Secure • Fast • Reliable
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
