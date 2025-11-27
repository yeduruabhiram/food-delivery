import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';

export default function DeliverySupport({ navigation }) {
  const handleCall = () => {
    Linking.openURL('tel:+911234567890');
  };

  const handleEmail = () => {
    Linking.openURL('mailto:support@mentneo.com');
  };

  const handleWhatsApp = () => {
    Linking.openURL('https://wa.me/911234567890');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Support</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Contact Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          
          <TouchableOpacity style={styles.contactCard} onPress={handleCall}>
            <View style={styles.contactIcon}>
              <Text style={styles.contactEmoji}>📞</Text>
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Call Support</Text>
              <Text style={styles.contactValue}>+91 123 456 7890</Text>
            </View>
            <Text style={styles.contactArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactCard} onPress={handleWhatsApp}>
            <View style={styles.contactIcon}>
              <Text style={styles.contactEmoji}>💬</Text>
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>WhatsApp</Text>
              <Text style={styles.contactValue}>Chat with us</Text>
            </View>
            <Text style={styles.contactArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactCard} onPress={handleEmail}>
            <View style={styles.contactIcon}>
              <Text style={styles.contactEmoji}>✉️</Text>
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Email</Text>
              <Text style={styles.contactValue}>support@mentneo.com</Text>
            </View>
            <Text style={styles.contactArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>

          <View style={styles.faqCard}>
            <Text style={styles.faqQuestion}>How do I accept an order?</Text>
            <Text style={styles.faqAnswer}>
              Go to the "New Orders" tab, select an order, and click "Accept Order". You'll need to enter the pickup code from the restaurant.
            </Text>
          </View>

          <View style={styles.faqCard}>
            <Text style={styles.faqQuestion}>How do I mark an order as delivered?</Text>
            <Text style={styles.faqAnswer}>
              After delivering the order, go to the "Accepted" tab and click "Mark as Delivered". Enter the delivery code provided by the customer.
            </Text>
          </View>

          <View style={styles.faqCard}>
            <Text style={styles.faqQuestion}>When will I receive my payment?</Text>
            <Text style={styles.faqAnswer}>
              Payments are processed weekly and transferred to your registered bank account every Monday.
            </Text>
          </View>

          <View style={styles.faqCard}>
            <Text style={styles.faqQuestion}>What if I face an issue during delivery?</Text>
            <Text style={styles.faqAnswer}>
              Contact our support team immediately via phone or WhatsApp. We're available 24/7 to help you.
            </Text>
          </View>

          <View style={styles.faqCard}>
            <Text style={styles.faqQuestion}>How is the delivery charge calculated?</Text>
            <Text style={styles.faqAnswer}>
              You earn ₹40 per delivery as the base charge. Additional incentives may be added during peak hours.
            </Text>
          </View>
        </View>

        {/* Emergency Contact */}
        <View style={styles.emergencyCard}>
          <Text style={styles.emergencyIcon}>🚨</Text>
          <Text style={styles.emergencyTitle}>Emergency Support</Text>
          <Text style={styles.emergencyText}>
            For urgent issues during delivery, call our 24/7 helpline
          </Text>
          <TouchableOpacity style={styles.emergencyButton} onPress={handleCall}>
            <Text style={styles.emergencyButtonText}>Call Now</Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>App Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Last Updated</Text>
            <Text style={styles.infoValue}>Nov 2024</Text>
          </View>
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
  section: {
    marginTop: 20,
    paddingHorizontal: 28,
  },
  sectionTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 16,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 20,
    marginBottom: 12,
    ...SHADOWS.small,
  },
  contactIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  contactEmoji: {
    fontSize: 32,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 26,
    color: COLORS.grey,
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 28,
    fontWeight: '600',
    color: COLORS.black,
  },
  contactArrow: {
    fontSize: 32,
    color: COLORS.grey,
  },
  faqCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 20,
    marginBottom: 12,
    ...SHADOWS.small,
  },
  faqQuestion: {
    fontSize: 28,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 26,
    color: COLORS.grey,
    lineHeight: 36,
  },
  emergencyCard: {
    backgroundColor: '#FFEBEE',
    marginHorizontal: 28,
    marginTop: 20,
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#EF5350',
    ...SHADOWS.small,
  },
  emergencyIcon: {
    fontSize: 60,
    marginBottom: 12,
  },
  emergencyTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#C62828',
    marginBottom: 8,
  },
  emergencyText: {
    fontSize: 26,
    color: '#424242',
    textAlign: 'center',
    marginBottom: 16,
  },
  emergencyButton: {
    backgroundColor: '#EF5350',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 16,
  },
  emergencyButtonText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  infoCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 28,
    marginTop: 20,
    padding: 24,
    borderRadius: 24,
    ...SHADOWS.small,
  },
  infoTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },
  infoLabel: {
    fontSize: 26,
    color: COLORS.grey,
  },
  infoValue: {
    fontSize: 26,
    fontWeight: '600',
    color: COLORS.black,
  },
});
