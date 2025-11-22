// app/(auth)/otp-verification.tsx

import React, { useState, useEffect, useRef } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, 
  ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar, Dimensions, Pressable 
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useAuth } from '../../context/AuthContext'; 

const { width } = Dimensions.get('window');

// 5 minutes in seconds (300 seconds)
const OTP_RESEND_DURATION = 5 * 60; 

const OtpVerificationPage = () => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(OTP_RESEND_DURATION); // Start at 5 minutes
  const [resending, setResending] = useState(false); // State for resend button loading

  const router = useRouter();
  const params = useLocalSearchParams();
  // Destructure `login` and alias `sendOtp` (which maps to resendOtp in AuthContext)
  const { login, sendOtp: resendOtpService } = useAuth(); 
  const phoneNumber = params.phoneNumber as string;
  
  // Ref for the hidden text input to manage focus
  const inputRef = useRef<TextInput>(null);

  // ======================================
  // TIMER EFFECT
  // ======================================
  useEffect(() => {
    // Exit if timer is zero or if phone number is missing
    if (resendTimer === 0 || !phoneNumber) return; 

    const interval = setInterval(() => {
      setResendTimer(prevTime => (prevTime > 0 ? prevTime - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [resendTimer, phoneNumber]);

  // Format the time (M:SS)
  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  // ======================================
  // HANDLERS
  // ======================================

  const handleVerifyOtp = async () => {
    setError('');
    const cleanOtp = otp.replace(/\D/g, '');

    if (cleanOtp.length !== 4) {
      setError('Please enter a valid 4-digit OTP');
      return; 
    }
    
    setLoading(true);
    try {
      const { isNewUser } = await login(phoneNumber, cleanOtp);
      
      if (isNewUser) {
        router.replace({ pathname: '/(auth)/gst-entry', params: { phoneNumber } });
      } else {
        router.replace('/(app)/Lead');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    // Prevent resend if timer is running, or if Verify/Resend is already loading
    if (resendTimer > 0 || resending || loading) return; 

    setResending(true);
    setError('');
    
    try {
      // Calls the `sendOtp` service which is configured to hit the resend endpoint
      await resendOtpService(phoneNumber); 
      setResendTimer(OTP_RESEND_DURATION); // Reset timer to 5 minutes
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP. Please try again.');
    } finally {
      setResending(false);
    }
  };

  // Handle pressing the boxes to focus the hidden input
  const handlePress = () => {
    inputRef.current?.focus();
  };

  const isTimerZero = resendTimer === 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.keyboardView}
      >
        <View style={styles.contentContainer}>

          {/* Section 1: Illustration - Lottie Animation of security/verification */}
          <View style={styles.illustrationContainer}>
            <LottieView
              // Using a Lottie URL for a modern security/verification illustration
              source={{ uri: 'https://lottie.host/89a04949-4aa3-43b7-8504-0c0f7aef6869/TjtUhJb9ez.lottie' }}
              autoPlay
              loop
              style={styles.lottie}
              resizeMode="contain"
            />
          </View>

          {/* Section 2: Form */}
          <View style={styles.formSection}>
            <Text style={styles.title}>Enter OTP</Text>
            <Text style={styles.subtitle}>
              Enter the verification code sent to {'\n'}
              <Text style={styles.phoneNumber}>{phoneNumber || '+91 XXXXXXXXXX'}</Text>
            </Text>

            {/* Custom 4-Digit Split Input (Visual representation) */}
            <Pressable style={styles.otpContainer} onPress={handlePress}>
              {[0, 1, 2, 3].map((index) => (
                <View 
                  key={index} 
                  style={[
                    styles.otpBox, 
                    otp.length === index && styles.otpBoxActive,
                    otp.length > index && styles.otpBoxFilled,
                    error ? styles.otpBoxError : null
                  ]}
                >
                  <Text style={styles.otpText}>
                    {otp[index] || ''}
                  </Text>
                </View>
              ))}
            </Pressable>

            {/* Hidden Input that actually captures text */}
            <TextInput
              ref={inputRef}
              style={styles.hiddenInput}
              value={otp}
              onChangeText={(text) => {
                const numeric = text.replace(/[^0-9]/g, '');
                setOtp(numeric);
                if (error) setError('');
              }}
              keyboardType="number-pad"
              maxLength={4}
              autoFocus
              caretHidden
              editable={!loading && !resending}
            />

            {/* Resend Timer and Button */}
            <View style={styles.resendContainer}>
                <Text style={styles.resendText}>Didn't receive code? </Text>
                <TouchableOpacity 
                    onPress={handleResendOtp} 
                    disabled={!isTimerZero || resending || loading} // Disable if timer is running or loading
                >
                    {resending ? (
                        <ActivityIndicator color="#1E90FF" />
                    ) : (
                        <Text style={[styles.resendLink, !isTimerZero && styles.resendLinkDisabled]}>
                            {isTimerZero ? 'Resend OTP' : `Resend in ${formatTime(resendTimer)}`}
                        </Text>
                    )}
                </TouchableOpacity>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity 
                style={[styles.button, otp.length !== 4 && styles.buttonDisabled]} 
                onPress={handleVerifyOtp} 
                disabled={loading || resending || otp.length !== 4} 
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Verify OTP</Text>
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

export default OtpVerificationPage;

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
    justifyContent: 'space-between',
    paddingBottom: 30,
    paddingTop: 20,
  },
  
  // Illustration
  illustrationContainer: { 
    alignItems: 'center', 
    justifyContent: 'center',
    flex: 0.4, 
    minHeight: 200,
  },
  lottie: { 
    width: width * 0.7, 
    height: width * 0.7, 
    maxWidth: 300,
    maxHeight: 300,
  },

  // Form
  formSection: { 
    width: '100%', 
    flex: 0.5,
    justifyContent: 'center',
  },
  title: { 
    fontSize: 22, 
    color: '#FFFFFF', 
    textAlign: 'center', 
    marginBottom: 10, 
    fontWeight: '600' 
  },
  subtitle: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginBottom: 30,
    fontSize: 14,
    lineHeight: 20
  },
  phoneNumber: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },

  // OTP Custom Input Styles
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  otpBox: {
    width: 60,
    height: 60,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpBoxActive: {
    borderColor: '#1E90FF',
    backgroundColor: '#1a1a1a',
  },
  otpBoxFilled: {
    borderColor: '#555',
    backgroundColor: '#111',
  },
  otpBoxError: {
    borderColor: '#FF4444',
  },
  otpText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },

  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  resendText: {
    color: '#666',
    fontSize: 14,
  },
  resendLink: {
    color: '#1E90FF',
    fontSize: 14,
    fontWeight: '500',
  },
  resendLinkDisabled: {
    color: '#666', // Faded color when disabled/timer is running
  },

  errorText: { 
    color: '#FF4444', 
    marginBottom: 15, 
    textAlign: 'center',
    fontSize: 14
  },
  button: { 
    backgroundColor: '#1E90FF',
    borderRadius: 12, 
    paddingVertical: 16, 
    alignItems: 'center',
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#333', // Faded color when disabled
  },
  buttonText: { 
    color: '#FFFFFF', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },

  // Footer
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