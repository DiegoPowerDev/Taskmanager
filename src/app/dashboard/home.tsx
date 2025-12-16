import { View, Text, Pressable } from 'react-native';
import { getAuth, signOut } from 'firebase/auth';
import { router } from 'expo-router';
import { toast } from 'sonner-native';
import { useFireStore } from '../../store/fireStore';
import ScheduleTable from '../../../components/scheduleTable';

export default function Home() {
  const { theme, textTheme } = useFireStore();

  const handleLogout = async () => {
    try {
      const auth = getAuth();
      await signOut(auth);
      toast.success('Logged out successfully');
      router.replace('/login');
    } catch (error) {
      toast.error('Error logging out');
      console.error(error);
    }
  };

  return (
    <View style={{ backgroundColor: theme }} className="flex-1">
      {/* Header */}
      <View className="border-b border-gray-700 p-4">
        <View className="flex-row items-center justify-between">
          <Text style={{ color: textTheme }} className="text-2xl font-bold">
            Dashboard
          </Text>
          <Pressable onPress={handleLogout} className="rounded bg-red-600 px-4 py-2">
            <Text className="font-bold text-white">Logout</Text>
          </Pressable>
        </View>
      </View>

      {/* Content */}
      <ScheduleTable />
    </View>
  );
}
