import { Tabs } from 'expo-router';
import React from 'react';
import { View, StyleSheet, Image, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HapticTab } from '@/components/HapticTab';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Header = () => {
  const colorScheme = useColorScheme();
  const iconColor = Colors[colorScheme ?? 'light'].text;

  const { address } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const formatHex = () => {
    if (!address) return;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const login = () => {
    connect({ connector: connectors[0] });
  }

  const logOut = () => {
    disconnect();
  }

  const copyAddress = () => {
    if (!address) return;
    Clipboard.setStringAsync(address);
    Alert.alert('Address copied to clipboard');
  }

  const insets = useSafeAreaInsets();
  
  return (
    <View style={[
      styles.header,
      { paddingTop: insets.top }
    ]}>
      <Image 
        source={require('@/assets/images/favicon.png')}
        style={styles.logo}
      />
      {address ? (
        <View style={styles.addressContainer}>
          <TouchableOpacity onPress={copyAddress} style={styles.addressButton}>
            <Text style={[styles.addressText, { color: iconColor }]}>
              {formatHex()}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={logOut} style={styles.logoutButton}>
            <Ionicons name="log-out-outline" size={24} color={iconColor} />
          </TouchableOpacity>
        </View>
      )  : (
        <Ionicons name="wallet-outline" size={28} color={iconColor} onPress={login} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: 'transparent'
  },
  logo: {
    width: 28,
    height: 28,
    resizeMode: 'contain'
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  addressText: {
    fontSize: 16,
    fontWeight: '500'
  },
  addressButton: {
    padding: 4
  },
  logoutButton: {
    padding: 2
  }
});

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        header: () => <Header />,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ 
          title: 'Play',
          tabBarIcon: ({ color, size }) => <Ionicons name="extension-puzzle-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="about"
        options={{ 
          title: 'About',
          headerTitle: 'About',
          headerBackButtonDisplayMode: 'minimal',
          tabBarIcon: ({ color, size }) => <Ionicons name="information-circle-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="feed"
        options={{ 
          title: 'Feed',
          headerTitle: 'Feed',
          headerBackButtonDisplayMode: 'minimal',
          tabBarIcon: ({ color, size }) => <Ionicons name="newspaper-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{ 
          title: 'Profile',
          headerTitle: 'Profile',
          headerBackButtonDisplayMode: 'minimal',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}