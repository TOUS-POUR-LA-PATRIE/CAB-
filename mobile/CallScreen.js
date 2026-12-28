import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { supabase } from './supabase';

export default function CallScreen({ isConnected, onEndCall }) {
  const [status, setStatus] = useState('Connexion au canal...');
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isVideo, setIsVideo] = useState(false);
  const [peerConnected, setPeerConnected] = useState(false);
  const channelRef = useRef(null);

  useEffect(() => {
    if (!isConnected) {
      setStatus('Réseau instable — Reconnexion...');
      return;
    }

    setStatus('Appel en cours (En attente)...');

    const channel = supabase.channel('cabanow-call-room', {
      config: { broadcast: { self: false } },
    });

    channel
      .on('broadcast', { event: 'call-signal' }, ({ payload }) => {
        if (payload.type === 'join') {
          setPeerConnected(true);
          setStatus(payload.isVideo ? 'Connecté (Vidéo HD)' : 'Connecté (Audio HD)');
          channel.send({
            type: 'broadcast',
            event: 'call-signal',
            payload: { type: 'ack', isVideo },
          });
        } else if (payload.type === 'ack') {
          setPeerConnected(true);
          setStatus(payload.isVideo ? 'Connecté (Vidéo HD)' : 'Connecté (Audio HD)');
        } else if (payload.type === 'mode') {
          setStatus(payload.isVideo ? 'Connecté (Vidéo HD)' : 'Connecté (Audio HD)');
        } else if (payload.type === 'hangup') {
          setStatus('Correspondant a raccroché');
          setTimeout(() => onEndCall(), 1200);
        }
      })
      .subscribe((subStatus) => {
        if (subStatus === 'SUBSCRIBED') {
          channel.send({
            type: 'broadcast',
            event: 'call-signal',
            payload: { type: 'join', isVideo },
          });
        }
      });

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isConnected]);

  useEffect(() => {
    if (!peerConnected) return;
    const durationTimer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(durationTimer);
  }, [peerConnected]);

  const toggleVideo = () => {
    const nextMode = !isVideo;
    setIsVideo(nextMode);
    if (peerConnected) {
      setStatus(nextMode ? 'Connecté (Vidéo HD)' : 'Connecté (Audio HD)');
    }
    channelRef.current?.send({
      type: 'broadcast',
      event: 'call-signal',
      payload: { type: 'mode', isVideo: nextMode },
    });
  };

  const handleHangup = () => {
    channelRef.current?.send({
      type: 'broadcast',
      event: 'call-signal',
      payload: { type: 'hangup' },
    });
    onEndCall();
  };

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
          <Text style={styles.controlText}>{isSpeaker ? '🔊 HP Actif' : '🔈 HP'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, isVideo && styles.activeBtn]}
          onPress={toggleVideo}
        >
          <Text style={styles.controlText}>{isVideo ? '📹 Vidéo ON' : '📷 Vidéo'}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.hangupBtn} onPress={handleHangup}>
        <Text style={styles.hangupText}>📞 Raccrocher</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', marginBottom: 8 },
  status: { fontSize: 16, color: '#38bdf8', marginBottom: 16, textAlign: 'center' },
  timer: { fontSize: 24, color: '#94a3b8', marginBottom: 40, fontVariant: ['tabular-nums'] },
  controls: { flexDirection: 'row', gap: 12, marginBottom: 48, flexWrap: 'wrap', justifyContent: 'center' },
  controlBtn: { backgroundColor: '#1e293b', paddingVertical: 14, paddingHorizontal: 18, borderRadius: 14 },
  activeBtn: { backgroundColor: '#2563eb' },
  controlText: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' },
  hangupBtn: { backgroundColor: '#dc2626', paddingVertical: 16, paddingHorizontal: 36, borderRadius: 30 },
  hangupText: { color: '#ffffff', fontSize: 18, fontWeight: 'bold' },
});
