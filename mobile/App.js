import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import * as Location from 'expo-location';
import AuthScreen from './AuthScreen';

export default function App() {
  const [session, setSession] = useState(null);
  const [isConnected, setIsConnected] = useState(true);
  const [locationText, setLocationText] = useState('Position non chargée');

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(Boolean(state.isConnected));
    });
    return () => unsubscribe();
  }, []);

  if (!session) {
    return <AuthScreen onLoginSuccess={setSession} />;
  }

  const getLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setLocationText('Permission GPS refusée');
      return;
    }
    let loc = await Location.getCurrentPositionAsync({});
    setLocationText(`Lat: ${loc.coords.latitude.toFixed(4)}, Lon: ${loc.coords.longitude.toFixed(4)}`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CÅBÅNÖW</Text>
      <Text style={styles.subtitle}>Équipe OCDN</Text>

      <View style={[styles.badge, { backgroundColor: isConnected ? '#16a34a' : '#dc2626' }]}>
        <Text style={styles.badgeText}>
          {isConnected ? '● Réseau : En ligne' : '● Réseau : Hors ligne'}
        </Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={getLocation}>
        <Text style={styles.buttonText}>📍 Actualiser ma position</Text>
      </TouchableOpacity>
      <Text style={styles.info}>{locationText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#ffffff' },
  subtitle: { fontSize: 16, color: '#94a3b8', marginBottom: 24 },
  badge: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginBottom: 24 },
  badgeText: { color: '#ffffff', fontWeight: '600' },
  button: { backgroundColor: '#2563eb', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  info: { color: '#cbd5e1', marginTop: 12, fontSize: 14 }
});
