import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../src/lib/auth-context';
import { getErrorMessage } from '../src/lib/errors';
import { Role } from '../src/types/models';

const STAFF_ROLES: Role[] = ['STAFF', 'OWNER', 'SUPER_ADMIN'];
import { Button } from '../src/components/Button';
import { TextField } from '../src/components/TextField';
import { colors, spacing, typography } from '../src/theme/tokens';

export default function VerifyScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { verifyOtp, logout } = useAuth();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    setError(null);
    if (code.trim().length !== 6) {
      setError('Enter the 6-digit code');
      return;
    }

    setLoading(true);
    try {
      const loggedInUser = await verifyOtp(phone, code.trim(), name.trim() || undefined);
      if (!STAFF_ROLES.includes(loggedInUser.role)) {
        setError('This app is for store staff only. Your account doesn\u2019t have access.');
        await logout();
        return;
      }
      router.replace('/(tabs)/dashboard');
    } catch (err: any) {
      setError(getErrorMessage(err, 'Invalid or expired code'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.container}>
        <View>
          <Text style={styles.title}>Enter your code</Text>
          <Text style={styles.subtitle}>We sent a 6-digit code to {phone}</Text>
        </View>

        <View style={styles.form}>
          <TextField
            label="Verification code"
            placeholder="123456"
            keyboardType="number-pad"
            maxLength={6}
            value={code}
            onChangeText={setCode}
            error={error ?? undefined}
          />
          <TextField
            label="Your name (first time only)"
            placeholder="e.g. Amaka"
            value={name}
            onChangeText={setName}
          />
          <Button label="Verify & Sign in" onPress={handleVerify} loading={loading} />
          <Button label="Use a different number" variant="ghost" onPress={() => router.back()} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.xxl },
  title: { ...typography.h2, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  form: { gap: spacing.lg },
});
