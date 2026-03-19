import React from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CrateItem } from '@/components/crate/CrateItem';
import { useCrateStore } from '@/stores/crateStore';
import { useAuthStore } from '@/stores/authStore';
import { signInWithGoogle } from '@/services/firebase';
import { colors, shadows } from '@/constants/theme';

export default function CrateScreen() {
  const router = useRouter();
  const { items, removeFromCrate } = useCrateStore();
  const { user, setUser } = useAuthStore();

  async function handleSignIn() {
    try {
      const u = await signInWithGoogle();
      setUser(u);
    } catch (err) {
      Alert.alert('Sign In Failed', 'Could not sign in with Google. Please try again.');
    }
  }

  function handleRemove(songId: string) {
    if (!user) return;
    Alert.alert('Remove from crate?', 'This song will be removed from your crate.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeFromCrate(songId, user.uid) },
    ]);
  }

  if (!user) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.backgroundDeep, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }} edges={['top']}>
        <Ionicons name="archive-outline" size={64} color={colors.textMuted} style={{ marginBottom: 20 }} />
        <Text style={{ color: colors.textPrimary, fontSize: 22, fontFamily: 'PlusJakartaSans_700Bold', textAlign: 'center', marginBottom: 8 }}>
          Your Crate Awaits
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 32, fontFamily: 'Manrope_400Regular' }}>
          Sign in with Google to save your favorite songs and build your personal sample crate.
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
            opacity: pressed ? 0.85 : 1,
            ...shadows.glow,
          })}
        >
          <Ionicons name="logo-google" size={20} color={colors.backgroundDeep} />
          <Text style={{ color: colors.backgroundDeep, fontSize: 16, fontFamily: 'Manrope_700Bold' }}>
            Continue with Google
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.backgroundDeep }} edges={['top']}>
      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
        <Text style={{ color: colors.textPrimary, fontSize: 34, fontFamily: 'PlusJakartaSans_800ExtraBold' }}>My Crate</Text>
        <Text style={{ color: colors.textMuted, fontSize: 14, marginTop: 4, fontFamily: 'Manrope_400Regular' }}>
          {items.length} {items.length === 1 ? 'song' : 'songs'} saved
        </Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CrateItem
            item={item}
            onPress={() => router.push(`/song/${item.songId}`)}
            onRemove={() => handleRemove(item.songId)}
          />
        )}
        ListEmptyComponent={
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, paddingHorizontal: 40 }}>
            <Ionicons name="archive-outline" size={52} color={colors.textMuted} style={{ marginBottom: 16 }} />
            <Text style={{ color: colors.textPrimary, fontSize: 18, fontFamily: 'PlusJakartaSans_700Bold', textAlign: 'center', marginBottom: 8 }}>
              Your crate is empty
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20, fontFamily: 'Manrope_400Regular' }}>
              Start digging. Tap the archive icon on any song to add it here.
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 100, paddingTop: 8, gap: 24, flexGrow: 1 }}
      />

      {/* Floating Action Button */}
      {items.length > 0 && (
        <View style={{
          position: 'absolute',
          bottom: 24,
          right: 20,
        }}>
          <Pressable
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: colors.primary,
              borderRadius: 100,
              paddingHorizontal: 20,
              paddingVertical: 14,
              opacity: pressed ? 0.85 : 1,
              ...shadows.glow,
            })}
          >
            <Ionicons name="share-outline" size={18} color={colors.backgroundDeep} />
            <Text style={{ color: colors.backgroundDeep, fontSize: 14, fontFamily: 'Manrope_700Bold' }}>
              Share Crate
            </Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
