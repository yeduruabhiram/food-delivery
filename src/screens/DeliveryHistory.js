import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { COLORS, SHADOWS } from '../constants/theme';

export default function DeliveryHistory({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const agentId = auth.currentUser?.uid;
    
    const ordersQuery = query(
      collection(db, 'orders'),
      where('deliveryAgentId', '==', agentId),
      where('status', '==', 'completed'),
      orderBy('deliveredAt', 'desc')
    );

    const unsubscribe = onSnapshot(ordersQuery, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        deliveredAt: doc.data().deliveredAt?.toDate?.() || new Date(),
      }));
      setOrders(ordersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery History</Text>
        <View style={{ width: 50 }} />
      </View>

      {/* Stats Summary */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{orders.length}</Text>
          <Text style={styles.statLabel}>Total Deliveries</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            ₹{orders.reduce((sum, order) => sum + (order.deliveryCharge || 40), 0)}
          </Text>
          <Text style={styles.statLabel}>Total Earned</Text>
        </View>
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
            <Text style={styles.emptyText}>Loading history...</Text>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={styles.emptyText}>No delivery history yet</Text>
          </View>
        ) : (
          orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <View>
                  <Text style={styles.orderId}>#{order.id.slice(0, 8)}</Text>
                  <Text style={styles.orderDate}>
                    {formatDate(order.deliveredAt)} • {formatTime(order.deliveredAt)}
                  </Text>
                </View>
                <View style={styles.completedBadge}>
                  <Text style={styles.completedText}>✓ Delivered</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>👤</Text>
                <Text style={styles.infoText}>{order.customerName || 'Customer'}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>📍</Text>
                <Text style={styles.infoText} numberOfLines={2}>
                  {order.deliveryAddress}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>🏪</Text>
                <Text style={styles.infoText}>{order.supplierName || 'Restaurant'}</Text>
              </View>

              <View style={styles.amountRow}>
                <View style={styles.amountItem}>
                  <Text style={styles.amountLabel}>Order Total</Text>
                  <Text style={styles.amountValue}>₹{order.total}</Text>
                </View>
                <View style={styles.amountItem}>
                  <Text style={styles.amountLabel}>Your Earning</Text>
                  <Text style={[styles.amountValue, styles.earningValue]}>
                    ₹{order.deliveryCharge || 40}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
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
  backButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 32,
    color: COLORS.black,
  },
  headerTitle: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 28,
    paddingVertical: 20,
    gap: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.primary,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  statValue: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 24,
    color: COLORS.white,
  },
  scrollView: {
    flex: 1,
    backgroundColor: COLORS.white,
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
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  orderId: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 24,
    color: COLORS.grey,
  },
  completedBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  completedText: {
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
  amountRow: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
    gap: 16,
  },
  amountItem: {
    flex: 1,
  },
  amountLabel: {
    fontSize: 22,
    color: COLORS.grey,
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 30,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  earningValue: {
    color: '#4CAF50',
  },
});
