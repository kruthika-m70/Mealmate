/**
 * GoogleSignInButton Component
 * Integrates Google Identity Services (GIS) with official Google Sign-In branding.
 * Automatically renders official Google button when GIS is ready,
 * and provides responsive styling, loading states, and error handling.
 */
import React, { useEffect, useRef, useState } from 'react';

const GoogleSignInButton = ({ onCredentialSuccess, onError, text = 'continue_with', disabled = false }) => {
  const buttonContainerRef = useRef(null);
  const [gisLoaded, setGisLoaded] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  // 1. Check for window.google.accounts.id
  useEffect(() => {
    let intervalId;

    const checkGis = () => {
      if (window.google?.accounts?.id) {
        setGisLoaded(true);
        if (intervalId) clearInterval(intervalId);
      }
    };

    if (window.google?.accounts?.id) {
      setGisLoaded(true);
    } else {
      intervalId = setInterval(checkGis, 300);
      // Timeout after 6 seconds
      setTimeout(() => {
        if (intervalId) clearInterval(intervalId);
      }, 6000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  // 2. Initialize and render official Google button if client ID is configured
  useEffect(() => {
    if (gisLoaded && clientId && buttonContainerRef.current) {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response.credential) {
              onCredentialSuccess(response.credential);
            } else if (onError) {
              onError('No credential received from Google.');
            }
          },
        });

        // Clear container before rendering
        buttonContainerRef.current.innerHTML = '';

        window.google.accounts.id.renderButton(buttonContainerRef.current, {
          theme: 'outline',
          size: 'large',
          width: '100%',
          text: text, // 'continue_with' | 'signin_with' | 'signup_with'
          shape: 'rectangular',
          logo_alignment: 'left',
        });
      } catch (err) {
        console.warn('[GoogleSignInButton] Error initializing GIS:', err);
      }
    }
  }, [gisLoaded, clientId, text, onCredentialSuccess, onError]);

  // Fallback handler if clicked when official GIS hasn't rendered into DOM
  const handleFallbackClick = () => {
    if (!clientId) {
      if (onError) {
        onError('Google Sign-In requires VITE_GOOGLE_CLIENT_ID in your .env file. Please configure it in Google Cloud Console.');
      }
      return;
    }

    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          console.warn('[GoogleSignInButton] One-tap prompt not displayed or skipped:', notification.getNotDisplayedReason?.());
        }
      });
    } else if (onError) {
      onError('Google Identity Services script is loading. Please check your internet connection and try again.');
    }
  };

  const buttonTextMap = {
    continue_with: 'Continue with Google',
    signin_with: 'Sign in with Google',
    signup_with: 'Sign up with Google',
  };

  return (
    <div className="google-auth-wrapper" style={{ width: '100%', margin: '0.75rem 0' }}>
      {/* Official GIS container */}
      <div
        ref={buttonContainerRef}
        className="google-gis-target"
        style={{
          width: '100%',
          display: clientId && gisLoaded ? 'flex' : 'none',
          justifyContent: 'center',
        }}
      />

      {/* Styled Branded Button (renders when Client ID is pending or GIS is initializing) */}
      {(!clientId || !gisLoaded) && (
        <button
          type="button"
          onClick={handleFallbackClick}
          disabled={disabled}
          className="btn-google-branded"
          title={!clientId ? 'Configure VITE_GOOGLE_CLIENT_ID in .env' : 'Sign in with Google'}
        >
          <svg className="google-icon" viewBox="0 0 24 24" width="20" height="20">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          <span className="google-btn-text">{buttonTextMap[text] || 'Continue with Google'}</span>
        </button>
      )}
    </div>
  );
};

export default GoogleSignInButton;
