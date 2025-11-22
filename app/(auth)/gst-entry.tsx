// app/(auth)/gst-entry.tsx

import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, 
  ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar, Dimensions, ScrollView
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import LottieView from 'lottie-react-native';
import { isValidGstin, createCompany } from '../../services/loginService';

const { width } = Dimensions.get('window');

const GstEntryPage = () => {
  const [gstNumber, setGstNumber] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Get the phone number passed from otp-verification
  const phoneNumber = params.phoneNumber as string; 

  const handleContinue = async () => {
    const gstin = gstNumber.toUpperCase().trim();
    const refCode = referralCode.toUpperCase().trim();
    
    if (!isValidGstin(gstin)) {
      setError('Invalid GST Number format (must be 15 characters)');
      return;
    }
    
    setError('');
    setLoading(true);

    try {
      console.log('🌐 Creating company with GST:', gstin, 'Referral Code:', refCode || 'None');
      
      // Call the createCompany API directly from loginService
      const payload: any = { gstin };
      if (refCode) {
        payload.referralCode = refCode;
      }
      
      const companyData = await createCompany(payload);

      console.log('✅ Company created successfully, navigating to complete-profile');
      
      // IMPORTANT: Do NOT update the AuthContext here
      // Navigate to complete-profile with the company data
      // The complete-profile page will update the context when the user clicks "Continue"
      router.replace({
        pathname: '/(auth)/complete-profile',
        params: { 
          companyData: JSON.stringify(companyData),
          gstNumber: gstin,
          phoneNumber: phoneNumber 
        }
      });
      
    } catch (err: any) {
      // API call failed, show error
      setError(err.message || 'Failed to create company with this GSTIN.');
      console.error('Create Company Error:', err);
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
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              onPress={() => router.push('/(auth)/phone-entry')} 
              disabled={loading}
            >
              <Text style={styles.backLink}>← Go back</Text>
            </TouchableOpacity>
          </View>

          {/* Illustration */}
          <View style={styles.illustrationContainer}>
            <LottieView
              source={{ uri: 'https://lottie.host/fffb4116-2374-4383-a5d3-86838370550c/Dx9t52Artp.lottie' }}
              autoPlay
              loop
              style={styles.lottie}
              resizeMode="contain"
            />
          </View>

          {/* Form Section */}
          <View style={styles.formSection}>
            <Text style={styles.title}>Company Details</Text>
            <Text style={styles.subtitle}>
              Enter your GST number to automatically fetch your company information
            </Text>

            {/* GST Number Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>GST Number *</Text>
              <TextInput
                style={styles.input}
                value={gstNumber}
                onChangeText={(t) => { 
                  setGstNumber(t.toUpperCase()); 
                  setError(''); 
                }}
                placeholder="29AADCD4946L1Z6"
                placeholderTextColor="#555"
                autoCapitalize="characters"
                maxLength={15}
                keyboardType='default'
                editable={!loading}
              />
              <Text style={styles.helperText}>
                15-character alphanumeric GST identification number
              </Text>
            </View>

            {/* Referral Code Input (Optional) */}
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>
                Referral Code <Text style={styles.optionalText}>(Optional)</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={referralCode}
                onChangeText={(t) => { 
                  setReferralCode(t.toUpperCase()); 
                  setError(''); 
                }}
                placeholder="8P1T1U"
                placeholderTextColor="#555"
                autoCapitalize="characters"
                maxLength={6}
                keyboardType='default'
                editable={!loading}
              />
              <Text style={styles.helperText}>
                Enter a referral code to get bonus leads
              </Text>
            </View>
            
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity 
              style={[styles.button, gstNumber.length < 15 && styles.buttonDisabled]} 
              onPress={handleContinue} 
              disabled={loading || gstNumber.length < 15}
            >
              {loading 
                ? <ActivityIndicator color="#FFFFFF" /> 
                : <Text style={styles.buttonText}>Verify GST & Continue</Text>
              }
            </TouchableOpacity>

            {/* Info Box */}
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                💡 Your company details will be securely fetched from the GST database
              </Text>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default GstEntryPage;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#000000' 
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: { 
    padding: 20,
    paddingBottom: 10,
  },
  backLink: { 
    color: '#FFFFFF', 
    fontSize: 16,
    fontWeight: '500',
  },
  
  // Illustration
  illustrationContainer: { 
    alignItems: 'center', 
    justifyContent: 'center',
    minHeight: 200,
    marginBottom: 20,
  },
  lottie: { 
    width: width * 0.7, 
    height: width * 0.5, 
    maxWidth: 300,
    maxHeight: 200,
  },
  
  // Form Section
  formSection: { 
    paddingHorizontal: 24,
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
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  
  // Input Styles
  inputWrapper: { 
    marginBottom: 20,
  },
  label: { 
    color: '#FFFFFF', 
    fontSize: 14, 
    marginBottom: 8,
    fontWeight: '500',
  },
  optionalText: {
    color: '#666',
    fontWeight: '400',
    fontSize: 13,
  },
  input: { 
    backgroundColor: '#111111', 
    borderWidth: 1, 
    borderColor: '#333', 
    borderRadius: 12, 
    paddingVertical: 16,
    paddingHorizontal: 20, 
    color: '#FFFFFF', 
    fontSize: 16,
  },
  helperText: {
    color: '#666',
    fontSize: 12,
    marginTop: 6,
    paddingLeft: 4,
  },
  
  errorText: { 
    color: '#FF4444', 
    marginBottom: 20, 
    textAlign: 'center',
    fontSize: 14,
    paddingHorizontal: 10,
  },
  
  // Button
  button: { 
    backgroundColor: '#1E90FF',
    borderRadius: 12, 
    paddingVertical: 16, 
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#333',
    shadowOpacity: 0,
  },
  buttonText: { 
    color: '#FFFFFF', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },

  // Info Box
  infoBox: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  infoText: {
    color: '#AAAAAA',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
});