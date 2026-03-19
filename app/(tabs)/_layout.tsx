import { Tabs } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AudioMiniPlayer } from '@/components/ui/AudioMiniPlayer';
import { colors } from '@/constants/theme';
import { usePlayerStore } from '@/stores/playerStore';

const TAB_CONFIG: Record<string, { icon: React.ComponentProps<typeof Ionicons>['name']; label: string }> = {
  index: { icon: 'search', label: 'DISCOVER' },
  trending: { icon: 'flame', label: 'TRENDING' },
  crate: { icon: 'archive', label: 'MY CRATE' },
  profile: { icon: 'person', label: 'PROFILE' },
};

export default function TabLayout() {
  const currentTrack = usePlayerStore((s) => s.currentTrack);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => (
        <View style={{ backgroundColor: colors.surfaceDim }}>
          {currentTrack ? <AudioMiniPlayer /> : null}
          <View
            style={{
              backgroundColor: colors.surfaceDim,
              borderTopWidth: 1,
              borderTopColor: colors.border,
              flexDirection: 'row',
              height: 64,
              paddingBottom: 8,
              paddingTop: 8,
            }}
          >
            {props.state.routes.map((route, index) => {
              const isFocused = props.state.index === index;
              const config = TAB_CONFIG[route.name] ?? { icon: 'help', label: route.name };
              const tintColor = isFocused ? colors.primary : '#9ca3af';

              return (
                <Pressable
                  key={route.key}
                  onPress={() => {
                    const event = props.navigation.emit({
                      type: 'tabPress',
                      target: route.key,
                      canPreventDefault: true,
                    });
                    if (!isFocused && !event.defaultPrevented) {
                      props.navigation.navigate(route.name);
                    }
                  }}
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                    transform: [{ scale: isFocused ? 1.1 : 1 }],
                  }}
                >
                  <Ionicons name={config.icon} size={22} color={tintColor} />
                  <Text
                    style={{
                      color: tintColor,
                      fontSize: 9,
                      fontFamily: 'Manrope_700Bold',
                      textTransform: 'uppercase',
                      letterSpacing: 1.5,
                    }}
                  >
                    {config.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    >
      <Tabs.Screen name="index" options={{ title: 'Discover' }} />
      <Tabs.Screen name="trending" options={{ title: 'Trending' }} />
      <Tabs.Screen name="crate" options={{ title: 'My Crate' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
