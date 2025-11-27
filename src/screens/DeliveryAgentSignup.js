import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { COLORS, SIZES } from '../constants/theme';

export default function DeliveryAgentSignup({ navigation }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    vehicleType: '',
    vehicleNumber: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      await setDoc(doc(db, 'deliveryAgents', userCredential.user.uid), {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        vehicleType: formData.vehicleType,
        vehicleNumber: formData.vehicleNumber,
        status: 'offline',
        isOnline: false,
        totalDeliveries: 0,
        rating: 5.0,
        createdAt: new Date(),
      });

      alert('Account created successfully!');
      setLoading(false);
      navigation.replace('DeliveryActiveOrders');
    } catch (error) {
      console.error('Signup error:', error);
      alert(error.message);
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.icon}>🚴</Text>
        <Text style={styles.title}>Join as Delivery Partner</Text>
        <Text style={styles.subtitle}>Start earning today!</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Full Name *"
          value={formData.name}
          onChangeText={(value) => setFormData({ ...formData, name: value })}
          placeholderTextColor={COLORS.grey}
        />

        <TextInput
          style={styles.input}
          placeholder="Email *"
          value={formData.email}
          onChangeText={(value) => setFormData({ ...formData, email: value })}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor={COLORS.grey}
        />

        <TextInput
          style={styles.input}
          placeholder="Phone Number *"
          value={formData.phone}
          onChangeText={(value) => setFormData({ ...formData, phone: value })}
          keyboardType="phone-pad"
          placeholderTextColor={COLORS.grey}
        />

        <TextInput
          style={styles.input}
          placeholder="Vehicle Type (Bike/Scooter)"
          value={formData.vehicleType}
          onChangeText={(value) => setFormData({ ...formData, vehicleType: value })}
          placeholderTextColor={COLORS.grey}
        />

        <TextInput
          style={styles.input}
          placeholder="Vehicle Number"
          value={formData.vehicleNumber}
          onChangeText={(value) => setFormData({ ...formData, vehicleNumber: value })}
          autoCapitalize="characters"
          placeholderTextColor={COLORS.grey}
        />

        <TextInput
          style={styles.input}
          placeholder="Password *"
          value={formData.password}
          onChangeText={(value) => setFormData({ ...formData, password: value })}
          secureTextEntry
          placeholderTextColor={COLORS.grey}
        />

        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleSignup}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('DeliveryAgentLogin')}>
          <Text style={styles.linkText}>
            Already have an account? <Text style={styles.linkBold}>Login</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.white,
    padding: SIZES.padding,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  icon: {
    fontSize: 120,
    marginBottom: 20,
  },
  title: {
    fontSize: 44,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 32,
    color: COLORS.grey,
  },
  form: {
    width: '100%',
  },
  input: {
    height: SIZES.inputHeight,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    borderRadius: SIZES.inputRadius,
    paddingHorizontal: 20,
    fontSize: SIZES.text,
    marginBottom: SIZES.spacing,
    backgroundColor: COLORS.white,
  },
  button: {
    height: SIZES.buttonHeight,
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.buttonRadius,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: SIZES.subtitle,
    fontWeight: 'bold',
  },
  linkText: {
    fontSize: 30,
    color: COLORS.grey,
    textAlign: 'center',
    marginTop: 30,
  },
  linkBold: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
});
