import { useState, useCallback } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';
import { getErrorMessage } from '../lib/errors';
import { User } from '../types/models';

WebBrowser.maybeCompleteAuthSession();

interface UseGoogleSignInResult {
  signInWithGoogle: () => Promise<User | null>;
  loading: boolean;
  error: string | null;
}

/**
 * Runs Supabase's Google OAuth handshake in an in-app browser, then hands the resulting
 * Supabase access token to our backend (via AuthContext.loginWithGoogle) to exchange it
 * for our own app JWTs. Requires:
 *   1. Google enabled as a provider in the Supabase dashboard (Authentication → Providers),
 *      with a Google Cloud OAuth Client ID/Secret configured there.
 *   2. The redirect URL below (`communitymartadmin://auth-callback`) added to Supabase's
 *      allowed redirect URLs (Authentication → URL Configuration).
 */
export function useGoogleSignIn(): UseGoogleSignInResult {
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setError(null);
    setLoading(true);
    try {
      const redirectUrl = Linking.createURL('auth-callback');

      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true,
        },
      });

      if (oauthError || !data?.url) {
        throw oauthError ?? new Error('Could not start Google sign-in');
      }

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

      if (result.type !== 'success' || !result.url) {
        // User cancelled — not an error state worth surfacing as red text.
        return null;
      }

      const fragment = result.url.split('#')[1] ?? result.url.split('?')[1] ?? '';
      const params = new URLSearchParams(fragment);

      const errorDescription = params.get('error_description') ?? params.get('error');
      if (errorDescription) {
        throw new Error(errorDescription);
      }

      const accessToken = params.get('access_token');
      if (!accessToken) {
        throw new Error('Google sign-in did not return a valid session');
      }

      const user = await loginWithGoogle(accessToken);
      return user;
    } catch (err) {
      setError(getErrorMessage(err, 'Could not sign in with Google'));
      return null;
    } finally {
      setLoading(false);
    }
  }, [loginWithGoogle]);

  return { signInWithGoogle, loading, error };
}
