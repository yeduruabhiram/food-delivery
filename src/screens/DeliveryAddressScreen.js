import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function DeliveryAddressScreen({ route, navigation }) {
  const { item, quantity, totalAmount } = route.params;
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    landmark: '',
    city: '',
    pincode: '',
  });
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const userId = auth.currentUser?.uid;
      if (userId) {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setFormData({
            fullName: userData.name || '',
            phone: userData.phone || '',
            address: userData.address || '',
            landmark: userData.landmark || '',
            city: userData.city || '',
            pincode: userData.pincode || '',
          });
          setSavedAddresses(userData.savedAddresses || []);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSaveAddress = async () => {
    try {
      const userId = auth.currentUser?.uid;
      if (userId) {
        const newAddress = {
          ...formData,
          id: Date.now().toString(),
        };
        const updatedAddresses = [...savedAddresses, newAddress];
        
        await updateDoc(doc(db, 'users', userId), {
          ...formData,
          savedAddresses: updatedAddresses,
        });
        
        setSavedAddresses(updatedAddresses);
        alert('Address saved to profile!');
      }
    } catch (error) {
      console.error('Error saving address:', error);
      alert('Error saving address');
    }
  };

  const handleProceedToPayment = () => {
    if (!formData.fullName || !formData.phone || !formData.address) {
      alert('Please fill in all required fields');
      return;
    }

    navigation.navigate('PaymentOptions', {
      item,
      quantity,
      totalAmount,
      deliveryAddress: formData,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery Address</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Saved Addresses */}
        {savedAddresses.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Saved Addresses</Text>
            {savedAddresses.map((addr) => (
              <TouchableOpacity
                key={addr.id}
                style={[
                  styles.savedAddressCard,
                  selectedAddress?.id === addr.id && styles.selectedAddress,
                ]}
                onPress={() => {
                  setSelectedAddress(addr);
                  setFormData(addr);
                }}
              >
                <Text style={styles.savedAddressName}>{addr.fullName}</Text>
                <Text style={styles.savedAddressText}>{addr.address}</Text>
                <Text style={styles.savedAddressText}>{addr.city}, {addr.pincode}</Text>
                <Text style={styles.savedAddressText}>📞 {addr.phone}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Address Form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Enter Delivery Address</Text>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.fullName}
              onChangeText={(value) => handleChange('fullName', value)}
              placeholder="Enter your name"
              placeholderTextColor={COLORS.grey}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Phone Number *</Text>
            <TextInput
              style={styles.input}
              value={formData.phone}
              onChangeText={(value) => handleChange('phone', value)}
              placeholder="+91 98765 43210"
              placeholderTextColor={COLORS.grey}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Complete Address *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.address}
              onChangeText={(value) => handleChange('address', value)}
              placeholder="House no, Building name, Street"
              placeholderTextColor={COLORS.grey}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Landmark</Text>
            <TextInput
              style={styles.input}
              value={formData.landmark}
              onChangeText={(value) => handleChange('landmark', value)}
              placeholder="Near..."
              placeholderTextColor={COLORS.grey}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>City *</Text>
              <TextInput
                style={styles.input}
                value={formData.city}
                onChangeText={(value) => handleChange('city', value)}
                placeholder="City"
                placeholderTextColor={COLORS.grey}
              />
            </View>

            <View style={[styles.formGroup, { flex: 1, marginLeft: 16 }]}>
              <Text style={styles.label}>Pincode *</Text>
              <TextInput
                style={styles.input}
                value={formData.pincode}
                onChangeText={(value) => handleChange('pincode', value)}
                placeholder="400001"
                placeholderTextColor={COLORS.grey}
                keyboardType="numeric"
              />
            </View>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSaveAddress}>
            <Text style={styles.saveButtonText}>💾 Save Address to Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{item.name} x {quantity}</Text>
              <Text style={styles.summaryValue}>₹{item.price * quantity}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>₹40</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{totalAmount + 40}</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.proceedButton} onPress={handleProceedToPayment}>
          <Text style={styles.proceedButtonText}>Proceed to Payment</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.padding,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },
  backButton: {
    fontSize: 36,
    color: COLORS.black,
  },
  headerTitle: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: SIZES.padding,
  },
  sectionTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 20,
  },
  savedAddressCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: COLORS.lightGrey,
  },
  selectedAddress: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFF5E6',
  },
  savedAddressName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 8,
  },
  savedAddressText: {
    fontSize: 28,
    color: COLORS.grey,
    marginBottom: 4,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 28,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 10,
  },
  input: {
    height: 100,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    borderRadius: 20,
    paddingHorizontal: 20,
    fontSize: 30,
    color: COLORS.black,
  },
  textArea: {
    height: 140,
    paddingTop: 20,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  saveButton: {
    backgroundColor: COLORS.lightGrey,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    fontSize: 30,
    fontWeight: '600',
    color: COLORS.black,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 30,
    color: COLORS.grey,
  },
  summaryValue: {
    fontSize: 30,
    color: COLORS.black,
    fontWeight: '600',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
    paddingTop: 16,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 34,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  totalValue: {
    fontSize: 34,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  bottomBar: {
    padding: SIZES.padding,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
    backgroundColor: COLORS.white,
  },
  proceedButton: {
    backgroundColor: COLORS.primary,
    height: SIZES.buttonHeight,
    borderRadius: SIZES.buttonRadius,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  proceedButtonText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});
