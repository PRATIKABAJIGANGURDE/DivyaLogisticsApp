import { Stack, useRouter, usePathname } from 'expo-router';
import { LayoutDashboard, Plus, List, FileText, LogOut } from 'lucide-react-native';
import { TouchableOpacity, Text, View, StyleSheet, Alert } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';

function CustomHeader() {
  const router = useRouter();
  const pathname = usePathname();

  const currentTitle = 
    pathname === '/(app)/dashboard' ? 'Divya Logistics' :
    pathname === '/(app)/add-entry' ? 'Add Entry' :
    pathname === '/(app)/all-entries' ? 'All Entries' :
    pathname === '/(app)/invoices' ? 'Manual Invoices' :
    'Divya Logistics';

  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{currentTitle}</Text>
    </View>
  );
}

function BottomTabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: logout
        }
      ]
    );
  };

  const tabs = [
    { name: 'Dashboard', route: '/(app)/dashboard', icon: LayoutDashboard },
    { name: 'All Entries', route: '/(app)/all-entries', icon: List },
    { name: 'Add Entry', route: '/(app)/add-entry', icon: Plus, isCenter: true },
    { name: 'Invoices', route: '/(app)/invoices', icon: FileText },
    { name: 'Logout', icon: LogOut, isLogout: true, onPress: handleLogout },
  ];

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab, index) => {
        const Icon = tab.icon;
        const isActive = tab.route && pathname === tab.route;
        
        if (tab.isLogout) {
          return (
            <TouchableOpacity
              key={index}
              style={styles.tabItem}
              onPress={tab.onPress}
            >
              <Icon 
                size={22} 
                color={Colors.danger}
                strokeWidth={2}
              />
              <Text style={styles.tabLabelLogout}>
                {tab.name}
              </Text>
            </TouchableOpacity>
          );
        }
        
        if (tab.isCenter) {
          return (
            <TouchableOpacity
              key={index}
              style={[styles.tabItem, styles.tabCenterItem]}
              onPress={() => router.push(tab.route as any)}
            >
              <View style={styles.centerButton}>
                <Plus size={28} color="#FFFFFF" strokeWidth={3} />
              </View>
              <Text style={styles.tabCenterLabel}>{tab.name}</Text>
            </TouchableOpacity>
          );
        }

        return (
          <TouchableOpacity
            key={index}
            style={styles.tabItem}
            onPress={() => router.push(tab.route as any)}
          >
            <Icon 
              size={22} 
              color={isActive ? Colors.primary : Colors.text.secondary}
              strokeWidth={isActive ? 2.5 : 2}
            />
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function AppLayout() {
  return (
    <View style={styles.mainContainer}>
      <Stack
        screenOptions={{
          header: () => <CustomHeader />,
          contentStyle: styles.stackContent,
        }}
      >
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="add-entry" />
        <Stack.Screen name="all-entries" />
        <Stack.Screen name="invoices" />
      </Stack>
      <BottomTabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  stackContent: {
    paddingBottom: 90,
  },
  header: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    paddingTop: 12,
    paddingBottom: 32,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
    gap: 4,
  },
  tabCenterItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: -30,
  },
  centerButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  tabLabel: {
    fontSize: 11,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  tabLabelActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  tabLabelLogout: {
    fontSize: 11,
    color: Colors.danger,
    marginTop: 2,
  },
  tabCenterLabel: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '600' as const,
    marginTop: 4,
  },
});
