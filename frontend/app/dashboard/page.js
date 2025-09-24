"use client";
import { useSession, signOut } from "next-auth/react";
import { FaUser, FaFacebook, FaDatabase, FaCode, FaSignOutAlt, FaHome, FaEye, FaEyeSlash } from "react-icons/fa";
import { useState, useEffect } from "react";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [showRawData, setShowRawData] = useState(false);
  
  // Console log Facebook data
  useEffect(() => {
    if (session) {
      console.log("=== FACEBOOK AUTH DATA ===");
      console.log("Session:", session);
      console.log("Facebook Profile:", session.fbProfile);
      console.log("Django User:", session.djangoUser);
      console.log("Facebook Access Token:", session.fbAccessToken);
      console.log("Django Tokens:", {
        access: session.djangoAccess,
        refresh: session.djangoRefresh
      });
      console.log("=========================");
    }
  }, [session]);
  
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <FaUser className="text-blue-600 text-2xl mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600">Welcome to your Facebook Auth POC</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => window.location.href = '/'}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <FaHome className="mr-2" />
                Home
              </button>
              <button
                onClick={() => signOut()}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                <FaSignOutAlt className="mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {session ? (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <FaFacebook className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Facebook Connected</dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {session.fbProfile ? 'Yes' : 'No'}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <FaDatabase className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Django User</dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {session.djangoUser ? 'Created' : 'Pending'}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <FaCode className="h-6 w-6 text-purple-600" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Data Points</dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {session.fbProfile ? Object.keys(session.fbProfile).length : 0}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Facebook Profile Card */}
            {session.fbProfile && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center mb-6">
                    <FaFacebook className="text-blue-600 text-2xl mr-3" />
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Facebook Profile Data</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center">
                        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                          {session.fbProfile.picture ? (
                            <img src={session.fbProfile.picture} alt="Profile" className="w-16 h-16 rounded-full" />
                          ) : (
                            <FaUser className="text-blue-600 text-2xl" />
                          )}
                        </div>
                        <div className="ml-4">
                          <h4 className="text-lg font-semibold text-gray-900">{session.fbProfile.name}</h4>
                          <p className="text-sm text-gray-500">Facebook ID: {session.fbProfile.id}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Email</label>
                          <p className="text-sm text-gray-900">{session.fbProfile.email || 'Not provided'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Verified</label>
                          <p className="text-sm text-gray-900">{session.fbProfile.verified ? 'Yes' : 'No'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">First Name</label>
                          <p className="text-sm text-gray-900">{session.fbProfile.first_name || 'Not provided'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Last Name</label>
                          <p className="text-sm text-gray-900">{session.fbProfile.last_name || 'Not provided'}</p>
                        </div>
                        {session.fbProfile.locale && (
                          <div>
                            <label className="text-sm font-medium text-gray-500">Locale</label>
                            <p className="text-sm text-gray-900">{session.fbProfile.locale}</p>
                          </div>
                        )}
                        {session.fbProfile.gender && (
                          <div>
                            <label className="text-sm font-medium text-gray-500">Gender</label>
                            <p className="text-sm text-gray-900">{session.fbProfile.gender}</p>
                          </div>
                        )}
                        {session.fbProfile.birthday && (
                          <div>
                            <label className="text-sm font-medium text-gray-500">Birthday</label>
                            <p className="text-sm text-gray-900">{session.fbProfile.birthday}</p>
                          </div>
                        )}
                        {session.fbProfile.location && (
                          <div>
                            <label className="text-sm font-medium text-gray-500">Location</label>
                            <p className="text-sm text-gray-900">{session.fbProfile.location.name}</p>
                          </div>
                        )}
                        {session.fbProfile.website && (
                          <div>
                            <label className="text-sm font-medium text-gray-500">Website</label>
                            <a href={session.fbProfile.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                              {session.fbProfile.website}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Django User Card */}
            {session.djangoUser && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center mb-6">
                    <FaDatabase className="text-green-600 text-2xl mr-3" />
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Django User Data</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">User ID</label>
                      <p className="text-sm text-gray-900">{session.djangoUser.id}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Username</label>
                      <p className="text-sm text-gray-900">{session.djangoUser.username}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email</label>
                      <p className="text-sm text-gray-900">{session.djangoUser.email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">First Name</label>
                      <p className="text-sm text-gray-900">{session.djangoUser.first_name || 'Not set'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Last Name</label>
                      <p className="text-sm text-gray-900">{session.djangoUser.last_name || 'Not set'}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Raw Data Toggle */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Raw Session Data</h3>
                  <button
                    onClick={() => setShowRawData(!showRawData)}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    {showRawData ? <FaEyeSlash className="mr-2" /> : <FaEye className="mr-2" />}
                    {showRawData ? 'Hide' : 'Show'} Raw Data
                  </button>
                </div>
                
                {showRawData && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <pre className="text-xs text-gray-800 overflow-x-auto">
{JSON.stringify(session, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <FaUser className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Not authenticated</h3>
            <p className="mt-1 text-sm text-gray-500">Please sign in to access the dashboard.</p>
          </div>
        )}
      </div>
    </div>
  );
}

