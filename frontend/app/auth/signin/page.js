"use client";
import { signIn, getProviders } from "next-auth/react";
import { FaFacebook, FaShieldAlt, FaRocket, FaCheckCircle } from "react-icons/fa";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function SignIn() {
  const [providers, setProviders] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProviders = async () => {
      const res = await getProviders();
      setProviders(res);
      setLoading(false);
    };
    fetchProviders();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading sign-in options...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <FaShieldAlt className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome Back
          </h2>
          <p className="text-gray-600">
            Sign in to access your dashboard and continue your journey
          </p>
        </div>

        {/* Sign-in Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="space-y-6">
            {/* Features */}
            <div className="space-y-3">
              <div className="flex items-center text-sm text-gray-600">
                <FaCheckCircle className="h-4 w-4 text-green-500 mr-2" />
                Secure authentication with Facebook
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <FaCheckCircle className="h-4 w-4 text-green-500 mr-2" />
                Complete profile data storage
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <FaCheckCircle className="h-4 w-4 text-green-500 mr-2" />
                JWT token-based sessions
              </div>
            </div>

            {/* Sign-in Button */}
            {providers &&
              Object.values(providers).map((provider) => (
                <div key={provider.name}>
                  <button
                    onClick={() => signIn(provider.id, { callbackUrl: "/dashboard" })}
                    className="w-full flex items-center justify-center gap-3 px-6 py-4 border border-transparent rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors font-medium"
                  >
                    <FaFacebook className="h-5 w-5" />
                    Continue with {provider.name}
                  </button>
                </div>
              ))}

            {/* Alternative Actions */}
            <div className="pt-4 border-t border-gray-200">
              <div className="text-center">
                <Link
                  href="/"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  ← Back to Home
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
