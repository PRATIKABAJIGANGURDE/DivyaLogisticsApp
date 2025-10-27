import { Stack, useRouter, usePathname } from 'expo-router';
import { LayoutDashboard, Plus, List, Image as ImageIcon, FileText, LogOut, Menu } from 'lucide-react-native';
import { TouchableOpacity, Text, View, StyleSheet, Alert, Modal, ScrollView, Pressable } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import { useState } from 'react';

function CustomHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuVisible, setMenuVisible] = useState(false);

  const handleLogout = () => {
    setMenuVisible(false);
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

  const menuItems = [
    { name: 'Dashboard', route: '/(app)/dashboard', icon: LayoutDashboard },
    { name: 'Add Entry', route: '/(app)/add-entry', icon: Plus },
    { name: 'All Entries', route: '/(app)/all-entries', icon: List },
    { name: 'Image Log Parser', route: '/(app)/image-parser', icon: ImageIcon },
    { name: 'Manual Invoices', route: '/(app)/invoices', icon: FileText },
  ];

  const currentTitle = menuItems.find(item => pathname === item.route)?.name || 'Dashboard';

  return (
    <>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.menuButton}>
          <Menu size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{currentTitle}</Text>
        <View style={styles.placeholder} />
      </View>

      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setMenuVisible(false)}>
          <View style={styles.menuContainer}>
            <Pressable onPress={(e) => e.stopPropagation()}>
              <View style={styles.menuHeader}>
                <Text style={styles.menuHeaderTitle}>Transport Management</Text>
                <Text style={styles.menuHeaderSubtitle}>Welcome, {user?.name || user?.email}</Text>
              </View>

              <ScrollView 
                style={styles.menuItems}
                showsVerticalScrollIndicator={false}
              >
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.route;
                  return (
                    <TouchableOpacity
                      key={item.route}
                      style={[styles.menuItem, isActive && styles.menuItemActive]}
                      onPress={() => {
                        setMenuVisible(false);
                        router.push(item.route as any);
                      }}
                    >
                      <Icon 
                        size={20} 
                        color={isActive ? Colors.primary : Colors.text.secondary} 
                      />
                      <Text style={[styles.menuItemText, isActive && styles.menuItemTextActive]}>
                        {item.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={styles.menuFooter}>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                  <LogOut size={20} color={Colors.danger} />
                  <Text style={styles.logoutText}>Sign Out</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        header: () => <CustomHeader />,
      }}
    >
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="add-entry" />
      <Stack.Screen name="all-entries" />
      <Stack.Screen name="image-parser" />
      <Stack.Screen name="invoices" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  menuButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  placeholder: {
    width: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  menuContainer: {
    width: '80%',
    maxWidth: 320,
    height: '100%',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  menuHeader: {
    backgroundColor: Colors.primary,
    padding: 20,
    paddingTop: 60,
  },
  menuHeaderTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  menuHeaderSubtitle: {
    fontSize: 14,
    color: '#E0E7FF',
  },
  menuItems: {
    flex: 1,
    paddingTop: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  menuItemActive: {
    backgroundColor: '#F0F4FF',
  },
  menuItemText: {
    fontSize: 16,
    color: Colors.text.secondary,
  },
  menuItemTextActive: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  menuFooter: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.danger,
  },
});
