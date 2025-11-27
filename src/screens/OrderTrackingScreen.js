import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

// Conditionally import MapView only for native platforms
let MapView, Marker, Polyline;
if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  Polyline = Maps.Polyline;
}

export default function OrderTrackingScreen({ navigation }) {
  const region = {
    latitude: 28.6139,
    longitude: 77.2090,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  const handleOrderComplete = () => {
    navigation.navigate('OrderSuccess');
  };

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' ? (
        <View style={[styles.map, styles.mapPlaceholder]}>
          <Text style={styles.mapText}>🗺️</Text>
          <Text style={styles.mapSubtext}>Map View</Text>
          <Text style={styles.mapNote}>(Maps work on mobile devices)</Text>
        </View>
      ) : (
        <MapView style={styles.map} initialRegion={region}>
          <Marker coordinate={{ latitude: 28.6139, longitude: 77.2090 }} title="Your Location" />
          <Marker coordinate={{ latitude: 28.6239, longitude: 77.2190 }} title="Driver" />
          <Polyline
            coordinates={[
              { latitude: 28.6139, longitude: 77.2090 },
              { latitude: 28.6239, longitude: 77.2190 },
            ]}
            strokeColor={COLORS.primary}
            strokeWidth={4}
          />
        </MapView>
      )}

      <View style={styles.detailsCard}>
        <Text style={styles.title}>Your order is on the way!</Text>
        
        <View style={styles.driverInfo}>
          <View style={styles.driverPhoto}>
            <Text style={styles.driverEmoji}>👨‍🍳</Text>
          </View>
          <View style={styles.driverDetails}>
            <Text style={styles.driverName}>Rahul Kumar</Text>
            <Text style={styles.driverText}>Delivery Partner</Text>
            <Text style={styles.eta}>⏱️ Arriving in 15 mins</Text>
          </View>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionEmoji}>📞</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionEmoji}>💬</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.completeButton} onPress={handleOrderComplete}>
          <Text style={styles.completeText}>Mark as Delivered (Demo)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  mapPlaceholder: {
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapText: {
    fontSize: 120,
    marginBottom: 20,
  },
  mapSubtext: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 10,
  },
  mapNote: {
    fontSize: 28,
    color: COLORS.grey,
  },
  detailsCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 600,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: SIZES.cardRadius,
    borderTopRightRadius: SIZES.cardRadius,
    padding: SIZES.padding,
    ...SHADOWS.medium,
  },
  title: {
    fontSize: 44,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 30,
    textAlign: 'center',
  },
  driverInfo: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  driverPhoto: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  driverEmoji: {
    fontSize: 70,
  },
  driverDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  driverName: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  driverText: {
    fontSize: 30,
    color: COLORS.grey,
    marginBottom: 5,
  },
  eta: {
    fontSize: 32,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 30,
    marginBottom: 30,
  },
  actionButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.small,
  },
  actionEmoji: {
    fontSize: 50,
  },
  completeButton: {
    backgroundColor: COLORS.lightGrey,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
  },
  completeText: {
    fontSize: 28,
    color: COLORS.grey,
  },
});
