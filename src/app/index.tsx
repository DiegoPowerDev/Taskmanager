import { Redirect } from 'expo-router';

export default function Index() {
  // ✅ Simple redirect - el _layout.tsx maneja la lógica
  return <Redirect href="/login" />;
}
