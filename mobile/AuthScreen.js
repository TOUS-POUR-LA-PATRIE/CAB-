import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert } from 'react-native';
import { supabase } from './supabase';

export default function AuthScreen({ onLoginSuccess }) {
  const [phone, setPhone] = useState('+227');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('PHONE');

  const sendCode = async () => {
    const { error } = await supabase.auth.signInWithOtp({ phone });
    if (error) {
      Alert.alert('Erreur', error.message);
    } else {
      setStep('OTP');
    }
  };

  const verifyCode = async () => {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token: otp,
      type: 'sms',
    });
    if (error) {
      Alert.alert('Code invalide', error.message);
    } else {
      onLoginSuccess(data.session);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Connexion CÅBÅNÖW</Text>

      {step === 'PHONE' ? (
        <>
          <Text style={styles.label}>Numéro de téléphone (ex: +22790000000)</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="+227..."
            placeholderTextColor="#64748b"
          />
          <TouchableOpacity style={styles.button} onPress={sendCode}>
            <Text style={styles.buttonText}>Recevoir le code SMS</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.label}>Code reçu par SMS au {phone}</Text>
          <TextInput
            style={styles.input}
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            placeholder="123456"
            placeholderTextColor="#64748b"
          />
          <TouchableOpacity style={styles.button} onPress={verifyCode}>
            <Text style={styles.buttonText}>Valider la connexion</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', justifyContent: 'center', padding: 24 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#ffffff', marginBottom: 24, textAlign: 'center' },
  label: { color: '#94a3b8', marginBottom: 8, fontSize: 14 },
  input: { backgroundColor: '#1e293b', color: '#ffffff', padding: 14, borderRadius: 10, fontSize: 16, marginBottom: 16 },
  button: { backgroundColor: '#2563eb', padding: 14, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#ffffff', fontWeight: 'bold', fontSize: 16 }
});
