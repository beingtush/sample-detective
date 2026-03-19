import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useToastStore } from '@/stores/toastStore';
import { colors } from '@/constants/theme';

const iconMap = {
  info: 'information-circle' as const,
  error: 'alert-circle' as const,
  success: 'checkmark-circle' as const,
};

const colorMap = {
  info: colors.primary,
  error: colors.error,
  success: '#22c55e',
};

function ToastItem({ id, message, type }: { id: string; message: string; type: 'info' | 'error' | 'success' }) {
  const dismissToast = useToastStore((s) => s.dismissToast);

  return (
    <Animated.View
      entering={FadeInUp.duration(200)}
      exiting={FadeOutUp.duration(200)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: colors.surface,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginHorizontal: 16,
        marginBottom: 8,
        borderLeftWidth: 3,
        borderLeftColor: colorMap[type],
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      <Ionicons name={iconMap[type]} size={20} color={colorMap[type]} />
      <Text style={{ flex: 1, color: colors.textPrimary, fontSize: 14 }}>{message}</Text>
      <Pressable onPress={() => dismissToast(id)} hitSlop={8}>
        <Ionicons name="close" size={18} color={colors.textMuted} />
      </Pressable>
    </Animated.View>
  );
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <View style={{ position: 'absolute', top: 60, left: 0, right: 0, zIndex: 1000 }}>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} />
      ))}
    </View>
  );
}
