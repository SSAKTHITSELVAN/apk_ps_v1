// app/(auth)/complete-profile.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  StatusBar,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Company, uploadCompanyFiles } from '../../services/loginService';
import { useAuth } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

interface UploadState {
  uploading: boolean;
  type: 'profile' | 'logo' | null;
}

const CompleteProfilePage = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user, updateCompany } = useAuth();
  
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadState, setUploadState] = useState<UploadState>({
    uploading: false,
    type: null,
  });
  
  // Local image URIs for instant preview
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const [companyLogoUri, setCompanyLogoUri] = useState<string | null>(null);

  useEffect(() => {
    loadCompanyData();
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please grant permission to access your photo library to upload images.'
      );
    }
  };

  const loadCompanyData = async () => {
    try {
      const companyDataString = params.companyData as string;
      if (companyDataString) {
        const parsedCompany = JSON.parse(companyDataString);
        setCompany(parsedCompany);
        
        // CRITICAL: Update AuthContext with company data immediately
        console.log('💾 Updating AuthContext with company data...');
        await updateCompany(parsedCompany);
        console.log('✅ Company data updated in AuthContext - navigation will now work');
        
        // Set initial image URIs from company data
        if (parsedCompany.profileImage) {
          setProfileImageUri(parsedCompany.profileImage);
        }
        if (parsedCompany.companyLogo?.url) {
          setCompanyLogoUri(parsedCompany.companyLogo.url);
        }
      }
    } catch (error) {
      console.error('❌ Failed to parse company data:', error);
      Alert.alert('Error', 'Failed to load company details');
    } finally {
      setLoading(false);
    }
  };

  // Convert blob URI to File object for web
  const uriToFile = async (uri: string, fileName: string, mimeType: string): Promise<File | null> => {
    try {
      if (Platform.OS === 'web') {
        const response = await fetch(uri);
        const blob = await response.blob();
        return new File([blob], fileName, { type: mimeType });
      }
      return null;
    } catch (error) {
      console.error('Error converting URI to File:', error);
      return null;
    }
  };

  const pickImage = async (type: 'profile' | 'logo') => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: type === 'profile' ? [1, 1] : [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const imageUri = asset.uri;
        
        // Update UI immediately for instant feedback
        if (type === 'profile') {
          setProfileImageUri(imageUri);
        } else {
          setCompanyLogoUri(imageUri);
        }
        
        // Upload image to server with asset info
        await uploadImage(imageUri, type, asset);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
    }
  };

  const uploadImage = async (uri: string, type: 'profile' | 'logo', asset?: any) => {
    setUploadState({ uploading: true, type });

    try {
      const formData = new FormData();
      const fieldName = type === 'profile' ? 'profileImage' : 'companyLogo';
      const fileName = asset?.fileName || asset?.uri?.split('/').pop() || `${type}_${Date.now()}.jpg`;
      const fileType = asset?.mimeType || asset?.type || 'image/jpeg';

      console.log(`📤 Preparing to upload ${type}:`, {
        fieldName,
        fileName,
        fileType,
        platform: Platform.OS,
      });
      
      if (Platform.OS === 'web') {
        const file = await uriToFile(uri, fileName, fileType);
        if (!file) {
          throw new Error('Failed to convert image to file');
        }
        formData.append(fieldName, file);
      } else {
        const fileObject: any = {
          uri: uri,
          type: fileType,
          name: fileName,
        };
        // @ts-ignore
        formData.append(fieldName, fileObject);
      }

      console.log(`🚀 Uploading ${type} image...`);
      const response = await uploadCompanyFiles(formData);

      if (response.data) {
        if (type === 'profile') {
          const profileUrl = typeof response.data.profileImage === 'string' 
            ? response.data.profileImage 
            : response.data.profileImage?.url;
            
          if (profileUrl) {
            setProfileImageUri(profileUrl);
            if (company) {
              setCompany({
                ...company,
                profileImage: profileUrl
              });
            }
            Alert.alert('Success', 'Profile image uploaded successfully! 🎉');
          }
        } 
        else if (type === 'logo') {
          const logoUrl = response.data.companyLogo?.url;
          if (logoUrl) {
            setCompanyLogoUri(logoUrl);
            if (company) {
              setCompany({
                ...company,
                companyLogo: response.data.companyLogo
              });
            }
            Alert.alert('Success', 'Company logo uploaded successfully! 🎉');
          }
        }
        
        if (response.company) {
          setCompany(response.company);
        }
      }
    } catch (error: any) {
      console.error('❌ Upload error:', error);
      Alert.alert(
        'Upload Failed',
        error.message || 'Failed to upload image. Please try again.'
      );
      
      // Revert UI on error
      if (company) {
        if (type === 'profile') {
          setProfileImageUri(company.profileImage || null);
        } else {
          setCompanyLogoUri(company.companyLogo?.url || null);
        }
      }
    } finally {
      setUploadState({ uploading: false, type: null });
    }
  };

  const handleContinue = () => {
    console.log('🏠 Navigating to Lead index (home page)...');
    // Navigate to Lead index - this is the home page
    router.replace('/(app)/Lead');
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E90FF" />
          <Text style={styles.loadingText}>Loading company details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!company) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#FF4444" />
          <Text style={styles.errorText}>Failed to load company details</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Ionicons name="checkmark-circle" size={48} color="#00C853" />
            <Text style={styles.headerTitle}>Company Verified!</Text>
          </View>
          <Text style={styles.headerSubtitle}>
            Your company details have been successfully fetched from GST records
          </Text>
        </View>

        {/* Profile Image with Edit */}
        <View style={styles.imagesContainer}>
          <View style={styles.imageSection}>
            <Text style={styles.imageSectionLabel}>Profile Image</Text>
            <TouchableOpacity
              style={styles.imageWrapper}
              onPress={() => pickImage('profile')}
              disabled={uploadState.uploading}
            >
              {profileImageUri ? (
                <Image 
                  source={{ uri: profileImageUri }} 
                  style={styles.profileImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="person-outline" size={48} color="#666" />
                </View>
              )}
              
              <View style={styles.editOverlay}>
                {uploadState.uploading && uploadState.type === 'profile' ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="camera-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.editText}>Edit</Text>
                  </>
                )}
              </View>
            </TouchableOpacity>
          </View>

          {/* Company Logo with Edit */}
          <View style={styles.imageSection}>
            <Text style={styles.imageSectionLabel}>Company Logo</Text>
            <TouchableOpacity
              style={styles.imageWrapper}
              onPress={() => pickImage('logo')}
              disabled={uploadState.uploading}
            >
              {companyLogoUri ? (
                <Image 
                  source={{ uri: companyLogoUri }} 
                  style={styles.companyLogo}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="business-outline" size={48} color="#666" />
                </View>
              )}
              
              <View style={styles.editOverlay}>
                {uploadState.uploading && uploadState.type === 'logo' ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="camera-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.editText}>Edit</Text>
                  </>
                )}
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Company Name */}
        <View style={styles.companyNameSection}>
          <Text style={styles.companyName}>{company.legalName}</Text>
          {company.tradeName && company.tradeName !== company.legalName && (
            <Text style={styles.tradeName}>Trade Name: {company.tradeName}</Text>
          )}
        </View>

        {/* Status Badge */}
        <View style={styles.statusContainer}>
          <View style={[
            styles.statusBadge, 
            company.status === 'Active' ? styles.statusActive : styles.statusInactive
          ]}>
            <Text style={styles.statusText}>{company.status}</Text>
          </View>
          <View style={styles.businessTypeBadge}>
            <Text style={styles.businessTypeText}>{company.businessType}</Text>
          </View>
        </View>

        {/* GSTIN Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="document-text-outline" size={20} color="#1E90FF" />
            <Text style={styles.cardTitle}>GST Details</Text>
          </View>
          <View style={styles.cardContent}>
            <InfoRow label="GSTIN" value={company.gstin} />
            <InfoRow label="Registration Date" value={company.registrationDate} />
            <InfoRow label="Constitution" value={company.constitutionOfBusiness} />
          </View>
        </View>

        {/* Address Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="location-outline" size={20} color="#1E90FF" />
            <Text style={styles.cardTitle}>Principal Address</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.addressText}>{company.principalAddress.adr}</Text>
          </View>
        </View>

        {/* Jurisdiction Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="shield-checkmark-outline" size={20} color="#1E90FF" />
            <Text style={styles.cardTitle}>Jurisdiction</Text>
          </View>
          <View style={styles.cardContent}>
            <InfoRow label="State" value={company.stateJurisdiction} multiline />
            <InfoRow label="Center" value={company.centerJurisdiction} multiline />
          </View>
        </View>

        {/* Business Activities */}
        {company.natureOfBusinessActivity && company.natureOfBusinessActivity.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="briefcase-outline" size={20} color="#1E90FF" />
              <Text style={styles.cardTitle}>Business Activities</Text>
            </View>
            <View style={styles.cardContent}>
              {company.natureOfBusinessActivity.map((activity, index) => (
                <View key={index} style={styles.activityItem}>
                  <Ionicons name="ellipse" size={6} color="#1E90FF" />
                  <Text style={styles.activityText}>{activity}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Referral Info */}
        {company.referredBy && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="gift-outline" size={20} color="#00C853" />
              <Text style={styles.cardTitle}>Referral Bonus</Text>
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.bonusText}>
                🎉 You were referred by {company.referredBy.legalName}
              </Text>
              <Text style={styles.bonusSubtext}>
                You've received bonus leads!
              </Text>
            </View>
          </View>
        )}

        {/* Your Referral Code */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="share-social-outline" size={20} color="#1E90FF" />
            <Text style={styles.cardTitle}>Your Referral Code</Text>
          </View>
          <View style={styles.cardContent}>
            <View style={styles.referralCodeContainer}>
              <Text style={styles.referralCode}>{company.referralCode}</Text>
            </View>
            <Text style={styles.referralSubtext}>
              Share this code to earn bonus leads when others sign up
            </Text>
          </View>
        </View>

        {/* Leads Summary */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="trending-up-outline" size={20} color="#1E90FF" />
            <Text style={styles.cardTitle}>Lead Credits</Text>
          </View>
          <View style={styles.cardContent}>
            <View style={styles.leadsRow}>
              <View style={styles.leadsStat}>
                <Text style={styles.leadsNumber}>{company.monthlyFreeLeads}</Text>
                <Text style={styles.leadsLabel}>Monthly Free</Text>
              </View>
              <View style={styles.leadsStat}>
                <Text style={styles.leadsNumber}>{company.currentMonthFreeLeads}</Text>
                <Text style={styles.leadsLabel}>Available Now</Text>
              </View>
              <View style={styles.leadsStat}>
                <Text style={styles.leadsNumber}>{company.bonusLeads}</Text>
                <Text style={styles.leadsLabel}>Bonus Leads</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Continue Button */}
        <TouchableOpacity 
          style={[styles.continueButton, uploadState.uploading && styles.continueButtonDisabled]} 
          onPress={handleContinue}
          disabled={uploadState.uploading}
        >
          <Text style={styles.continueButtonText}>Continue to Home</Text>
          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

// Helper component for info rows
const InfoRow = ({ label, value, multiline = false }: { label: string; value: string; multiline?: boolean }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={[styles.infoValue, multiline && styles.infoValueMultiline]}>{value}</Text>
  </View>
);

export default CompleteProfilePage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: '#AAAAAA',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 20,
  },
  errorText: {
    color: '#FF4444',
    fontSize: 18,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#1E90FF',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#AAAAAA',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  imagesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
    gap: 20,
  },
  imageSection: {
    alignItems: 'center',
    flex: 1,
  },
  imageSectionLabel: {
    fontSize: 12,
    color: '#AAAAAA',
    marginBottom: 8,
    fontWeight: '500',
  },
  imageWrapper: {
    position: 'relative',
    width: 120,
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  companyLogo: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  editOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  editText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  companyNameSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  companyName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 4,
  },
  tradeName: {
    fontSize: 14,
    color: '#AAAAAA',
    textAlign: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  statusActive: {
    backgroundColor: 'rgba(0, 200, 83, 0.2)',
  },
  statusInactive: {
    backgroundColor: 'rgba(255, 68, 68, 0.2)',
  },
  statusText: {
    color: '#00C853',
    fontSize: 12,
    fontWeight: 'bold',
  },
  businessTypeBadge: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(30, 144, 255, 0.2)',
  },
  businessTypeText: {
    color: '#1E90FF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardContent: {
    gap: 12,
  },
  infoRow: {
    gap: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  infoValueMultiline: {
    lineHeight: 20,
  },
  addressText: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  activityText: {
    fontSize: 14,
    color: '#FFFFFF',
    flex: 1,
  },
  bonusText: {
    fontSize: 14,
    color: '#00C853',
    fontWeight: '500',
  },
  bonusSubtext: {
    fontSize: 12,
    color: '#AAAAAA',
  },
  referralCodeContainer: {
    backgroundColor: '#111111',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E90FF',
  },
  referralCode: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E90FF',
    letterSpacing: 4,
  },
  referralSubtext: {
    fontSize: 12,
    color: '#AAAAAA',
    textAlign: 'center',
  },
  leadsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  leadsStat: {
    alignItems: 'center',
    flex: 1,
  },
  leadsNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E90FF',
  },
  leadsLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: '#1E90FF',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  continueButtonDisabled: {
    backgroundColor: '#333',
    shadowOpacity: 0,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});