import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  // Don't throw — Google sign-in is optional. Phone/OTP login still works without this.
  // eslint-disable-next-line no-console
  console.warn(
    'EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY are not set — Google sign-in will be unavailable.',
  );
}

// This is Supabase's own Auth client, used ONLY to run the Google OAuth handshake and
// obtain a Supabase session. It is separate from our backend's own auth — once we have
// a Supabase access token, authApi.googleLogin() exchanges it for our own app JWTs
// (see src/api/auth.ts), and everything after that uses our backend exactly like
// phone/OTP login does. Supabase never issues tokens our backend trusts directly.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
