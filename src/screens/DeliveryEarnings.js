import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { COLORS, SHADOWS } from '../constants/theme';

export default function DeliveryEarnings({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const agentId = auth.currentUser?.uid;
    
    const ordersQuery = query(
      collection(db, 'orders'),
      where('deliveryAgentId', '==', agentId),
      where('status', '==', 'completed')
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

  const calculateEarnings = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - today.getDay());
    
    const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const todayEarnings = orders
      .filter(order => order.deliveredAt >= today)
      .reduce((sum, order) => sum + (order.deliveryCharge || 40), 0);

    const weekEarnings = orders
      .filter(order => order.deliveredAt >= thisWeekStart)
      .reduce((sum, order) => sum + (order.deliveryCharge || 40), 0);

    const monthEarnings = orders
      .filter(order => order.deliveredAt >= thisMonthStart)
      .reduce((sum, order) => sum + (order.deliveryCharge || 40), 0);

    const totalEarnings = orders.reduce((sum, order) => sum + (order.deliveryCharge || 40), 0);

    const todayDeliveries = orders.filter(order => order.deliveredAt >= today).length;
    const weekDeliveries = orders.filter(order => order.deliveredAt >= thisWeekStart).length;
    const monthDeliveries = orders.filter(order => order.deliveredAt >= thisMonthStart).length;

    return {
      today: { earnings: todayEarnings, deliveries: todayDeliveries },
      week: { earnings: weekEarnings, deliveries: weekDeliveries },
      month: { earnings: monthEarnings, deliveries: monthDeliveries },
      total: { earnings: totalEarnings, deliveries: orders.length },
    };
  };

  const earnings = calculateEarnings();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Earnings</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Total Earnings Card */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>💰 Total Earnings</Text>
          <Text style={styles.totalAmount}>₹{earnings.total.earnings}</Text>
          <Text style={styles.totalDeliveries}>
            From {earnings.total.deliveries} deliveries
          </Text>
        </View>

        {/* Period Cards */}
        <View style={styles.periodContainer}>
          <View style={styles.periodCard}>
            <Text style={styles.periodEmoji}>📅</Text>
            <Text style={styles.periodLabel}>Today</Text>
            <Text style={styles.periodAmount}>₹{earnings.today.earnings}</Text>
            <Text style={styles.periodDeliveries}>
              {earnings.today.deliveries} deliveries
            </Text>
          </View>

          <View style={styles.periodCard}>
            <Text style={styles.periodEmoji}>📊</Text>
            <Text style={styles.periodLabel}>This Week</Text>
            <Text style={styles.periodAmount}>₹{earnings.week.earnings}</Text>
            <Text style={styles.periodDeliveries}>
              {earnings.week.deliveries} deliveries
            </Text>
          </View>
        </View>

        <View style={styles.periodContainer}>
          <View style={styles.periodCard}>
            <Text style={styles.periodEmoji}>📈</Text>
            <Text style={styles.periodLabel}>This Month</Text>
            <Text style={styles.periodAmount}>₹{earnings.month.earnings}</Text>
            <Text style={styles.periodDeliveries}>
              {earnings.month.deliveries} deliveries
            </Text>
          </View>

          <View style={styles.periodCard}>
            <Text style={styles.periodEmoji}>💵</Text>
            <Text style={styles.periodLabel}>Per Delivery</Text>
            <Text style={styles.periodAmount}>₹40</Text>
            <Text style={styles.periodDeliveries}>Average charge</Text>
          </View>
        </View>

        {/* Earnings Breakdown */}
        <View style={styles.breakdownCard}>
          <Text style={styles.breakdownTitle}>Earnings Breakdown</Text>
          
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Base Delivery Charge</Text>
            <Text style={styles.breakdownValue}>₹40 per order</Text>
          </View>

          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Total Completed Orders</Text>
            <Text style={styles.breakdownValue}>{orders.length}</Text>
          </View>

          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Average per Day</Text>
            <Text style={styles.breakdownValue}>
              ₹{orders.length > 0 ? Math.round(earnings.total.earnings / 30) : 0}
            </Text>
          </View>
        </View>

        {/* Payment Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>💳 Payment Information</Text>
          <Text style={styles.infoText}>
            Earnings are calculated based on completed deliveries. Payment is processed weekly to your registered bank account.
          </Text>
          <TouchableOpacity style={styles.infoButton}>
            <Text style={styles.infoButtonText}>Update Bank Details</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  totalCard: {
    backgroundColor: COLORS.primary,
    marginHorizontal: 28,
    marginTop: 20,
    marginBottom: 20,
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  totalLabel: {
    fontSize: 28,
    color: COLORS.white,
    marginBottom: 12,
  },
  totalAmount: {
    fontSize: 64,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 8,
  },
  totalDeliveries: {
    fontSize: 26,
    color: COLORS.white,
  },
  periodContainer: {
    flexDirection: 'row',
    paddingHorizontal: 28,
    marginBottom: 16,
    gap: 16,
  },
  periodCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  periodEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  periodLabel: {
    fontSize: 24,
    color: COLORS.grey,
    marginBottom: 8,
  },
  periodAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 4,
  },
  periodDeliveries: {
    fontSize: 20,
    color: COLORS.grey,
  },
  breakdownCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 28,
    marginBottom: 20,
    padding: 24,
    borderRadius: 24,
    ...SHADOWS.small,
  },
  breakdownTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 20,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },
  breakdownLabel: {
    fontSize: 26,
    color: COLORS.grey,
  },
  breakdownValue: {
    fontSize: 28,
    fontWeight: '600',
    color: COLORS.black,
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    marginHorizontal: 28,
    marginBottom: 20,
    padding: 24,
    borderRadius: 24,
    ...SHADOWS.small,
  },
  infoTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 26,
    color: '#424242',
    lineHeight: 36,
    marginBottom: 16,
  },
  infoButton: {
    backgroundColor: '#1976D2',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  infoButtonText: {
    fontSize: 26,
    fontWeight: '600',
    color: COLORS.white,
  },
});
