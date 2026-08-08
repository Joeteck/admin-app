import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useLinkingURL } from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useAuth } from '../src/lib/auth-context';
import { colors, spacing, typography } from '../src/theme/tokens';

WebBrowser.maybeCompleteAuthSession();

export default function AuthCallbackScreen() {
  const { loginWithGoogle } = useAuth();
  const url = useLinkingURL();

  useEffect(() => {
    const handleCallback = async () => {
      if (!url) {
        router.replace('/login');
        return;
      }

      // The access token is passed in the URL fragment (#access_token=...)
      // Parse the fragment from the URL
      const fragment = url.split('#')[1] ?? url.split('?')[1] ?? '';
      const params = new URLSearchParams(fragment);

      const errorDescription = params.get('error_description') ?? params.get('error');
      if (errorDescription) {
        console.error('Auth callback error:', errorDescription);
        router.replace('/login');
        return;
      }

      const accessToken = params.get('access_token');
      if (!accessToken) {
        console.error('No access token in callback URL');
        router.replace('/login');
        return;
      }

      try {
        const user = await loginWithGoogle(accessToken);
        
        if (user) {
          router.replace('/(tabs)/dashboard');
        } else {
          router.replace('/login');
        }
      } catch (error) {
        console.error('Auth callback error:', error);
        router.replace('/login');
      }
    };

    handleCallback();
  }, [url, loginWithGoogle]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>Signing you in...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  text: {
    ...typography.body,
    color: colors.textSecondary,
  },
});