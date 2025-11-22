// app/_layout.tsx

import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { StatusBar } from 'expo-status-bar';

function RootLayoutNav() {
  const { user, company, accessToken, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Don't do anything while loading
    if (isLoading) {
      console.log('⏳ Still loading auth state...');
      return;
    }

    const inAuthGroup = segments[0] === '(auth)';
    const inAppGroup = segments[0] === '(app)';
    
    // Check if user is on complete-profile page
    const onCompleteProfile = segments[0] === '(auth)' && segments[1] === 'complete-profile';

    console.log('🔍 Navigation check:', { 
      hasToken: !!accessToken,
      hasUser: !!user, 
      hasCompany: !!company, 
      segments, 
      inAuthGroup, 
      inAppGroup,
      onCompleteProfile
    });

    // Case 1: No access token (not authenticated) - redirect to phone entry
    if (!accessToken || !user) {
      if (!inAuthGroup) {
        console.log('➡️ No valid session, redirecting to phone-entry');
        router.replace('/(auth)/phone-entry');
      }
      return;
    }

    // Case 2: Has token and user but no company - redirect to GST entry
    // This happens when user verifies OTP but hasn't completed company setup
    if (accessToken && user && !company) {
      if (!inAuthGroup) {
        console.log('➡️ User authenticated but no company, redirecting to gst-entry');
        router.replace('/(auth)/gst-entry');
      }
      return;
    }

    // Case 3: Has token, user, and company
    if (accessToken && user && company) {
      // IMPORTANT: If user is on complete-profile, let them stay there
      // They need to review their profile before going to the app
      if (onCompleteProfile) {
        console.log('📋 User is on complete-profile, allowing them to stay');
        return;
      }
      
      // Otherwise, if they're still in auth group, redirect to app
      if (inAuthGroup) {
        console.log('➡️ Fully authenticated, redirecting to Lead index');
        router.replace('/(app)/Lead');
      }
      return;
    }
  }, [user, company, accessToken, segments, isLoading]);

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}