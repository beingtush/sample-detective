import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AudioMiniPlayer } from '@/components/ui/AudioMiniPlayer';
import { colors } from '@/constants/theme';
import { usePlayerStore } from '@/stores/playerStore';

function TabBarIcon({ name, color }: { name: React.ComponentProps<typeof Ionicons>['name']; color: string }) {
  return <Ionicons name={name} size={24} color={color} />;
}

function TabBarWithPlayer() {
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  return (
    <View style={{ backgroundColor: colors.background }}>
      {currentTrack ? <AudioMiniPlayer /> : null}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '800', fontSize: 20 },
        headerShadowVisible: false,
      }}
      tabBar={(props) => (
        <View>
          <TabBarWithPlayer />
          <View
            style={{
              backgroundColor: colors.surface,
              borderTopWidth: 1,
              borderTopColor: colors.border,
              flexDirection: 'row',
              height: 60,
              paddingBottom: 8,
            }}
          >
            {props.state.routes.map((route, index) => {
              const { options } = props.descriptors[route.key];
              const label = options.tabBarLabel ?? options.title ?? route.name;
              const isFocused = props.state.index === index;
              const color = isFocused ? colors.primary : colors.textMuted;
              const iconName = (options as { tabBarIcon?: (p: {color: string}) => React.ReactNode }).tabBarIcon;

              return (
                <View
                  key={route.key}
                  style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 }}
                >
                  {iconName?.({ color })}
                </View>
              );
            })}
          </View>
        </View>
      )}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color }) => <TabBarIcon name="search" color={color} />,
        }}
      />
      <Tabs.Screen
        name="trending"
        options={{
          title: 'Trending',
          tabBarIcon: ({ color }) => <TabBarIcon name="flame" color={color} />,
        }}
      />
      <Tabs.Screen
        name="crate"
        options={{
          title: 'My Crate',
          tabBarIcon: ({ color }) => <TabBarIcon name="archive" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabBarIcon name="person-circle" color={color} />,
        }}
      />
    </Tabs>
  );
}
