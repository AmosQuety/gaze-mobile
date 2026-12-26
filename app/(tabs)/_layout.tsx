import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import React from 'react';

import { ProfileLoading } from '@/components/profile-loading';
import { Colors } from '@/constants/theme';
import { useMyProfile } from '@/hooks/use-my-profile';

export default function TabLayout() {
  const { data: profile } = useMyProfile();

  if (!profile) return <ProfileLoading />;
  if (!profile.profileComplete) return <Redirect href="/profile-setup" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.light.tint,
        tabBarInactiveTintColor: Colors.light.mutedText,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#f0ece8',
          height: 72,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="home-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="heart-outline" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
