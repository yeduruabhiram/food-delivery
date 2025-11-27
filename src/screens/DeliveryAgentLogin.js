import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { COLORS, SIZES } from '../constants/theme';

export default function DeliveryAgentLogin({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Check if user is a delivery agent
      const agentDoc = await getDoc(doc(db, 'deliveryAgents', userCredential.user.uid));
      
      if (!agentDoc.exists()) {
        await auth.signOut();
        alert('Not a delivery agent account. Please sign up as a delivery agent.');
        setLoading(false);
        return;
      }

      // Update last login time and set online status
      await updateDoc(doc(db, 'deliveryAgents', userCredential.user.uid), {
        lastLoginAt: new Date(),
        isOnline: true,
      });

      // Login successful - navigate to active orders
      setLoading(false);
      navigation.replace('DeliveryActiveOrders');
    } catch (error) {
      console.error('Login error:', error);
      alert(error.message);
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.icon}>🚴</Text>
        <Text style={styles.title}>Delivery Partner</Text>
        <Text style={styles.subtitle}>Login to start delivering</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor={COLORS.grey}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholderTextColor={COLORS.grey}
        />

        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Logging in...' : 'Login'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('DeliveryAgentSignup')}>
          <Text style={styles.linkText}>
            Don't have an account? <Text style={styles.linkBold}>Sign Up</Text>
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
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 12,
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
