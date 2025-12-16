import { useState } from 'react';
import { View, Text, Pressable, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { login } from '../src/firebase/auth';
import { toast } from 'sonner-native';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      toast.error('Please enter email and password');
      return;
    }

    setLoading(true);

    try {
      await login(email, password, (res: any, msg: any) => {
        setLoading(false);

        if (res.success) {
          toast.success('Login successful');

          // ✅ Usar router sin useRouter()
          // ✅ Navegar a la ruta correcta según tu estructura
          router.replace('/dashboard/home');

          return;
        }

        if (res.error?.code === 'auth/invalid-credential') {
          toast.error('Email or password invalid');
          return;
        }

        if (res.error?.code === 'email-not-verified') {
          toast.error('Please verify your email before logging in.');
          return;
        }

        toast.error(msg || 'Login failed. Please try again.');
      });
    } catch (error) {
      setLoading(false);
      toast.error('An unexpected error occurred');
      console.error('Login error:', error);
    }
  };

  return (
    <View className="flex w-full flex-1 items-center justify-center bg-black">
      <View className="flex h-auto w-11/12 items-center gap-6 rounded-xl bg-gray-800 p-6">
        <Text className="text-3xl font-bold text-white">Login</Text>

        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!loading}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-black"
          placeholderTextColor="#999"
        />

        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          editable={!loading}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-black"
          placeholderTextColor="#999"
        />

        <Pressable
          onPress={handleSubmit}
          disabled={loading}
          className={`w-full rounded-lg py-3 ${
            loading ? 'bg-blue-400' : 'bg-blue-600 active:bg-blue-700'
          }`}>
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-center text-lg font-bold text-white">Sign In</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}
