// app/(app)/_layout.js
import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Main Tabs (Lead Folder) */}
      <Stack.Screen name="Lead" />
      
      {/* Standalone Screen: Post Lead */}
      <Stack.Screen 
        name="post-lead" 
        options={{ 
          headerShown: false,
          presentation: 'modal', // Makes it slide up
          animation: 'slide_from_bottom'
        }} 
      />
    </Stack>
  );
}