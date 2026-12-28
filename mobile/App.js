import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import * as Location from 'expo-location';
import AuthScreen from './AuthScreen';
import ChatScreen from './ChatScreen';
import CallScreen from './CallScreen';

export default function App() {
  const [session, setSession] = useState(null);
  const [isConnected, setIsConnected] = useState(true);
  const [locationText, setLocationText] = useState('Position non activée');
  const [currentScreen, setCurrentScreen] = useState('home');

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(Boolean(state.isConnected));
    });
    return () => unsubscribe();
  }, []);

  if (!session) {
    return <AuthScreen onLoginSuccess={setSession} />;
  }

  if (currentScreen === 'chat') {
    return (
      <ChatScreen
        session={session}
        isConnected={isConnected}
        onBack={() => setCurrentScreen('home')}
      />
    );
  }

  if (currentScreen === 'call') {
    return (
      <CallScreen
        isConnected={isConnected}
        onEndCall={() => setCurrentScreen('home')}
      />
    );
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
        <Text style={styles.buttonText}>📍 Activer ma position GPS</Text>
      </TouchableOpacity>
      <Text style={styles.info}>{locationText}</Text>

      <View style={styles.navContainer}>
        <TouchableOpacity
          style={[styles.button, styles.chatButton]}
          onPress={() => setCurrentScreen('chat')}
        >
          <Text style={styles.buttonText}>💬 Ouvrir la Messagerie</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.callButton]}
          onPress={() => setCurrentScreen('call')}
        >
          <Text style={styles.buttonText}>📞 Passer un Appel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#ffffff', marginBottom: 4 },
  subtitle: { fontSize: 16, color: '#94a3b8', marginBottom: 24 },
  badge: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginBottom: 24 },
  badgeText: { color: '#ffffff', fontWeight: 'bold' },
  button: { backgroundColor: '#2563eb', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12, width: '100%', alignItems: 'center' },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },
  info: { color: '#cbd5e1', marginTop: 12, fontSize: 14, marginBottom: 24 },
  navContainer: { width: '100%', gap: 12 },
  chatButton: { backgroundColor: '#16a34a' },
  callButton: { backgroundColor: '#0284c7' },
});
