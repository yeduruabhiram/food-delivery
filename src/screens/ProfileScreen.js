import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

const MENU_ITEMS = [
  { id: 1, title: 'Edit Profile', icon: '👤' },
  { id: 2, title: 'Orders History', icon: '📦' },
  { id: 3, title: 'Payments', icon: '💳' },
  { id: 4, title: 'Support', icon: '💬' },
  { id: 5, title: 'Settings', icon: '⚙️' },
];

export default function ProfileScreen({ navigation }) {
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigation.replace('Login');
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.profilePhoto}>
          <Text style={styles.profileEmoji}>👨‍💼</Text>
        </View>
        <Text style={styles.name}>John Doe</Text>
        <Text style={styles.email}>john@example.com</Text>
      </View>

      <View style={styles.menuContainer}>
        {MENU_ITEMS.map(item => (
          <TouchableOpacity key={item.id} style={styles.menuItem}>
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuTitle}>{item.title}</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
  },
  profilePhoto: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileEmoji: {
    fontSize: 100,
  },
  name: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 5,
  },
  email: {
    fontSize: 32,
    color: COLORS.grey,
  },
  menuContainer: {
    padding: SIZES.padding,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 110,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.cardRadius,
    paddingHorizontal: 20,
    marginBottom: SIZES.spacing,
    ...SHADOWS.small,
  },
  menuIcon: {
    fontSize: 50,
    marginRight: 20,
  },
  menuTitle: {
    flex: 1,
    fontSize: 36,
    color: COLORS.black,
  },
  arrow: {
    fontSize: 50,
    color: COLORS.grey,
  },
  logoutButton: {
    height: 110,
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.cardRadius,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});
