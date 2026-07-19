import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../src/lib/auth-context';
import { Button } from '../src/components/Button';
import { TextField } from '../src/components/TextField';
import { colors, spacing, typography } from '../src/theme/tokens';

const PHONE_REGEX = /^\+?[0-9]{10,15}$/;

export default function LoginScreen() {
  const { requestOtp } = useAuth();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    setError(null);
    if (!PHONE_REGEX.test(phone.trim())) {
      setError('Enter a valid phone number, e.g. +2348012345678');
      return;
    }

    setLoading(true);
    try {
      await requestOtp(phone.trim());
      router.push({ pathname: '/verify', params: { phone: phone.trim() } });
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Could not send code. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <View style={styles.brand}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>CM</Text>
          </View>
          <Text style={styles.title}>Community Mart</Text>
          <Text style={styles.subtitle}>Staff & Admin Login</Text>
        </View>

        <View style={styles.form}>
          <TextField
            label="Phone number"
            placeholder="+2348012345678"
            keyboardType="phone-pad"
            autoComplete="tel"
            value={phone}
            onChangeText={setPhone}
            error={error ?? undefined}
          />
          <Button label="Send code" onPress={handleContinue} loading={loading} />
        </View>

        <Text style={styles.footer}>
          Only store staff, owner, and admin accounts can access this app.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.xxl },
  brand: { alignItems: 'center', gap: spacing.sm },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  logoText: { color: colors.textOnPrimary, fontSize: 22, fontWeight: '700' },
  title: { ...typography.h1, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary },
  form: { gap: spacing.lg },
  footer: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
});
