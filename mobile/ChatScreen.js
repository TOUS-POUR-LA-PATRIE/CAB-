import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList } from 'react-native';
import { supabase } from './supabase';

export default function ChatScreen({ session, isConnected, onBack }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [pendingQueue, setPendingQueue] = useState([]);

  const userId = session?.user?.id || 'utilisateur-test';

  // Charger les messages et écouter le temps réel
  useEffect(() => {
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
    };

    fetchMessages();

    const channel = supabase
      .channel('public:messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        setMessages((prev) => [...prev, payload.new]);
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  // Envoyer automatiquement la file d'attente dès le retour du réseau
  useEffect(() => {
    if (isConnected && pendingQueue.length > 0) {
      const flushQueue = async () => {
        for (const msg of pendingQueue) {
          await supabase.from('messages').insert([msg]);
        }
        setPendingQueue([]);
      };
      flushQueue();
    }
  }, [isConnected, pendingQueue]);

  const sendMessage = async () => {
    if (!text.trim()) return;

    const newMsg = {
      content: text.trim(),
      sender_id: userId,
      created_at: new Date().toISOString(),
    };

    setText('');

    if (!isConnected) {
      // Sauvegarde locale en attente de réseau
      setPendingQueue((prev) => [...prev, newMsg]);
      setMessages((prev) => [...prev, { ...newMsg, id: Date.now(), pending: true }]);
      return;
    }

    await supabase.from('messages').insert([newMsg]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backBtn}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Messagerie CÅBÅNÖW</Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isMe = item.sender_id === userId;
          return (
            <View style={[styles.bubble, isMe ? styles.myBubble : styles.theirBubble]}>
              <Text style={styles.msgText}>{item.content}</Text>
              {item.pending && <Text style={styles.pending}>⏳ En attente de réseau</Text>}
            </View>
          );
        }}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Écrire un message..."
          placeholderTextColor="#64748b"
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Text style={styles.sendText}>Envoyer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', paddingTop: 40 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  backBtn: { color: '#38bdf8', fontSize: 16, marginRight: 16 },
  headerTitle: { color: '#ffffff', fontSize: 18, fontWeight: 'bold' },
  list: { padding: 16 },
  bubble: { padding: 12, borderRadius: 12, marginBottom: 10, maxWidth: '80%' },
  myBubble: { backgroundColor: '#2563eb', alignSelf: 'flex-end' },
  theirBubble: { backgroundColor: '#1e293b', alignSelf: 'flex-start' },
  msgText: { color: '#ffffff', fontSize: 15 },
  pending: { color: '#fde047', fontSize: 11, marginTop: 4 },
  inputRow: { flexDirection: 'row', padding: 12, borderTopWidth: 1, borderTopColor: '#1e293b' },
  input: { flex: 1, backgroundColor: '#1e293b', color: '#ffffff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, marginRight: 8 },
  sendBtn: { backgroundColor: '#16a34a', borderRadius: 20, paddingHorizontal: 18, justifyContent: 'center' },
  sendText: { color: '#ffffff', fontWeight: 'bold' }
});
