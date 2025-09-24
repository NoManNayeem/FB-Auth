"use client";
import { useEffect, useState, useCallback } from "react";

const FB_API_VERSION = "v23.0";

export default function FacebookSdkPage() {
  const [status, setStatus] = useState("unknown");
  const [user, setUser] = useState(null);
  const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;

  const statusChangeCallback = useCallback((response) => {
    if (response.status === "connected") {
      setStatus("connected");
      testAPI();
    } else if (response.status === "not_authorized") {
      setStatus("not_authorized");
    } else {
      setStatus("unknown");
    }
  }, []);

  const checkLoginState = useCallback(() => {
    if (window.FB) {
      window.FB.getLoginStatus((response) => {
        statusChangeCallback(response);
      });
    }
  }, [statusChangeCallback]);

  const testAPI = useCallback(() => {
    if (!window.FB) return;
    window.FB.api("/me", { fields: "id,name,email,first_name,last_name" }, (response) => {
      setUser(response);
    });
  }, []);

  const loginWithFacebook = useCallback(() => {
    if (!window.FB) return;
    window.FB.login(
      (response) => {
        if (response.status === "connected") {
          statusChangeCallback(response);
        }
      },
      { scope: "public_profile,email" }
    );
  }, [statusChangeCallback]);

  useEffect(() => {
    if (!appId) return;

    // Load SDK asynchronously once
    if (document.getElementById("facebook-jssdk")) {
      checkLoginState();
      return;
    }

    window.fbAsyncInit = function () {
      window.FB.init({
        appId: appId,
        cookie: true,
        xfbml: true,
        version: FB_API_VERSION,
      });
      window.FB.AppEvents.logPageView();
      checkLoginState();
    };

    (function (d, s, id) {
      var js,
        fjs = d.getElementsByTagName(s)[0];
      if (d.getElementById(id)) return;
      js = d.createElement(s);
      js.id = id;
      js.src = "https://connect.facebook.net/en_US/sdk.js";
      fjs.parentNode.insertBefore(js, fjs);
    })(document, "script", "facebook-jssdk");
  }, [appId, checkLoginState]);

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 text-center">Facebook SDK Login (v23.0)</h1>
        {!appId && (
          <p className="text-red-600">Set NEXT_PUBLIC_FACEBOOK_APP_ID in .env.local</p>
        )}
        <div className="bg-white rounded-lg shadow p-4 border">
          <p className="text-sm text-gray-600">Status: {status}</p>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <button
            onClick={loginWithFacebook}
            disabled={!appId}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-3 text-white disabled:opacity-60"
          >
            Continue with Facebook (SDK)
          </button>

          <button
            onClick={checkLoginState}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-gray-900 px-4 py-3 text-white"
          >
            Check Login Status
          </button>
        </div>

        <div className="bg-white rounded-lg shadow p-4 border">
          <h2 className="text-lg font-semibold mb-2">User Data</h2>
          {user ? (
            <pre className="text-left bg-gray-50 p-3 rounded text-sm overflow-x-auto">{JSON.stringify(user, null, 2)}</pre>
          ) : (
            <p className="text-gray-600 text-sm">No user data yet. Login to see data here.</p>
          )}
        </div>
      </div>
    </div>
  );
}


