import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { COLORS } from '../../../src/styles/tokens';
import { styles } from '../../../src/ui';

export const unstable_settings = {
  initialRouteName: 'home',
};

function AppTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const tabs = [
    { name: 'home', title: 'Beranda', icon: 'home-outline', activeIcon: 'home' },
    { name: 'profile', title: 'Profil', icon: 'person-outline', activeIcon: 'person' },
  ] as const;

  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {tabs.map((tab) => {
        const routeIndex = state.routes.findIndex((route) => route.name === tab.name);
        const route = state.routes[routeIndex];
        const focused = state.index === routeIndex;
        const options = descriptors[route.key]?.options;
        return (
          <Pressable
            key={tab.name}
            accessibilityRole="button"
            accessibilityState={focused ? { selected: true } : {}}
            accessibilityLabel={options?.tabBarAccessibilityLabel || tab.title}
            onPress={() => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            }}
            style={[styles.tabItem, focused && styles.tabItemActive]}
          >
            <Ionicons name={(focused ? tab.activeIcon : tab.icon) as keyof typeof Ionicons.glyphMap} size={16} color={focused ? COLORS.accent : COLORS.muted} />
            <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{tab.title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <AppTabBar {...props} />}
    >
      <Tabs.Screen name="home" options={{ title: 'Beranda' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
    </Tabs>
  );
}
