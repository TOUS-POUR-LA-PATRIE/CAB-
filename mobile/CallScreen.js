import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';

export default function CallScreen({ isConnected, onEndCall }) {
  const [status, setStatus] = useState('Appel en cours...');
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);

  useEffect(() => {
    const connectTimer = setTimeout(() => {
      if (isConnected) {
        setStatus('Connecté (Audio HD)');
      } else {
        setStatus('Réseau instable — Reconnexion...');
      }
    }, 2000);

    const durationTimer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      clearTimeout(connectTimer);
      clearInterval(durationTimer);
    };
  }, [isConnected]);

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Appel CÅBÅNÖW</Text>
      <Text style={styles.status}>{status}</Text>
      <Text style={styles.timer}>{formatTime(seconds)}</Text>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlBtn, isMuted && styles.activeBtn]}
          onPress={() => setIsMuted(!isMuted)}
        >
          <Text style={styles.controlText}>{isMuted ? '🔇 Muet' : '🎙️ Micro'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, isSpeaker && styles.activeBtn]}
          onPress={() => setIsSpeaker(!isSpeaker)}
        >
          <Text style={styles.controlText}>{isSpeaker ? '🔊 Haut-parleur' : '🔈 Écouteur'}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.hangupBtn} onPress={onEndCall}>
        <Text style={styles.hangupText}>📞 Raccrocher</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', marginBottom: 8 },
  status: { fontSize: 16, color: '#38bdf8', marginBottom: 12 },
  timer: { fontSize: 22, color: '#94a3b8', marginBottom: 48, fontVariant: ['tabular-nums'] },
  controls: { flexDirection: 'row', gap: 16, marginBottom: 48 },
  controlBtn: { backgroundColor: '#1e293b', paddingVertical: 14, paddingHorizontal: 20, borderRadius: 12 },
  activeBtn: { backgroundColor: '#2563eb' },
  controlText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  hangupBtn: { backgroundColor: '#dc2626', paddingVertical: 16, paddingHorizontal: 36, borderRadius: 30 },
  hangupText: { color: '#ffffff', fontSize: 18, fontWeight: 'bold' }
});
