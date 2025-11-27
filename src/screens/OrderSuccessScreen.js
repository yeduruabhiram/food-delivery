import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import CustomButton from '../components/CustomButton';
import { COLORS, SIZES } from '../constants/theme';

export default function OrderSuccessScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.successIcon}>
        <Text style={styles.checkmark}>✅</Text>
      </View>
      
      <Text style={styles.title}>Order Completed!</Text>
      <Text style={styles.subtitle}>Your food has been delivered</Text>
      
      <View style={styles.confetti}>
        <Text style={styles.confettiItem}>🎉</Text>
        <Text style={styles.confettiItem}>🎊</Text>
        <Text style={styles.confettiItem}>✨</Text>
      </View>
      
      <CustomButton 
        title="Continue" 
        onPress={() => navigation.navigate('Home')} 
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.padding,
  },
  successIcon: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  checkmark: {
    fontSize: 120,
  },
  title: {
    fontSize: 72,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 15,
  },
  subtitle: {
    fontSize: 38,
    color: COLORS.grey,
    marginBottom: 60,
  },
  confetti: {
    flexDirection: 'row',
    gap: 30,
    marginBottom: 60,
  },
  confettiItem: {
    fontSize: 60,
  },
  button: {
    width: '100%',
  },
});
