import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { display: 'none' } }}>
      {/* Jika ingin menghilangkan tab bar sepenuhnya di dashboard, 
          tambahkan tabBarStyle: { display: 'none' } */}
      <Tabs.Screen name="dashboard" />
    </Tabs>
  );
}