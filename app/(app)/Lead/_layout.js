import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, SafeAreaView } from 'react-native';
import { Stack, useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function LeadLayout() {
  const router = useRouter();
  const pathname = usePathname();

  // Check if current route is active
  const isActive = (path) => pathname.includes(path);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0f" />
      
      {/* Main Content Area - Loads index.js, accounts-center.tsx, my_lead.js */}
      <View style={styles.contentContainer}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>

      {/* Global Bottom Navigation */}
      <View style={styles.bottomNav}>
        {/* Home Tab */}
        <TouchableOpacity 
          style={styles.navItem} 
          onPress={() => router.push('/(app)/Lead')} // Points to index.js in Lead folder
        >
          <Ionicons 
            name={isActive('index') || pathname === '/Lead' ? "home" : "home-outline"} 
            size={24} 
            color={isActive('index') || pathname === '/Lead' ? "#3B82F6" : "#888"} 
          />
          <Text style={[styles.navLabel, (isActive('index') || pathname === '/Lead') && styles.navLabelActive]}>
            Home
          </Text>
        </TouchableOpacity>
        
        {/* Add Post Tab */}
        <TouchableOpacity 
          style={styles.navItemCenter} 
          // ERROR FIX: Ensure post-lead.tsx is in app/(app)/ folder
          onPress={() => router.push('/(app)/post-lead')} 
        >
          <View style={styles.addButton}>
            <Ionicons name="add" size={28} color="#fff" />
          </View>
        </TouchableOpacity>
        
        {/* Profile Tab */}
        <TouchableOpacity 
          style={styles.navItem} 
          // ERROR FIX: Changed from '/(app)/profile' to correct filename
          onPress={() => router.push('/(app)/Lead/accounts-center')} 
        >
          <Ionicons 
            name={isActive('accounts-center') ? "person" : "person-outline"} 
            size={24} 
            color={isActive('accounts-center') ? "#3B82F6" : "#888"} 
          />
          <Text style={[styles.navLabel, isActive('accounts-center') && styles.navLabelActive]}>
            Profile
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  contentContainer: { flex: 1 },
  bottomNav: { 
    flexDirection: 'row', 
    justifyContent: 'space-around', 
    alignItems: 'center', 
    backgroundColor: '#1a1a2e', 
    paddingVertical: 10, 
    paddingBottom: 20, 
    borderTopWidth: 1, 
    borderTopColor: '#2a2a3e' 
  },
  navItem: { alignItems: 'center', flex: 1 },
  navItemCenter: { alignItems: 'center', flex: 1, marginTop: -30 },
  navLabel: { fontSize: 11, color: '#888', marginTop: 4 },
  navLabelActive: { color: '#3B82F6' },
  addButton: { 
    width: 56, 
    height: 56, 
    borderRadius: 28, 
    backgroundColor: '#3B82F6', 
    justifyContent: 'center', 
    alignItems: 'center', 
    shadowColor: '#3B82F6', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 8, 
    elevation: 8 
  },
});