import React from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';
import { useCrateStore } from '@/stores/crateStore';
import { signOut, signInWithGoogle } from '@/services/firebase';
import { colors, shadows } from '@/constants/theme';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { version } = require('../../package.json');

interface SettingRowProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
}

function SettingRow({ icon, label, value, onPress, danger = false }: SettingRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 14,
        backgroundColor: pressed ? colors.surfaceHigh : 'transparent',
        gap: 14,
      })}
    >
      <Ionicons name={icon} size={20} color={danger ? colors.error : colors.textSecondary} />
      <Text style={{ flex: 1, color: danger ? colors.error : colors.textPrimary, fontSize: 15, fontFamily: 'Manrope_500Medium' }}>{label}</Text>
      {value ? <Text style={{ color: colors.textMuted, fontSize: 13, fontFamily: 'Manrope_400Regular' }}>{value}</Text> : null}
      {onPress && !danger ? <Ionicons name="chevron-forward" size={16} color={colors.textMuted} /> : null}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const { user, setUser } = useAuthStore();
  const { items } = useCrateStore();

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          setUser(null);
        },
      },
    ]);
  }

  async function handleSignIn() {
    try {
      const u = await signInWithGoogle();
      setUser(u);
    } catch {
      Alert.alert('Error', 'Sign in failed. Please try again.');
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.backgroundDeep }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 }}>
          <Text style={{ color: colors.textPrimary, fontSize: 34, fontFamily: 'PlusJakartaSans_800ExtraBold' }}>Profile</Text>
        </View>

        {user ? (
          <>
            {/* User card */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginHorizontal: 20,
                padding: 16,
                backgroundColor: colors.surface,
                borderRadius: 20,
                gap: 16,
                marginBottom: 24,
              }}
            >
              {user.photoURL ? (
                <Image
                  source={{ uri: user.photoURL }}
                  style={{ width: 60, height: 60, borderRadius: 30 }}
                  contentFit="cover"
                />
              ) : (
                <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: colors.surfaceHighest, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="person" size={28} color={colors.textMuted} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.textPrimary, fontSize: 18, fontFamily: 'PlusJakartaSans_700Bold' }}>{user.displayName}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2, fontFamily: 'Manrope_400Regular' }}>{user.email}</Text>
              </View>
            </View>

            {/* Stats */}
            <View
              style={{
                flexDirection: 'row',
                marginHorizontal: 20,
                marginBottom: 24,
                gap: 12,
              }}
            >
              {[
                { label: 'Crate Size', value: String(items.length) },
                { label: 'Sample Chains', value: '∞' },
              ].map(({ label, value }) => (
                <View
                  key={label}
                  style={{
                    flex: 1,
                    backgroundColor: colors.surface,
                    borderRadius: 16,
                    padding: 16,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: colors.primary, fontSize: 26, fontFamily: 'PlusJakartaSans_800ExtraBold' }}>{value}</Text>
                  <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 4, fontFamily: 'Manrope_400Regular' }}>{label}</Text>
                </View>
              ))}
            </View>

            {/* Settings */}
            <View style={{ marginHorizontal: 20, backgroundColor: colors.surface, borderRadius: 20, overflow: 'hidden' }}>
              <SettingRow icon="notifications-outline" label="Notifications" value="Off" />
              <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 20 }} />
              <SettingRow icon="information-circle-outline" label="App Version" value={`v${version}`} />
              <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 20 }} />
              <SettingRow icon="log-out-outline" label="Sign Out" onPress={handleSignOut} danger />
            </View>
          </>
        ) : (
          <View style={{ alignItems: 'center', paddingTop: 60, paddingHorizontal: 40, gap: 16 }}>
            <Ionicons name="person-circle-outline" size={80} color={colors.textMuted} />
            <Text style={{ color: colors.textPrimary, fontSize: 20, fontFamily: 'PlusJakartaSans_700Bold', textAlign: 'center' }}>
              Sign in to sync your crate
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20, fontFamily: 'Manrope_400Regular' }}>
              Your saved songs will sync across devices with Google.
            </Text>
            <Pressable
              onPress={handleSignIn}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                backgroundColor: colors.primary,
                borderRadius: 100,
                paddingHorizontal: 28,
                paddingVertical: 14,
                marginTop: 8,
                opacity: pressed ? 0.85 : 1,
                ...shadows.glow,
              })}
            >
              <Ionicons name="logo-google" size={20} color={colors.backgroundDeep} />
              <Text style={{ color: colors.backgroundDeep, fontSize: 16, fontFamily: 'Manrope_700Bold' }}>
                Continue with Google
              </Text>
            </Pressable>
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 20, fontFamily: 'Manrope_400Regular' }}>v{version}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
