import React, { useEffect, useRef, useState } from 'react';

interface GoogleAccountsIdApi {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      width?: number;
    }
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsIdApi;
      };
    };
  }
}

let gsiScriptPromise: Promise<void> | null = null;

function loadGoogleIdentityScript(): Promise<void> {
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }
  if (gsiScriptPromise) {
    return gsiScriptPromise;
  }

  gsiScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In script.')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiScriptPromise = null;
      reject(new Error('Unable to load Google Identity Services. Check your internet connection.'));
    };
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

interface GoogleSignInButtonProps {
  clientId: string | null;
  loadingConfig?: boolean;
  disabled?: boolean;
  onCredential: (credential: string) => void;
  onError: (message: string) => void;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  clientId,
  loadingConfig = false,
  disabled = false,
  onCredential,
  onError,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    onCredentialRef.current = onCredential;
    onErrorRef.current = onError;
  }, [onCredential, onError]);

  useEffect(() => {
    if (!clientId) {
      setScriptReady(false);
      return;
    }

    let cancelled = false;

    const initGoogleButton = async () => {
      try {
        await loadGoogleIdentityScript();
        if (cancelled || !containerRef.current || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response?.credential) {
              onCredentialRef.current(response.credential);
            } else {
              onErrorRef.current('Google sign-in did not return an ID credential.');
            }
          },
          auto_select: false,
        });

        containerRef.current.innerHTML = '';
        const targetWidth = Math.min(380, Math.max(240, containerRef.current.offsetWidth || 350));
        window.google.accounts.id.renderButton(containerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'rectangular',
          width: targetWidth,
        });
        setScriptReady(true);
      } catch (err) {
        if (!cancelled) {
          setScriptReady(false);
          onErrorRef.current(
            err instanceof Error ? err.message : 'Unable to initialize Google Sign-In.'
          );
        }
      }
    };

    void initGoogleButton();

    return () => {
      cancelled = true;
    };
  }, [clientId]);

  if (loadingConfig) {
    return (
      <div className="h-11 w-full rounded-xl border border-slate-200 bg-[#F4F6F9] flex items-center justify-center text-xs text-slate-500">
        Checking Google Sign-In configuration...
      </div>
    );
  }

  if (!clientId) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          onClick={() =>
            onError(
              'Google Sign-In requires GOOGLE_CLIENT_ID in backend/.env (with http://localhost:5173 authorized in Google Cloud Console).'
            )
          }
          className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white/95 px-4 py-3 text-sm font-semibold text-[#0B1F3A] shadow-sm hover:border-[#D4AF37] hover:bg-[#FDF8E8]/60 transition-all cursor-pointer"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.02v3.14C3.03 21.14 7.19 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.03 14.01c-.25-.73-.39-1.51-.39-2.31s.14-1.58.39-2.31V6.25H1.02C.37 7.55 0 9.01 0 11.7s.37 4.15 1.02 5.45l4.01-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.12 15.3 0 12 0 7.19 0 3.03 2.86 1.02 7.01l4.01 3.14C6.01 7.19 8.76 4.75 12 4.75Z"
            />
          </svg>
          <span>Sign in with Google</span>
        </button>
        <p className="text-[11px] text-center text-slate-600">
          Set <code className="font-mono">GOOGLE_CLIENT_ID</code> in{' '}
          <code className="font-mono">backend/.env</code> to enable Google OAuth.
        </p>
      </div>
    );
  }

  return (
    <div className={disabled ? 'pointer-events-none opacity-60' : ''}>
      <div
        ref={containerRef}
        className="flex min-h-[44px] w-full items-center justify-center"
      />
      {!scriptReady && (
        <div className="mt-1 text-center text-[11px] text-slate-500">
          Loading Google Sign-In button...
        </div>
      )}
    </div>
  );
};
