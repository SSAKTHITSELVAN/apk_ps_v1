// app/(auth)/phone-entry.tsx

import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  SafeAreaView, ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar,
  Dimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useAuth } from '../../context/AuthContext';

const { width, height } = Dimensions.get('window');

const PhoneEntryPage = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { sendOtp } = useAuth();

  const handleSendOtp = async () => {
    setError('');
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    const finalPhone = cleanPhone.slice(-10);

    setLoading(true);
    try {
      await sendOtp(finalPhone);
      router.push({ pathname: '/(auth)/otp-verification', params: { phoneNumber: finalPhone } });
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.keyboardView}
      >
        <View style={styles.contentContainer}>
          
          {/* Section 1: Illustration */}
          <View style={styles.illustrationContainer}>
            <LottieView
              source={{ uri: 'https://lottie.host/389bab4e-66cc-4451-a2c2-cc846e78823a/rCVIXaq6wh.lottie' }}
              autoPlay
              loop
              style={styles.lottie}
              resizeMode="contain"
            />
            {/* Three dots removed as requested */}
          </View>

          {/* Section 2: Form */}
          <View style={styles.formSection}>
            <Text style={styles.welcomeText}>Welcome back!</Text>
            
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>Enter your phone number:</Text>
              <TextInput
                style={styles.input}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="+91 9876543210"
                placeholderTextColor="#555"
                keyboardType="phone-pad"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>
            
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity style={styles.button} onPress={handleSendOtp} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Get OTP</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Section 3: Footer */}
          <View style={styles.footer}>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Terms and conditions</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Privacy Policy</Text>
            </TouchableOpacity>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default PhoneEntryPage;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#000000' 
  },
  keyboardView: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between', // Distributes Illustration, Form, and Footer
    paddingBottom: 30,
    paddingTop: 20,
  },
  
  // Illustration Styles
  illustrationContainer: { 
    alignItems: 'center', 
    justifyContent: 'center',
    flex: 0.4, // Takes up roughly 40% of the screen height
    minHeight: 250,
  },
  lottie: { 
    width: width * 0.8, // Responsive width (80% of screen)
    height: width * 0.8, 
    maxWidth: 350,
    maxHeight: 350,
  },

  // Form Styles
  formSection: { 
    width: '100%', 
    flex: 0.5,
    justifyContent: 'center',
  },
  welcomeText: { 
    fontSize: 22, 
    color: '#FFFFFF', 
    textAlign: 'center', 
    marginBottom: 30, 
    fontWeight: '500' 
  },
  inputWrapper: { 
    marginBottom: 25 
  },
  label: { 
    color: '#AAAAAA', 
    marginBottom: 8, 
    fontSize: 14,
    paddingLeft: 4 
  },
  input: { 
    backgroundColor: '#111111', // Dark grey background
    borderWidth: 1, 
    borderColor: '#333', 
    borderRadius: 12, 
    paddingVertical: 16,
    paddingHorizontal: 20, 
    color: '#FFFFFF', 
    fontSize: 16 
  },
  errorText: { 
    color: '#FF4444', 
    marginBottom: 15, 
    textAlign: 'center',
    fontSize: 14
  },
  button: { 
    backgroundColor: '#1E90FF', // Bright Blue
    borderRadius: 12, 
    paddingVertical: 16, 
    alignItems: 'center',
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: { 
    color: '#FFFFFF', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },

  // Footer Styles
  footer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginTop: 10,
    marginBottom: Platform.OS === 'ios' ? 0 : 10
  },
  footerLink: { 
    color: '#AAAAAA', 
    fontSize: 13 
  }
});