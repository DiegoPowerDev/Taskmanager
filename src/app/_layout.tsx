import { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { View, ActivityIndicator, Text } from 'react-native';
import { onAuthChange } from '../firebase/auth';
import { Toaster } from 'sonner-native';
import '../global.css';

export default function RootLayout() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthChange((currentUser) => {
      console.log('🔐 Auth state:', currentUser ? currentUser.email : 'No user');
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (loading) return;

    const inAuth = segments[0] === '(auth)';
    const inDashboard = segments[0] === '(dashboard)';

    console.log('📍 Segments:', segments);

    if (!user && !inAuth) {
      // No autenticado -> enviar al login
      router.replace('/(auth)/login');
    } else if (user && user.emailVerified && !inDashboard) {
      // Usuario autenticado y verificado -> dashboard
      router.replace('/(dashboard)/home');
    } else if (user && !user.emailVerified && !inAuth) {
      // Usuario no verificado -> login
      router.replace('/(auth)/login');
    }
  }, [user, loading, segments]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="mt-4 text-white">Loading...</Text>
      </View>
    );
  }

  return (
    <>
      <Slot />
      <Toaster />
    </>
  );
}
