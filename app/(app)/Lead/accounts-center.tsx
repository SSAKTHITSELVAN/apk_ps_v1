// // import React, { useState, useCallback } from 'react';
// // import { 
// //   View, Text, StyleSheet, Image, TouchableOpacity, 
// //   ActivityIndicator, Alert, ScrollView, Dimensions, RefreshControl 
// // } from 'react-native';
// // import { useRouter, useFocusEffect } from 'expo-router';
// // import { Ionicons } from '@expo/vector-icons';
// // import * as ImagePicker from 'expo-image-picker';
// // import * as Clipboard from 'expo-clipboard';
// // import leadService, { ProfileData } from '../../../services/leadService';
// // import { useAuth } from '../../../context/AuthContext';

// // const { width } = Dimensions.get('window');

// // export default function AccountsCenter() {
// //   const router = useRouter();
// //   const { logout } = useAuth();
  
// //   const [profile, setProfile] = useState<ProfileData | null>(null);
// //   const [loading, setLoading] = useState(true);
// //   const [uploading, setUploading] = useState(false);
// //   const [refreshing, setRefreshing] = useState(false);

// //   const fetchProfile = async () => {
// //     try {
// //       const data = await leadService.getProfile();
// //       setProfile(data);
// //     } catch (error: any) {
// //       Alert.alert('Error', error.message || 'Failed to load profile');
// //     } finally {
// //       setLoading(false);
// //       setRefreshing(false);
// //     }
// //   };

// //   useFocusEffect(
// //     useCallback(() => {
// //       fetchProfile();
// //     }, [])
// //   );

// //   const onRefresh = () => {
// //     setRefreshing(true);
// //     fetchProfile();
// //   };

// //   const handleUpdateImage = async (type: 'profile' | 'cover') => {
// //     const result = await ImagePicker.launchImageLibraryAsync({
// //       mediaTypes: ['images'],
// //       allowsEditing: true,
// //       aspect: type === 'profile' ? [1, 1] : [16, 9],
// //       quality: 0.7,
// //     });

// //     if (!result.canceled && result.assets[0]) {
// //       setUploading(true);
// //       try {
// //         const asset = result.assets[0];
// //         const res = await leadService.uploadCompanyFiles(
// //           type === 'profile' ? asset : null,
// //           type === 'cover' ? asset : null
// //         );
        
// //         if (profile && profile.company) {
// //           setProfile({
// //             ...profile,
// //             company: {
// //               ...profile.company,
// //               profileImage: res.profileImage?.url || profile.company.profileImage,
// //               companyLogo: res.companyLogo?.url || profile.company.companyLogo
// //             }
// //           });
// //         }
// //         Alert.alert('Success', 'Image updated successfully');
// //       } catch (err: any) {
// //         Alert.alert('Error', err.message || 'Failed to upload image');
// //       } finally {
// //         setUploading(false);
// //       }
// //     }
// //   };

// //   const copyReferralCode = async () => {
// //     if (company?.referralCode) {
// //       await Clipboard.setStringAsync(company.referralCode);
// //       Alert.alert('Copied!', 'Referral code copied to clipboard.');
// //     }
// //   };

// //   if (loading && !profile) {
// //     return (
// //       <View style={styles.center}>
// //         <ActivityIndicator color="#3B82F6" size="large" />
// //       </View>
// //     );
// //   }

// //   const { company, user } = profile || {};
// //   const formattedAddress = company?.principalAddress?.adr || 'No address available';

// //   return (
// //     <View style={styles.container}>
// //       <View style={styles.header}>
// //         <Text style={styles.headerTitle}>Account Center</Text>
// //       </View>

// //       <ScrollView 
// //         style={styles.content} 
// //         showsVerticalScrollIndicator={false}
// //         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />}
// //       >
// //         {/* === Hero Section === */}
// //         <View style={styles.heroSection}>
// //           <TouchableOpacity style={styles.coverContainer} onPress={() => handleUpdateImage('cover')} activeOpacity={0.9}>
// //             {company?.companyLogo ? (
// //               <Image source={{ uri: company.companyLogo }} style={styles.coverImage} resizeMode="cover" />
// //             ) : (
// //               <View style={[styles.coverImage, styles.placeholderCover]}>
// //                 <Ionicons name="image-outline" size={40} color="#555" />
// //                 <Text style={styles.placeholderText}>Tap to add Cover Image</Text>
// //               </View>
// //             )}
// //             <View style={styles.editBadgeTopRight}>
// //               <Ionicons name="pencil" size={14} color="#fff" />
// //             </View>
// //           </TouchableOpacity>

// //           <View style={styles.avatarWrapper}>
// //             <TouchableOpacity onPress={() => handleUpdateImage('profile')}>
// //               {company?.profileImage ? (
// //                 <Image source={{ uri: company.profileImage }} style={styles.avatar} />
// //               ) : (
// //                 <View style={[styles.avatar, styles.placeholderAvatar]}>
// //                   <Text style={styles.initials}>
// //                     {company?.legalName?.substring(0, 2).toUpperCase() || 'CO'}
// //                   </Text>
// //                 </View>
// //               )}
// //               <View style={styles.editBadgeBottom}>
// //                 <Ionicons name="camera" size={12} color="#fff" />
// //               </View>
// //             </TouchableOpacity>
// //           </View>
// //         </View>

// //         {/* === Details Section === */}
// //         <View style={styles.detailsSection}>
// //           <Text style={styles.legalName}>{company?.legalName || 'Company Name'}</Text>
// //           <Text style={styles.tradeName}>{company?.tradeName}</Text>
          
// //           <View style={styles.infoCard}>
// //             <View style={styles.infoRow}>
// //               <Ionicons name="document-text-outline" size={18} color="#666" />
// //               <View style={styles.infoTextContainer}>
// //                 <Text style={styles.infoLabel}>GSTIN</Text>
// //                 <Text style={styles.infoValue}>{company?.gstin || 'N/A'}</Text>
// //               </View>
// //             </View>
// //             <View style={styles.divider} />
// //             <View style={styles.infoRow}>
// //               <Ionicons name="call-outline" size={18} color="#666" />
// //               <View style={styles.infoTextContainer}>
// //                 <Text style={styles.infoLabel}>Phone</Text>
// //                 <Text style={styles.infoValue}>{user?.mobileNumber || 'N/A'}</Text>
// //               </View>
// //             </View>
// //             <View style={styles.divider} />
// //             <View style={styles.infoRow}>
// //               <Ionicons name="location-outline" size={18} color="#666" />
// //               <View style={styles.infoTextContainer}>
// //                 <Text style={styles.infoLabel}>Address</Text>
// //                 <Text style={styles.infoValue} numberOfLines={3}>{formattedAddress}</Text>
// //               </View>
// //             </View>
// //           </View>
// //         </View>

// //         {/* === Menu Section === */}
// //         <View style={styles.menuSection}>
// //           <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(app)/Lead/my_lead')}>
// //             <View style={[styles.menuIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
// //               <Ionicons name="list" size={20} color="#3B82F6" />
// //             </View>
// //             <Text style={styles.menuText}>My Posted Leads</Text>
// //             <Ionicons name="chevron-forward" size={20} color="#666" />
// //           </TouchableOpacity>

// //           <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(app)/Lead/consumed_leads')}>
// //             <View style={[styles.menuIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
// //               <Ionicons name="cart-outline" size={20} color="#10B981" />
// //             </View>
// //             <Text style={styles.menuText}>My Consumed Leads</Text>
// //             <Ionicons name="chevron-forward" size={20} color="#666" />
// //           </TouchableOpacity>
          
// //           <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={logout}>
// //             <View style={[styles.menuIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
// //               <Ionicons name="log-out-outline" size={20} color="#EF4444" />
// //             </View>
// //             <Text style={[styles.menuText, { color: '#EF4444' }]}>Log Out</Text>
// //           </TouchableOpacity>
// //         </View>

// //         {/* === Referral Section (Bottom & Redesigned) === */}
// //         {company?.referralCode && (
// //           <View style={styles.referralContainer}>
// //             <View style={styles.loveHeader}>
// //               <Text style={styles.loveText}>You</Text>
// //               <Ionicons name="heart" size={24} color="#EF4444" style={styles.heartIcon} />
// //               <Text style={styles.loveText}>Bizzap</Text>
// //             </View>
            
// //             <Text style={styles.referralSubtext}>
// //               Your friends are going to love us too!
// //             </Text>

// //             <TouchableOpacity style={styles.referralCodeBox} onPress={copyReferralCode}>
// //               <Text style={styles.codeLabel}>Code:</Text>
// //               <Text style={styles.referralCode}>{company.referralCode}</Text>
// //               <Ionicons name="copy-outline" size={18} color="#3B82F6" />
// //             </TouchableOpacity>
            
// //             <Text style={styles.hintText}>Tap code to copy</Text>
// //           </View>
// //         )}

// //         <View style={{ height: 60 }} />
// //       </ScrollView>
      
// //       {uploading && (
// //         <View style={styles.loadingOverlay}>
// //           <ActivityIndicator size="large" color="#fff" />
// //           <Text style={{ color: '#fff', marginTop: 10 }}>Uploading...</Text>
// //         </View>
// //       )}
// //     </View>
// //   );
// // }

// // const styles = StyleSheet.create({
// //   container: { flex: 1, backgroundColor: '#0a0a0f' },
// //   center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0a0a0f' },
// //   header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#1a1a2e', alignItems: 'center' },
// //   headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
// //   content: { flex: 1 },
  
// //   // Hero
// //   heroSection: { marginBottom: 60 },
// //   coverContainer: { width: '100%', height: 160, backgroundColor: '#1a1a2e' },
// //   coverImage: { width: '100%', height: '100%' },
// //   placeholderCover: { justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderColor: '#2a2a3e' },
// //   placeholderText: { color: '#666', marginTop: 8, fontSize: 12 },
// //   editBadgeTopRight: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', padding: 6, borderRadius: 20 },
// //   avatarWrapper: { position: 'absolute', bottom: -50, left: width / 2 - 50, zIndex: 10 },
// //   avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: '#0a0a0f' },
// //   placeholderAvatar: { backgroundColor: '#2a2a3e', justifyContent: 'center', alignItems: 'center' },
// //   initials: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
// //   editBadgeBottom: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#3B82F6', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#0a0a0f' },

// //   // Details
// //   detailsSection: { paddingHorizontal: 20, alignItems: 'center', marginBottom: 24 },
// //   legalName: { color: '#fff', fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
// //   tradeName: { color: '#888', fontSize: 14, marginBottom: 20, textAlign: 'center' },
// //   infoCard: { width: '100%', backgroundColor: '#1a1a2e', borderRadius: 16, padding: 16 },
// //   infoRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8 },
// //   infoTextContainer: { marginLeft: 12, flex: 1 },
// //   infoLabel: { color: '#666', fontSize: 12, marginBottom: 2 },
// //   infoValue: { color: '#ddd', fontSize: 14 },
// //   divider: { height: 1, backgroundColor: '#2a2a3e', marginVertical: 4 },

// //   // Menu
// //   menuSection: { marginHorizontal: 20, backgroundColor: '#1a1a2e', borderRadius: 16, paddingVertical: 4 },
// //   menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#2a2a3e' },
// //   menuIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
// //   menuText: { flex: 1, color: '#fff', fontSize: 16, fontWeight: '500' },
  
// //   // Referral Bottom Section
// //   referralContainer: { alignItems: 'center', marginTop: 32, marginBottom: 10, paddingHorizontal: 20 },
// //   loveHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
// //   loveText: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
// //   heartIcon: { marginHorizontal: 8 },
// //   referralSubtext: { color: '#888', fontSize: 14, textAlign: 'center' },
  
// //   referralCodeBox: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     backgroundColor: '#1a1a2e',
// //     paddingVertical: 12,
// //     paddingHorizontal: 24,
// //     borderRadius: 50,
// //     borderWidth: 1,
// //     borderColor: '#333',
// //     marginTop: 20,
// //     gap: 10
// //   },
// //   codeLabel: { color: '#666', fontSize: 14, fontWeight: '500' },
// //   referralCode: { color: '#3B82F6', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
// //   hintText: { color: '#444', fontSize: 12, marginTop: 8 },

// //   loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
// // });




// import React, { useState, useCallback } from 'react';
// import { 
//   View, Text, StyleSheet, Image, TouchableOpacity, 
//   ActivityIndicator, Alert, ScrollView, Dimensions, RefreshControl,
//   Modal, TextInput 
// } from 'react-native';
// import { useRouter, useFocusEffect } from 'expo-router';
// import { Ionicons } from '@expo/vector-icons';
// import * as ImagePicker from 'expo-image-picker';
// import * as Clipboard from 'expo-clipboard';
// import leadService, { ProfileData } from '../../../services/leadService';
// import { useAuth } from '../../../context/AuthContext';

// const { width } = Dimensions.get('window');

// export default function AccountsCenter() {
//   const router = useRouter();
//   const { logout } = useAuth();
  
//   const [profile, setProfile] = useState<ProfileData | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [uploading, setUploading] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);

//   // Deletion State
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteOtp, setDeleteOtp] = useState('');
//   const [isSendingOtp, setIsSendingOtp] = useState(false);
//   const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

//   const fetchProfile = async () => {
//     try {
//       const data = await leadService.getProfile();
//       setProfile(data);
//     } catch (error: any) {
//       Alert.alert('Error', error.message || 'Failed to load profile');
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   useFocusEffect(
//     useCallback(() => {
//       fetchProfile();
//     }, [])
//   );

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchProfile();
//   };

//   const handleUpdateImage = async (type: 'profile' | 'cover') => {
//     const result = await ImagePicker.launchImageLibraryAsync({
//       mediaTypes: ['images'],
//       allowsEditing: true,
//       aspect: type === 'profile' ? [1, 1] : [16, 9],
//       quality: 0.7,
//     });

//     if (!result.canceled && result.assets[0]) {
//       setUploading(true);
//       try {
//         const asset = result.assets[0];
//         const res = await leadService.uploadCompanyFiles(
//           type === 'profile' ? asset : null,
//           type === 'cover' ? asset : null
//         );
        
//         if (profile && profile.company) {
//           setProfile({
//             ...profile,
//             company: {
//               ...profile.company,
//               profileImage: res.profileImage?.url || profile.company.profileImage,
//               companyLogo: res.companyLogo?.url || profile.company.companyLogo
//             }
//           });
//         }
//         Alert.alert('Success', 'Image updated successfully');
//       } catch (err: any) {
//         Alert.alert('Error', err.message || 'Failed to upload image');
//       } finally {
//         setUploading(false);
//       }
//     }
//   };

//   const copyReferralCode = async () => {
//     if (profile?.company?.referralCode) {
//       await Clipboard.setStringAsync(profile.company.referralCode);
//       Alert.alert('Copied!', 'Referral code copied to clipboard.');
//     }
//   };

//   // Handle Delete Button Click
//   const handleDeleteAccountPress = () => {
//     console.log('🗑️ Delete button pressed');
//     Alert.alert(
//       'Delete Account',
//       'Are you sure you want to delete your account? This action is permanent and cannot be undone. All your data will be lost.',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         { 
//           text: 'Yes, Delete', 
//           style: 'destructive',
//           onPress: () => {
//             console.log('🗑️ User confirmed deletion');
//             initiateDeletion();
//           }
//         }
//       ]
//     );
//   };

//   // Send OTP and Open Modal
//   const initiateDeletion = async () => {
//     console.log('📤 Sending delete OTP...');
//     setIsSendingOtp(true);
//     try {
//       const response = await leadService.sendDeleteAccountOtp();
//       console.log('✅ OTP sent successfully:', response);
//       setDeleteOtp('');
//       setDeleteModalVisible(true);
//       Alert.alert('OTP Sent', 'Please check your mobile for the verification code.');
//     } catch (error: any) {
//       console.error('❌ Failed to send OTP:', error);
//       Alert.alert('Error', error.message || 'Failed to send deletion OTP');
//     } finally {
//       setIsSendingOtp(false);
//     }
//   };

//   // Confirm Deletion with OTP
//   const confirmDeleteAccount = async () => {
//     console.log('🔐 Confirming deletion with OTP:', deleteOtp);
    
//     if (deleteOtp.length !== 4) {
//       Alert.alert('Invalid OTP', 'Please enter a valid 4-digit OTP');
//       return;
//     }

//     setIsConfirmingDelete(true);
//     try {
//       const response = await leadService.deleteAccount(deleteOtp);
//       console.log('✅ Account deleted successfully:', response);
//       setDeleteModalVisible(false);
//       Alert.alert(
//         'Account Deleted', 
//         'Your account has been successfully deleted.', 
//         [{ text: 'OK', onPress: () => logout() }]
//       );
//     } catch (error: any) {
//       console.error('❌ Deletion failed:', error);
//       Alert.alert('Deletion Failed', error.message || 'Failed to delete account. Please check your OTP.');
//     } finally {
//       setIsConfirmingDelete(false);
//     }
//   };

//   const handleCloseModal = () => {
//     if (!isConfirmingDelete) {
//       setDeleteModalVisible(false);
//       setDeleteOtp('');
//     }
//   };

//   if (loading && !profile) {
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator color="#3B82F6" size="large" />
//       </View>
//     );
//   }

//   const { company, user } = profile || {};
//   const formattedAddress = company?.principalAddress?.adr || 'No address available';

//   return (
//     <View style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.headerTitle}>Account Center</Text>
//       </View>

//       <ScrollView 
//         style={styles.content} 
//         showsVerticalScrollIndicator={false}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />}
//       >
//         {/* Hero Section */}
//         <View style={styles.heroSection}>
//           <TouchableOpacity style={styles.coverContainer} onPress={() => handleUpdateImage('cover')} activeOpacity={0.9}>
//             {company?.companyLogo ? (
//               <Image source={{ uri: company.companyLogo }} style={styles.coverImage} resizeMode="cover" />
//             ) : (
//               <View style={[styles.coverImage, styles.placeholderCover]}>
//                 <Ionicons name="image-outline" size={40} color="#555" />
//                 <Text style={styles.placeholderText}>Tap to add Cover Image</Text>
//               </View>
//             )}
//             <View style={styles.editBadgeTopRight}>
//               <Ionicons name="pencil" size={14} color="#fff" />
//             </View>
//           </TouchableOpacity>

//           <View style={styles.avatarWrapper}>
//             <TouchableOpacity onPress={() => handleUpdateImage('profile')}>
//               {company?.profileImage ? (
//                 <Image source={{ uri: company.profileImage }} style={styles.avatar} />
//               ) : (
//                 <View style={[styles.avatar, styles.placeholderAvatar]}>
//                   <Text style={styles.initials}>
//                     {company?.legalName?.substring(0, 2).toUpperCase() || 'CO'}
//                   </Text>
//                 </View>
//               )}
//               <View style={styles.editBadgeBottom}>
//                 <Ionicons name="camera" size={12} color="#fff" />
//               </View>
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* Details Section */}
//         <View style={styles.detailsSection}>
//           <Text style={styles.legalName}>{company?.legalName || 'Company Name'}</Text>
//           <Text style={styles.tradeName}>{company?.tradeName}</Text>
          
//           <View style={styles.infoCard}>
//             <View style={styles.infoRow}>
//               <Ionicons name="document-text-outline" size={18} color="#666" />
//               <View style={styles.infoTextContainer}>
//                 <Text style={styles.infoLabel}>GSTIN</Text>
//                 <Text style={styles.infoValue}>{company?.gstin || 'N/A'}</Text>
//               </View>
//             </View>
//             <View style={styles.divider} />
//             <View style={styles.infoRow}>
//               <Ionicons name="call-outline" size={18} color="#666" />
//               <View style={styles.infoTextContainer}>
//                 <Text style={styles.infoLabel}>Phone</Text>
//                 <Text style={styles.infoValue}>{user?.mobileNumber || 'N/A'}</Text>
//               </View>
//             </View>
//             <View style={styles.divider} />
//             <View style={styles.infoRow}>
//               <Ionicons name="location-outline" size={18} color="#666" />
//               <View style={styles.infoTextContainer}>
//                 <Text style={styles.infoLabel}>Address</Text>
//                 <Text style={styles.infoValue} numberOfLines={3}>{formattedAddress}</Text>
//               </View>
//             </View>
//           </View>
//         </View>

//         {/* Menu Section */}
//         <View style={styles.menuSection}>
//           <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(app)/Lead/my_lead')}>
//             <View style={[styles.menuIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
//               <Ionicons name="list" size={20} color="#3B82F6" />
//             </View>
//             <Text style={styles.menuText}>My Posted Leads</Text>
//             <Ionicons name="chevron-forward" size={20} color="#666" />
//           </TouchableOpacity>

//           <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(app)/Lead/consumed_leads')}>
//             <View style={[styles.menuIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
//               <Ionicons name="cart-outline" size={20} color="#10B981" />
//             </View>
//             <Text style={styles.menuText}>My Consumed Leads</Text>
//             <Ionicons name="chevron-forward" size={20} color="#666" />
//           </TouchableOpacity>
          
//           <TouchableOpacity style={styles.menuItem} onPress={logout}>
//             <View style={[styles.menuIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
//               <Ionicons name="log-out-outline" size={20} color="#EF4444" />
//             </View>
//             <Text style={[styles.menuText, { color: '#EF4444' }]}>Log Out</Text>
//           </TouchableOpacity>

//           {/* Delete Account Button */}
//           <TouchableOpacity 
//             style={[styles.menuItem, { borderBottomWidth: 0 }]} 
//             onPress={() => {
//               console.log('🔴 Delete Account button touched');
//               handleDeleteAccountPress();
//             }}
//             disabled={isSendingOtp}
//             activeOpacity={0.7}
//           >
//             <View style={[styles.menuIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
//               {isSendingOtp ? (
//                 <ActivityIndicator size="small" color="#EF4444" />
//               ) : (
//                 <Ionicons name="trash-outline" size={20} color="#EF4444" />
//               )}
//             </View>
//             <Text style={[styles.menuText, { color: '#EF4444' }]}>
//               {isSendingOtp ? 'Sending OTP...' : 'Delete Account'}
//             </Text>
//             {!isSendingOtp && <Ionicons name="chevron-forward" size={20} color="#EF4444" />}
//           </TouchableOpacity>
//         </View>

//         {/* Referral Section */}
//         {company?.referralCode && (
//           <View style={styles.referralContainer}>
//             <View style={styles.loveHeader}>
//               <Text style={styles.loveText}>You</Text>
//               <Ionicons name="heart" size={24} color="#EF4444" style={styles.heartIcon} />
//               <Text style={styles.loveText}>Bizzap</Text>
//             </View>
            
//             <Text style={styles.referralSubtext}>
//               Your friends are going to love us too!
//             </Text>

//             <TouchableOpacity style={styles.referralCodeBox} onPress={copyReferralCode}>
//               <Text style={styles.codeLabel}>Code:</Text>
//               <Text style={styles.referralCode}>{company.referralCode}</Text>
//               <Ionicons name="copy-outline" size={18} color="#3B82F6" />
//             </TouchableOpacity>
            
//             <Text style={styles.hintText}>Tap code to copy</Text>
//           </View>
//         )}

//         <View style={{ height: 60 }} />
//       </ScrollView>
      
//       {uploading && (
//         <View style={styles.loadingOverlay}>
//           <ActivityIndicator size="large" color="#fff" />
//           <Text style={{ color: '#fff', marginTop: 10 }}>Uploading...</Text>
//         </View>
//       )}

//       {/* Delete OTP Modal */}
//       <Modal
//         animationType="fade"
//         transparent={true}
//         visible={deleteModalVisible}
//         onRequestClose={handleCloseModal}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.warningIconContainer}>
//               <Ionicons name="warning" size={32} color="#EF4444" />
//             </View>
            
//             <Text style={styles.modalTitle}>Verify Deletion</Text>
//             <Text style={styles.modalSubtitle}>
//               An OTP has been sent to your mobile number. Enter it below to permanently delete your account.
//             </Text>

//             <TextInput
//               style={styles.otpInput}
//               placeholder="Enter 4-digit OTP"
//               placeholderTextColor="#666"
//               keyboardType="number-pad"
//               maxLength={4}
//               value={deleteOtp}
//               onChangeText={setDeleteOtp}
//               editable={!isConfirmingDelete}
//               autoFocus={true}
//             />

//             <View style={styles.modalButtons}>
//               <TouchableOpacity 
//                 style={[styles.cancelButton, isConfirmingDelete && { opacity: 0.5 }]} 
//                 onPress={handleCloseModal}
//                 disabled={isConfirmingDelete}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
              
//               <TouchableOpacity 
//                 style={[
//                   styles.deleteButton,
//                   (deleteOtp.length !== 4 || isConfirmingDelete) && { opacity: 0.5 }
//                 ]} 
//                 onPress={confirmDeleteAccount}
//                 disabled={deleteOtp.length !== 4 || isConfirmingDelete}
//               >
//                 {isConfirmingDelete ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.deleteButtonText}>Delete Forever</Text>
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#0a0a0f' },
//   center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0a0a0f' },
//   header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#1a1a2e', alignItems: 'center' },
//   headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
//   content: { flex: 1 },
  
//   heroSection: { marginBottom: 60 },
//   coverContainer: { width: '100%', height: 160, backgroundColor: '#1a1a2e' },
//   coverImage: { width: '100%', height: '100%' },
//   placeholderCover: { justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderColor: '#2a2a3e' },
//   placeholderText: { color: '#666', marginTop: 8, fontSize: 12 },
//   editBadgeTopRight: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', padding: 6, borderRadius: 20 },
//   avatarWrapper: { position: 'absolute', bottom: -50, left: width / 2 - 50, zIndex: 10 },
//   avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: '#0a0a0f' },
//   placeholderAvatar: { backgroundColor: '#2a2a3e', justifyContent: 'center', alignItems: 'center' },
//   initials: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
//   editBadgeBottom: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#3B82F6', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#0a0a0f' },

//   detailsSection: { paddingHorizontal: 20, alignItems: 'center', marginBottom: 24 },
//   legalName: { color: '#fff', fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
//   tradeName: { color: '#888', fontSize: 14, marginBottom: 20, textAlign: 'center' },
//   infoCard: { width: '100%', backgroundColor: '#1a1a2e', borderRadius: 16, padding: 16 },
//   infoRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8 },
//   infoTextContainer: { marginLeft: 12, flex: 1 },
//   infoLabel: { color: '#666', fontSize: 12, marginBottom: 2 },
//   infoValue: { color: '#ddd', fontSize: 14 },
//   divider: { height: 1, backgroundColor: '#2a2a3e', marginVertical: 4 },

//   menuSection: { marginHorizontal: 20, backgroundColor: '#1a1a2e', borderRadius: 16, paddingVertical: 4 },
//   menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#2a2a3e' },
//   menuIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
//   menuText: { flex: 1, color: '#fff', fontSize: 16, fontWeight: '500' },
  
//   referralContainer: { alignItems: 'center', marginTop: 32, marginBottom: 10, paddingHorizontal: 20 },
//   loveHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
//   loveText: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
//   heartIcon: { marginHorizontal: 8 },
//   referralSubtext: { color: '#888', fontSize: 14, textAlign: 'center' },
//   referralCodeBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a2e', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 50, borderWidth: 1, borderColor: '#333', marginTop: 20, gap: 10 },
//   codeLabel: { color: '#666', fontSize: 14, fontWeight: '500' },
//   referralCode: { color: '#3B82F6', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
//   hintText: { color: '#444', fontSize: 12, marginTop: 8 },

//   loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', zIndex: 100 },

//   modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.8)', justifyContent: 'center', alignItems: 'center', padding: 20 },
//   modalContent: { width: '100%', maxWidth: 340, backgroundColor: '#1a1a2e', borderRadius: 20, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#333' },
//   warningIconContainer: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(239, 68, 68, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
//   modalTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
//   modalSubtitle: { color: '#888', fontSize: 14, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
//   otpInput: { width: '100%', backgroundColor: '#0a0a0f', color: '#fff', fontSize: 18, textAlign: 'center', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#333', marginBottom: 24, letterSpacing: 4, fontWeight: 'bold' },
//   modalButtons: { flexDirection: 'row', gap: 12, width: '100%' },
//   cancelButton: { flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#333', alignItems: 'center' },
//   cancelButtonText: { color: '#fff', fontWeight: '600' },
//   deleteButton: { flex: 1, backgroundColor: '#EF4444', padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center', minHeight: 44 },
//   deleteButtonText: { color: '#fff', fontWeight: '600' },
// });


import React, { useState, useCallback } from 'react';
import { 
  View, Text, StyleSheet, Image, TouchableOpacity, 
  ActivityIndicator, Alert, ScrollView, Dimensions, RefreshControl,
  TextInput, KeyboardAvoidingView, Platform
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import leadService, { ProfileData } from '../../../services/leadService';
import { useAuth } from '../../../context/AuthContext';

const { width } = Dimensions.get('window');

export default function AccountsCenter() {
  const router = useRouter();
  const { logout } = useAuth();
  
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Deletion State
  const [showDeleteOtpInput, setShowDeleteOtpInput] = useState(false);
  const [deleteOtp, setDeleteOtp] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const fetchProfile = async () => {
    try {
      const data = await leadService.getProfile();
      setProfile(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfile();
  };

  const handleUpdateImage = async (type: 'profile' | 'cover') => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: type === 'profile' ? [1, 1] : [16, 9],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setUploading(true);
      try {
        const asset = result.assets[0];
        const res = await leadService.uploadCompanyFiles(
          type === 'profile' ? asset : null,
          type === 'cover' ? asset : null
        );
        
        if (profile && profile.company) {
          setProfile({
            ...profile,
            company: {
              ...profile.company,
              profileImage: res.profileImage?.url || profile.company.profileImage,
              companyLogo: res.companyLogo?.url || profile.company.companyLogo
            }
          });
        }
        Alert.alert('Success', 'Image updated successfully');
      } catch (err: any) {
        Alert.alert('Error', err.message || 'Failed to upload image');
      } finally {
        setUploading(false);
      }
    }
  };

  const copyReferralCode = async () => {
    if (profile?.company?.referralCode) {
      await Clipboard.setStringAsync(profile.company.referralCode);
      Alert.alert('Copied!', 'Referral code copied to clipboard.');
    }
  };

  // --- DELETE ACCOUNT LOGIC ---

  // 1. Send OTP immediately when button is pressed (No Pop-up)
  const initiateDeletion = async () => {
    setIsSendingOtp(true);
    try {
      await leadService.sendDeleteAccountOtp();
      setDeleteOtp('');
      setShowDeleteOtpInput(true); // Switch to Input View
      Alert.alert('OTP Sent', 'Please check your messages.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send deletion OTP');
    } finally {
      setIsSendingOtp(false);
    }
  };

  // 2. Confirm Deletion & Logout Immediately
  const confirmDeleteAccount = async () => {
    if (deleteOtp.length !== 4) {
      Alert.alert('Invalid OTP', 'Please enter a valid 4-digit OTP');
      return;
    }

    setIsConfirmingDelete(true);
    try {
      // Call API
      await leadService.deleteAccount(deleteOtp);
      
      // Alert user briefly so they know what happened
      Alert.alert('Account Deleted', 'Your account has been successfully deleted.');

      // Logout immediately (this will clear storage and redirect)
      await logout();
      
    } catch (error: any) {
      console.error('❌ Deletion failed:', error);
      Alert.alert('Deletion Failed', error.message || 'Failed to delete account.');
      setIsConfirmingDelete(false);
    }
  };

  // 3. Cancel
  const cancelDeletion = () => {
    setShowDeleteOtpInput(false);
    setDeleteOtp('');
  };

  if (loading && !profile) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#3B82F6" size="large" />
      </View>
    );
  }

  const { company, user } = profile || {};
  const formattedAddress = company?.principalAddress?.adr || 'No address available';

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Account Center</Text>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <TouchableOpacity style={styles.coverContainer} onPress={() => handleUpdateImage('cover')} activeOpacity={0.9}>
            {company?.companyLogo ? (
              <Image source={{ uri: company.companyLogo }} style={styles.coverImage} resizeMode="cover" />
            ) : (
              <View style={[styles.coverImage, styles.placeholderCover]}>
                <Ionicons name="image-outline" size={40} color="#555" />
                <Text style={styles.placeholderText}>Tap to add Cover Image</Text>
              </View>
            )}
            <View style={styles.editBadgeTopRight}>
              <Ionicons name="pencil" size={14} color="#fff" />
            </View>
          </TouchableOpacity>

          <View style={styles.avatarWrapper}>
            <TouchableOpacity onPress={() => handleUpdateImage('profile')}>
              {company?.profileImage ? (
                <Image source={{ uri: company.profileImage }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.placeholderAvatar]}>
                  <Text style={styles.initials}>
                    {company?.legalName?.substring(0, 2).toUpperCase() || 'CO'}
                  </Text>
                </View>
              )}
              <View style={styles.editBadgeBottom}>
                <Ionicons name="camera" size={12} color="#fff" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Details Section */}
        <View style={styles.detailsSection}>
          <Text style={styles.legalName}>{company?.legalName || 'Company Name'}</Text>
          <Text style={styles.tradeName}>{company?.tradeName}</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="document-text-outline" size={18} color="#666" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>GSTIN</Text>
                <Text style={styles.infoValue}>{company?.gstin || 'N/A'}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={18} color="#666" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{user?.mobileNumber || 'N/A'}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={18} color="#666" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Address</Text>
                <Text style={styles.infoValue} numberOfLines={3}>{formattedAddress}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Menu Section */}
        <View style={styles.menuSection}>
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(app)/Lead/my_lead')}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
              <Ionicons name="list" size={20} color="#3B82F6" />
            </View>
            <Text style={styles.menuText}>My Posted Leads</Text>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(app)/Lead/consumed_leads')}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
              <Ionicons name="cart-outline" size={20} color="#10B981" />
            </View>
            <Text style={styles.menuText}>My Consumed Leads</Text>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem} onPress={logout}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
              <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            </View>
            <Text style={[styles.menuText, { color: '#EF4444' }]}>Log Out</Text>
          </TouchableOpacity>

          {/* ============================================= */}
          {/* ===        DELETE ACCOUNT SECTION         === */}
          {/* ============================================= */}
          
          {!showDeleteOtpInput ? (
            // --- STATE 1: Normal Button ---
            <TouchableOpacity 
              style={[styles.menuItem, { borderBottomWidth: 0 }]} 
              onPress={initiateDeletion}
              disabled={isSendingOtp}
              activeOpacity={0.7}
            >
              <View style={[styles.menuIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
                {isSendingOtp ? (
                  <ActivityIndicator size="small" color="#EF4444" />
                ) : (
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                )}
              </View>
              <Text style={[styles.menuText, { color: '#EF4444' }]}>
                {isSendingOtp ? 'Sending OTP...' : 'Delete Account'}
              </Text>
              {!isSendingOtp && <Ionicons name="chevron-forward" size={20} color="#EF4444" />}
            </TouchableOpacity>
          ) : (
            // --- STATE 2: Inline OTP Form ---
            <View style={styles.deleteFormContainer}>
              <View style={styles.deleteHeader}>
                <Ionicons name="warning" size={24} color="#EF4444" />
                <Text style={styles.deleteWarningText}>Permanent Action</Text>
              </View>
              
              <Text style={styles.otpInstruction}>
                Enter the 4-digit OTP sent to {user?.mobileNumber} to delete your account.
              </Text>

              <TextInput
                style={styles.inlineOtpInput}
                placeholder="0 0 0 0"
                placeholderTextColor="#666"
                keyboardType="number-pad"
                maxLength={4}
                value={deleteOtp}
                onChangeText={setDeleteOtp}
                editable={!isConfirmingDelete}
                autoFocus={true}
              />

              <View style={styles.deleteActionRow}>
                <TouchableOpacity 
                  style={styles.cancelInlineButton} 
                  onPress={cancelDeletion}
                  disabled={isConfirmingDelete}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[
                    styles.confirmDeleteButton,
                    (deleteOtp.length !== 4 || isConfirmingDelete) && { opacity: 0.5 }
                  ]} 
                  onPress={confirmDeleteAccount}
                  disabled={deleteOtp.length !== 4 || isConfirmingDelete}
                >
                  {isConfirmingDelete ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.deleteButtonText}>Delete Forever</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Referral Section */}
        {company?.referralCode && (
          <View style={styles.referralContainer}>
            <View style={styles.loveHeader}>
              <Text style={styles.loveText}>You</Text>
              <Ionicons name="heart" size={24} color="#EF4444" style={styles.heartIcon} />
              <Text style={styles.loveText}>Bizzap</Text>
            </View>
            
            <Text style={styles.referralSubtext}>
              Your friends are going to love us too!
            </Text>

            <TouchableOpacity style={styles.referralCodeBox} onPress={copyReferralCode}>
              <Text style={styles.codeLabel}>Code:</Text>
              <Text style={styles.referralCode}>{company.referralCode}</Text>
              <Ionicons name="copy-outline" size={18} color="#3B82F6" />
            </TouchableOpacity>
            
            <Text style={styles.hintText}>Tap code to copy</Text>
          </View>
        )}
      </ScrollView>
      
      {uploading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{ color: '#fff', marginTop: 10 }}>Uploading...</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0a0a0f' },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#1a1a2e', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  content: { flex: 1 },
  
  heroSection: { marginBottom: 60 },
  coverContainer: { width: '100%', height: 160, backgroundColor: '#1a1a2e' },
  coverImage: { width: '100%', height: '100%' },
  placeholderCover: { justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderColor: '#2a2a3e' },
  placeholderText: { color: '#666', marginTop: 8, fontSize: 12 },
  editBadgeTopRight: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', padding: 6, borderRadius: 20 },
  avatarWrapper: { position: 'absolute', bottom: -50, left: width / 2 - 50, zIndex: 10 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: '#0a0a0f' },
  placeholderAvatar: { backgroundColor: '#2a2a3e', justifyContent: 'center', alignItems: 'center' },
  initials: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  editBadgeBottom: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#3B82F6', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#0a0a0f' },

  detailsSection: { paddingHorizontal: 20, alignItems: 'center', marginBottom: 24 },
  legalName: { color: '#fff', fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
  tradeName: { color: '#888', fontSize: 14, marginBottom: 20, textAlign: 'center' },
  infoCard: { width: '100%', backgroundColor: '#1a1a2e', borderRadius: 16, padding: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8 },
  infoTextContainer: { marginLeft: 12, flex: 1 },
  infoLabel: { color: '#666', fontSize: 12, marginBottom: 2 },
  infoValue: { color: '#ddd', fontSize: 14 },
  divider: { height: 1, backgroundColor: '#2a2a3e', marginVertical: 4 },

  menuSection: { marginHorizontal: 20, backgroundColor: '#1a1a2e', borderRadius: 16, paddingVertical: 4 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#2a2a3e' },
  menuIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  menuText: { flex: 1, color: '#fff', fontSize: 16, fontWeight: '500' },
  
  // --- NEW INLINE FORM STYLES ---
  deleteFormContainer: {
    padding: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.08)', // Slight red tint
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  deleteHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  deleteWarningText: { color: '#EF4444', fontSize: 15, fontWeight: 'bold' },
  otpInstruction: { color: '#aaa', fontSize: 13, marginBottom: 16, lineHeight: 18 },
  inlineOtpInput: { 
    backgroundColor: '#0a0a0f', 
    color: '#fff', 
    fontSize: 22, 
    paddingVertical: 12,
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: '#333', 
    marginBottom: 16, 
    textAlign: 'center', 
    letterSpacing: 6,
    fontWeight: 'bold',
    height: 50
  },
  deleteActionRow: { flexDirection: 'row', gap: 12 },
  cancelInlineButton: { 
    flex: 1, 
    paddingVertical: 12, 
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: '#444', 
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a2e'
  },
  confirmDeleteButton: { 
    flex: 1, 
    backgroundColor: '#EF4444', 
    paddingVertical: 12, 
    borderRadius: 8, 
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelButtonText: { color: '#ccc', fontWeight: '600', fontSize: 14 },
  deleteButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  referralContainer: { alignItems: 'center', marginTop: 32, marginBottom: 10, paddingHorizontal: 20 },
  loveHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  loveText: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
  heartIcon: { marginHorizontal: 8 },
  referralSubtext: { color: '#888', fontSize: 14, textAlign: 'center' },
  referralCodeBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a2e', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 50, borderWidth: 1, borderColor: '#333', marginTop: 20, gap: 10 },
  codeLabel: { color: '#666', fontSize: 14, fontWeight: '500' },
  referralCode: { color: '#3B82F6', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
  hintText: { color: '#444', fontSize: 12, marginTop: 8 },

  loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
});