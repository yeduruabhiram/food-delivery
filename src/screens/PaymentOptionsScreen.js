import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { collection, addDoc } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { useStore } from '../store/useStore';

export default function PaymentOptionsScreen({ route, navigation }) {
  const { item, quantity, totalAmount, deliveryAddress } = route.params;
  const [selectedPayment, setSelectedPayment] = useState('cod');
  const [loading, setLoading] = useState(false);
  const clearCart = useStore(state => state.clearCart);

  const paymentMethods = [
    {
      id: 'cod',
      name: 'Cash on Delivery',
      icon: '💵',
      description: 'Pay when you receive',
    },
    {
      id: 'upi',
      name: 'UPI Payment',
      icon: '📱',
      description: 'Google Pay, PhonePe, Paytm',
      disabled: true,
    },
    {
      id: 'card',
      name: 'Credit/Debit Card',
      icon: '💳',
      description: 'Visa, Mastercard, Rupay',
      disabled: true,
    },
    {
      id: 'wallet',
      name: 'Digital Wallet',
      icon: '👛',
      description: 'Paytm, Amazon Pay',
      disabled: true,
    },
  ];

  const handlePlaceOrder = async () => {
    if (!selectedPayment) {
      alert('Please select a payment method');
      return;
    }

    setLoading(true);

    try {
      const userId = auth.currentUser?.uid;
      
      const orderData = {
        userId: userId,
        items: [{
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: quantity,
          imageUrl: item.imageUrl,
          emoji: item.emoji,
        }],
        supplierId: item.supplierId,
        supplierName: item.supplierName,
        subtotal: totalAmount,
        deliveryFee: 40,
        total: totalAmount + 40,
        deliveryAddress: `${deliveryAddress.address}, ${deliveryAddress.landmark ? deliveryAddress.landmark + ', ' : ''}${deliveryAddress.city}, ${deliveryAddress.pincode}`,
        customerName: deliveryAddress.fullName,
        customerPhone: deliveryAddress.phone,
        paymentMethod: selectedPayment,
        paymentStatus: selectedPayment === 'cod' ? 'pending' : 'paid',
        status: 'pending',
        createdAt: new Date(),
      };

      await addDoc(collection(db, 'orders'), orderData);

      // Clear cart
      clearCart();

      setLoading(false);

      // Navigate to success screen
      navigation.navigate('OrderSuccess');
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Error placing order: ' + error.message);
      setLoading(false);
    }
  };

  const deliveryFee = 40;
  const finalTotal = totalAmount + deliveryFee;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Options</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Payment Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Payment Method</Text>
          
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.paymentCard,
                selectedPayment === method.id && styles.selectedPayment,
                method.disabled && styles.disabledPayment,
              ]}
              onPress={() => !method.disabled && setSelectedPayment(method.id)}
              disabled={method.disabled}
            >
              <View style={styles.paymentLeft}>
                <Text style={styles.paymentIcon}>{method.icon}</Text>
                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentName}>{method.name}</Text>
                  <Text style={styles.paymentDescription}>{method.description}</Text>
                  {method.disabled && (
                    <Text style={styles.comingSoon}>Coming Soon</Text>
                  )}
                </View>
              </View>
              {selectedPayment === method.id && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.itemRow}>
              <Text style={styles.itemEmoji}>{item.emoji || '🍕'}</Text>
              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQuantity}>Quantity: {quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>₹{item.price * quantity}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹{totalAmount}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>₹{deliveryFee}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{finalTotal}</Text>
            </View>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressName}>{deliveryAddress.fullName}</Text>
            <Text style={styles.addressText}>{deliveryAddress.address}</Text>
            {deliveryAddress.landmark && (
              <Text style={styles.addressText}>Near {deliveryAddress.landmark}</Text>
            )}
            <Text style={styles.addressText}>{deliveryAddress.city}, {deliveryAddress.pincode}</Text>
            <Text style={styles.addressText}>📞 {deliveryAddress.phone}</Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomBar}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalBottomLabel}>Total</Text>
          <Text style={styles.totalBottomValue}>₹{finalTotal}</Text>
        </View>
        <TouchableOpacity 
          style={[styles.placeOrderButton, loading && styles.disabledButton]} 
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          <Text style={styles.placeOrderText}>
            {loading ? 'Placing Order...' : 'Place Order'}
          </Text>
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
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: COLORS.lightGrey,
  },
  selectedPayment: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFF5E6',
  },
  disabledPayment: {
    opacity: 0.5,
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentIcon: {
    fontSize: 50,
    marginRight: 20,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 4,
  },
  paymentDescription: {
    fontSize: 26,
    color: COLORS.grey,
  },
  comingSoon: {
    fontSize: 24,
    color: COLORS.primary,
    marginTop: 4,
    fontStyle: 'italic',
  },
  checkmark: {
    fontSize: 40,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  itemEmoji: {
    fontSize: 60,
    marginRight: 16,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 26,
    color: COLORS.grey,
  },
  itemPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.lightGrey,
    marginVertical: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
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
  addressCard: {
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
  },
  addressName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 8,
  },
  addressText: {
    fontSize: 28,
    color: COLORS.grey,
    marginBottom: 4,
  },
  bottomBar: {
    padding: SIZES.padding,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
    backgroundColor: COLORS.white,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  totalBottomLabel: {
    fontSize: 32,
    fontWeight: '600',
    color: COLORS.grey,
  },
  totalBottomValue: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  placeOrderButton: {
    backgroundColor: COLORS.primary,
    height: SIZES.buttonHeight,
    borderRadius: SIZES.buttonRadius,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  disabledButton: {
    opacity: 0.6,
  },
  placeOrderText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});
