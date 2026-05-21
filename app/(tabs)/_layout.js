import React from 'react';
import { Tabs } from 'expo-router';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontFamily } from '../../src/theme/tokens';

function AddTabButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.addButtonWrap} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.addButton}>
        <View style={styles.addButtonInner}>
          <Feather name="plus" size={26} color={Colors.white} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

function TabIcon({ name, focused }) {
  // Select solid variant if focused, outline otherwise
  const iconName = focused ? name : `${name}-outline`;
  
  return (
    <View style={styles.iconContainer}>
      {focused && <View style={styles.activeIndicator} />}
      <Ionicons
        name={iconName}
        size={24}
        color={focused ? Colors.primary : Colors.textMuted}
      />
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  
  // Adjusted dimensions for floating effect
  const paddingBottom = Math.max(insets.bottom, 16);
  const barHeight = 64 + paddingBottom;
  
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: true,
          tabBarHideOnKeyboard: true,
          tabBarStyle: [
            styles.tabBar,
            {
              height: barHeight,
              paddingBottom: paddingBottom - 4,
            }
          ],
          tabBarLabelStyle: styles.tabLabel,
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textMuted,
          tabBarItemStyle: {
            height: 60,
            paddingTop: 8,
          }
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Explore',
            tabBarIcon: ({ focused }) => <TabIcon name="compass" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="create"
          options={{
            title: '',
            tabBarLabel: () => null,
            tabBarButton: (props) => <AddTabButton onPress={props.onPress} />,
          }}
        />
        <Tabs.Screen
          name="my-listings"
          options={{
            title: 'Listings',
            tabBarIcon: ({ focused }) => <TabIcon name="bookmarks" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ focused }) => <TabIcon name="person" focused={focused} />,
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
    
    // Superior Soft Brutalist Shadow
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 8,
    
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabLabel: {
    fontFamily: FontFamily.extrabold,
    fontSize: 10,
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 32,
  },
  activeIndicator: {
    position: 'absolute',
    top: -12, // Move slightly higher now that the bar is flat
    width: 20,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: Colors.primary,
  },
  addButtonWrap: {
    height: 70,
    width: 70,
    justifyContent: 'center',
    alignItems: 'center',
    top: -15, // Slight raise for interest
  },
  addButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#ffffff',
    padding: 4,
  },
  addButtonInner: {
    flex: 1,
    borderRadius: 25,
    backgroundColor: Colors.textPrimary, // Solid black look fitting soft brutalist
    justifyContent: 'center',
    alignItems: 'center',
  },
});
