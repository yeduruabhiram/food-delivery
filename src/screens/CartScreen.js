import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useStore } from '../store/useStore';
import CustomButton from '../components/CustomButton';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function CartScreen({ navigation }) {
  const cart = useStore(state => state.cart);
  const updateQuantity = useStore(state => state.updateQuantity);
  const removeFromCart = useStore(state => state.removeFromCart);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const delivery = 40;
  const total = subtotal + delivery;

  const handleCheckout = () => {
    navigation.navigate('OrderTracking');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Cart</Text>
      
      <ScrollView style={styles.itemsContainer}>
        {cart.length === 0 ? (
          <View style={styles.emptyCart}>
            <Text style={styles.emptyEmoji}>🛒</Text>
            <Text style={styles.emptyText}>Your cart is empty</Text>
          </View>
        ) : (
          cart.map(item => (
            <View key={item.id} style={styles.cartItem}>
              <Text style={styles.itemEmoji}>{item.emoji || '🍕'}</Text>
              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item.name}</Text>
                <View style={styles.quantityContainer}>
                  <TouchableOpacity 
                    style={styles.quantityButton}
                    onPress={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                  >
                    <Text style={styles.quantityText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.quantity}>{item.quantity}</Text>
                  <TouchableOpacity 
                    style={styles.quantityButton}
                    onPress={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    <Text style={styles.quantityText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.priceContainer}>
                <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                  <Text style={styles.removeText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {cart.length > 0 && (
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>₹{subtotal}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery</Text>
            <Text style={styles.summaryValue}>₹{delivery}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{total}</Text>
          </View>
          <CustomButton title="Checkout" onPress={handleCheckout} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingTop: 60,
  },
  title: {
    fontSize: SIZES.title,
    fontWeight: 'bold',
    color: COLORS.black,
    paddingHorizontal: SIZES.padding,
    marginBottom: 20,
  },
  itemsContainer: {
    flex: 1,
  },
  emptyCart: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyEmoji: {
    fontSize: 120,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 38,
    color: COLORS.grey,
  },
  cartItem: {
    flexDirection: 'row',
    height: 200,
    marginHorizontal: SIZES.padding,
    marginBottom: 15,
    padding: 15,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.cardRadius,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  itemEmoji: {
    fontSize: 80,
    marginRight: 15,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 10,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 50,
    height: 50,
    backgroundColor: COLORS.lightGrey,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  quantity: {
    fontSize: 32,
    marginHorizontal: 15,
    fontWeight: 'bold',
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  itemPrice: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 10,
  },
  removeText: {
    fontSize: 32,
  },
  summaryCard: {
    padding: SIZES.padding,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: SIZES.cardRadius,
    borderTopRightRadius: SIZES.cardRadius,
    ...SHADOWS.medium,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  summaryLabel: {
    fontSize: 34,
    color: COLORS.grey,
  },
  summaryValue: {
    fontSize: 34,
    color: COLORS.black,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
    paddingTop: 15,
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  totalValue: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
