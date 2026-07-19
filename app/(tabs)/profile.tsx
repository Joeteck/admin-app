import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/lib/auth-context';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { colors, spacing, typography } from '../../src/theme/tokens';
import { Role } from '../../src/types/models';

const ROLE_LABELS: Record<Role, string> = {
  CUSTOMER: 'Customer',
  STAFF: 'Staff',
  OWNER: 'Owner',
  SUPER_ADMIN: 'Super Admin',
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  return (
    <ScreenContainer>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{(user?.name ?? user?.phone ?? '?').charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={styles.name}>{user?.name ?? 'Store staff'}</Text>
      <Text style={styles.phone}>{user?.phone}</Text>

      <Card style={styles.roleCard}>
        <Text style={styles.roleLabel}>Role</Text>
        <Text style={styles.roleValue}>{user ? ROLE_LABELS[user.role] : '\u2014'}</Text>
      </Card>

      <Button label="Log out" variant="secondary" onPress={handleLogout} style={styles.logoutButton} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: spacing.xl,
  },
  avatarText: { ...typography.h1, color: colors.primaryDark },
  name: { ...typography.h2, color: colors.textPrimary, textAlign: 'center', marginTop: spacing.md },
  phone: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.xl },
  roleCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  roleLabel: { ...typography.body, color: colors.textSecondary },
  roleValue: { ...typography.bodyBold, color: colors.textPrimary },
  logoutButton: {},
});
