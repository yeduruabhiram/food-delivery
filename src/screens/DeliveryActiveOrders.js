import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Linking, Platform, Alert } from 'react-native';
import { collection, query, where, updateDoc, doc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { COLORS, SHADOWS } from '../constants/theme';

export default function DeliveryActiveOrders({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [activeTab, setActiveTab] = useState('new');

  useEffect(() => {
    const unsubscribe = subscribeToOrders();
    return () => unsubscribe && unsubscribe();
  }, [activeTab]);

  const subscribeToOrders = () => {
    try {
      const agentId = auth.currentUser?.uid;
      let ordersQuery;

      if (activeTab === 'new') {
        // Show orders that are ready for pickup (supplier accepted)
        ordersQuery = query(
          collection(db, 'orders'),
          where('status', '==', 'ready')
        );
      } else if (activeTab === 'accepted') {
        // Show orders accepted by this agent
        ordersQuery = query(
          collection(db, 'orders'),
          where('deliveryAgentId', '==', agentId),
          where('status', 'in', ['preparing', 'ready', 'picked_up'])
        );
      } else if (activeTab === 'completed') {
        ordersQuery = query(
          collection(db, 'orders'),
          where('deliveryAgentId', '==', agentId),
          where('status', '==', 'completed')
        );
      }

      const unsubscribe = onSnapshot(ordersQuery, (snapshot) => {
        const ordersData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        })).filter(order => {
          // Filter out orders that already have a delivery agent (for new tab)
          if (activeTab === 'new') {
            return !order.deliveryAgentId;
          }
          return true;
        });
        console.log(`${activeTab} orders:`, ordersData.length);
        setOrders(ordersData);
        setLoading(false);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error subscribing to orders:', error);
      alert('Error loading orders. Check console.');
      setLoading(false);
    }
  };

  const generateDeliveryCode = () => {
    // Generate a 4-digit delivery verification code
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const handleAcceptOrder = async (orderId, pickupCode) => {
    try {
      // Prompt for pickup code
      const enteredCode = prompt('Enter the pickup code from the restaurant:');
      
      if (!enteredCode) {
        alert('Pickup code is required to accept the order');
        return;
      }
      
      // Verify pickup code
      if (enteredCode.toUpperCase() !== pickupCode.toUpperCase()) {
        alert('Invalid pickup code! Please check with the restaurant.');
        return;
      }
      
      const agentId = auth.currentUser?.uid;
      const deliveryCode = generateDeliveryCode();
      
      // Update order with delivery agent info and generate delivery code
      await updateDoc(doc(db, 'orders', orderId), {
        deliveryAgentId: agentId,
        status: 'picked_up',
        pickedUpAt: new Date(),
        codeVerified: true,
        deliveryCode: deliveryCode, // Code for customer to verify delivery
      });

      // Update delivery agent's current order
      await updateDoc(doc(db, 'deliveryAgents', agentId), {
        currentOrderId: orderId,
      });

      alert('Order accepted! Pickup code verified.');
    } catch (error) {
      console.error('Error accepting order:', error);
      alert('Error accepting order');
    }
  };

  const handleMarkDelivered = async (orderId, deliveryCode) => {
    try {
      // Prompt for delivery code from customer
      const enteredCode = prompt('Enter the delivery code from the customer:');
      
      if (!enteredCode) {
        alert('Delivery code is required to complete the delivery');
        return;
      }
      
      // Verify delivery code
      if (enteredCode !== deliveryCode) {
        alert('Invalid delivery code! Please ask the customer for the correct code.');
        return;
      }
      
      const agentId = auth.currentUser?.uid;
      
      // Update order status to completed
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'completed',
        deliveredAt: new Date(),
        deliveryCodeVerified: true,
      });

      // Clear delivery agent's current order
      await updateDoc(doc(db, 'deliveryAgents', agentId), {
        currentOrderId: null,
      });

      alert('✅ Order delivered successfully! Delivery code verified.');
    } catch (error) {
      console.error('Error marking order as delivered:', error);
      alert('Error completing delivery');
    }
  };

  const handleDeclineOrder = async (orderId) => {
    // Just remove from this agent's view (order stays available for others)
    setOrders(orders.filter(o => o.id !== orderId));
  };

  const calculateDistance = () => {
    return (Math.random() * 5 + 0.5).toFixed(1);
  };

  const openCustomerLocation = (order) => {
    if (!order.customerLocation) {
      Alert.alert('Location Not Available', 'Customer location is not available for this order.');
      return;
    }

    const { latitude, longitude } = order.customerLocation;
    const label = order.customerName || 'Customer Location';
    
    const scheme = Platform.select({
      ios: 'maps:0,0?q=',
      android: 'geo:0,0?q='
    });
    const latLng = `${latitude},${longitude}`;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });

    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Could not open maps application');
    });
  };

  const tabs = [
    { id: 'new', label: 'New Orders', count: activeTab === 'new' ? orders.length : 0 },
    { id: 'accepted', label: 'Accepted', count: 0 },
    { id: 'completed', label: 'Completed', count: 0 },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.logo}>🚴</Text>
          <Text style={styles.headerTitle}>Active Orders</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton}>
            <Text style={styles.icon}>💰</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('DeliveryProfile')}>
            <Text style={styles.icon}>👤</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Online/Offline Toggle */}
      <View style={styles.statusBar}>
        <View style={styles.statusLeft}>
          <Text style={styles.statusLabel}>Status:</Text>
          <Text style={[styles.statusText, isOnline && styles.statusOnline]}>
            {isOnline ? '🟢 Online' : '🔴 Offline'}
          </Text>
        </View>
        <Switch
          value={isOnline}
          onValueChange={setIsOnline}
          trackColor={{ false: '#ccc', true: COLORS.primary }}
          thumbColor={COLORS.white}
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.activeTab]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>
              {tab.label}
            </Text>
            {tab.count > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{tab.count}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Orders List */}
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>⏳</Text>
            <Text style={styles.emptyText}>Loading orders...</Text>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={styles.emptyText}>
              {activeTab === 'new' ? 'No new orders available' : 'No orders yet'}
            </Text>
          </View>
        ) : (
          orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              {/* Order Header */}
              <View style={styles.orderHeader}>
                <Text style={styles.orderId}>#{order.id.slice(0, 8)}</Text>
                <View style={styles.paymentBadge}>
                  <Text style={styles.paymentText}>
                    {order.paymentMethod === 'cod' ? '💵 COD' : '✅ Paid'}
                  </Text>
                </View>
              </View>

              {/* Customer Info */}
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>👤</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoText}>{order.customerName || 'Customer'}</Text>
                  {order.customerPhone && (
                    <Text style={styles.phoneText}>📱 {order.customerPhone}</Text>
                  )}
                </View>
                <TouchableOpacity style={styles.callButton}>
                  <Text style={styles.callIcon}>📞</Text>
                </TouchableOpacity>
              </View>

              {/* Delivery Address */}
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>📍</Text>
                <Text style={styles.infoText} numberOfLines={3}>
                  {order.deliveryAddress}
                </Text>
              </View>

              {/* Restaurant */}
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>🏪</Text>
                <Text style={styles.infoText}>{order.supplierName || 'Restaurant'}</Text>
              </View>

              {/* Items Summary */}
              <View style={styles.itemsSummary}>
                <Text style={styles.itemsText}>
                  {order.items?.length || 0} items • ₹{order.total}
                </Text>
              </View>

              {/* Pickup Code */}
              {activeTab === 'new' && order.pickupCode && (
                <View style={styles.pickupCodeContainer}>
                  <Text style={styles.pickupCodeLabel}>Pickup Code:</Text>
                  <Text style={styles.pickupCode}>{order.pickupCode}</Text>
                </View>
              )}

              {/* Distance & Time */}
              <View style={styles.metaRow}>
                <View style={styles.metaBadge}>
                  <Text style={styles.metaText}>📏 {calculateDistance()} km</Text>
                </View>
                <View style={styles.metaBadge}>
                  <Text style={styles.metaText}>⏱️ 25-30 mins</Text>
                </View>
              </View>

              {/* Action Buttons */}
              {activeTab === 'new' && (
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.declineButton]}
                    onPress={() => handleDeclineOrder(order.id)}
                  >
                    <Text style={styles.declineText}>Decline</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.acceptButton]}
                    onPress={() => handleAcceptOrder(order.id, order.pickupCode)}
                  >
                    <Text style={styles.acceptText}>Accept Order</Text>
                  </TouchableOpacity>
                </View>
              )}

              {activeTab === 'accepted' && order.status === 'picked_up' && (
                <>
                  {/* Customer Location Button */}
                  {order.customerLocation && (
                    <TouchableOpacity 
                      style={styles.mapButton}
                      onPress={() => openCustomerLocation(order)}
                    >
                      <Text style={styles.mapIcon}>🗺️</Text>
                      <Text style={styles.mapButtonText}>View Customer Location</Text>
                      <Text style={styles.mapArrow}>→</Text>
                    </TouchableOpacity>
                  )}
                  
                  <TouchableOpacity 
                    style={styles.deliveredButton}
                    onPress={() => handleMarkDelivered(order.id, order.deliveryCode)}
                  >
                    <Text style={styles.deliveredText}>✓ Mark as Delivered</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>📦</Text>
          <Text style={[styles.navLabel, styles.navLabelActive]}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('DeliveryHistory')}>
          <Text style={styles.navIcon}>📊</Text>
          <Text style={styles.navLabel}>History</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('DeliveryEarnings')}>
          <Text style={styles.navIcon}>💰</Text>
          <Text style={styles.navLabel}>Earnings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('DeliverySupport')}>
          <Text style={styles.navIcon}>❓</Text>
          <Text style={styles.navLabel}>Support</Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    fontSize: 40,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 28,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 16,
    backgroundColor: '#F9F9F9',
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 30,
    color: COLORS.grey,
    marginRight: 12,
  },
  statusText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.grey,
  },
  statusOnline: {
    color: '#4CAF50',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 28,
    paddingVertical: 16,
    gap: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: COLORS.lightGrey,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 26,
    fontWeight: '600',
    color: COLORS.grey,
  },
  activeTabText: {
    color: COLORS.white,
  },
  badge: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyEmoji: {
    fontSize: 100,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 32,
    color: COLORS.grey,
  },
  orderCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 28,
    marginBottom: 20,
    padding: 24,
    borderRadius: 24,
    ...SHADOWS.medium,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  orderId: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  paymentBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  paymentText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#2E7D32',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoIcon: {
    fontSize: 28,
    marginRight: 12,
    width: 32,
  },
  infoText: {
    flex: 1,
    fontSize: 28,
    color: COLORS.black,
  },
  phoneText: {
    fontSize: 24,
    color: COLORS.grey,
    marginTop: 4,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  callIcon: {
    fontSize: 24,
  },
  itemsSummary: {
    backgroundColor: '#F9F9F9',
    padding: 12,
    borderRadius: 12,
    marginVertical: 12,
  },
  itemsText: {
    fontSize: 26,
    color: COLORS.black,
    fontWeight: '600',
  },
  pickupCodeContainer: {
    backgroundColor: '#FFF3E0',
    padding: 16,
    borderRadius: 12,
    marginVertical: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FF9800',
    borderStyle: 'dashed',
  },
  pickupCodeLabel: {
    fontSize: 22,
    color: '#E65100',
    fontWeight: '600',
    marginBottom: 8,
  },
  pickupCode: {
    fontSize: 32,
    color: '#E65100',
    fontWeight: '700',
    fontFamily: 'monospace',
    letterSpacing: 4,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metaBadge: {
    backgroundColor: COLORS.lightGrey,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  metaText: {
    fontSize: 24,
    color: COLORS.black,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    height: 100,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  declineButton: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.lightGrey,
  },
  declineText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: COLORS.grey,
  },
  acceptButton: {
    backgroundColor: COLORS.primary,
  },
  acceptText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  startDeliveryButton: {
    backgroundColor: '#4CAF50',
    height: 100,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  startDeliveryText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  mapButton: {
    backgroundColor: '#2196F3',
    height: 90,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    gap: 12,
    ...SHADOWS.small,
  },
  mapIcon: {
    fontSize: 32,
  },
  mapButtonText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  mapArrow: {
    fontSize: 28,
    color: COLORS.white,
  },
  deliveredButton: {
    backgroundColor: '#4CAF50',
    height: 100,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  deliveredText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
    paddingVertical: 12,
    paddingHorizontal: 20,
    ...SHADOWS.medium,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  navIcon: {
    fontSize: 36,
    marginBottom: 4,
  },
  navLabel: {
    fontSize: 22,
    color: COLORS.grey,
  },
  navLabelActive: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
});
