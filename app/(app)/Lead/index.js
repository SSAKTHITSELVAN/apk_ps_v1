// app/(app)/Lead/index.js

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Image, RefreshControl, ActivityIndicator, Modal, Alert, TextInput, Linking, Dimensions,
  Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../context/AuthContext'; 
import leadService from '../../../services/leadService'; 

const { width, height } = Dimensions.get('window');
const HEADER_HEIGHT = 60; 

const REPORT_REASONS = [
  { value: 'SPAM', label: 'Spam' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate Content' },
  { value: 'MISLEADING', label: 'Misleading Information' },
  { value: 'DUPLICATE', label: 'Duplicate Lead' },
  { value: 'FRAUD', label: 'Fraudulent' },
  { value: 'OTHER', label: 'Other' },
];

export default function LeadScreen() {
  const { company } = useAuth();
  
  // Animation State
  const scrollY = useRef(new Animated.Value(0)).current;
  const diffClamp = Animated.diffClamp(scrollY, 0, HEADER_HEIGHT);
  const translateY = diffClamp.interpolate({
    inputRange: [0, HEADER_HEIGHT],
    outputRange: [0, -HEADER_HEIGHT],
  });

  const [leads, setLeads] = useState([]);
  const [quota, setQuota] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Modals State
  const [consumeModal, setConsumeModal] = useState({ visible: false, lead: null });
  const [consuming, setConsuming] = useState(false);
  const [reportModal, setReportModal] = useState({ visible: false, lead: null, reason: null });
  const [reportDescription, setReportDescription] = useState('');
  const [reporting, setReporting] = useState(false);
  const [contactModal, setContactModal] = useState({ visible: false, lead: null });
  
  // Image Zoom State
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [leadsData, quotaData] = await Promise.all([
        leadService.getLeadsFeed(),
        company?.id ? leadService.getLeadQuota(company.id) : null,
      ]);
      setLeads(leadsData || []);
      if (quotaData) setQuota(quotaData);
    } catch (err) {
      console.error('Failed to fetch leads:', err);
      // Alert.alert('Error', err.message || 'Failed to load leads');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [company?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  // --- Logic Handlers ---
  
  const handleChatWithBuyer = (lead) => {
    if (lead.contactDetails) {
      setContactModal({ visible: true, lead });
      return;
    }
    setConsumeModal({ visible: true, lead });
  };

  const handleConsume = async (type) => {
    if (!consumeModal.lead) return;
    const available = type === 'FREE' 
      ? quota?.quota?.currentMonthFreeLeads || 0
      : quota?.quota?.bonusLeads || 0;
    
    if (available <= 0) {
      Alert.alert('No Leads Available', `You have no ${type.toLowerCase()} leads remaining.`);
      return;
    }

    setConsuming(true);
    try {
      const result = await leadService.consumeLead(consumeModal.lead.id, { consumptionType: type });
      setLeads(prev => prev.map(l => l.id === consumeModal.lead.id ? result.lead : l));
      setQuota(prev => prev ? {
        ...prev,
        quota: {
          ...prev.quota,
          currentMonthFreeLeads: result.remainingFreeLeads,
          bonusLeads: result.remainingBonusLeads,
          totalAvailable: result.remainingFreeLeads + result.remainingBonusLeads,
        }
      } : null);
      setConsumeModal({ visible: false, lead: null });
      setContactModal({ visible: true, lead: result.lead });
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to consume lead');
    } finally {
      setConsuming(false);
    }
  };

  const openReportModal = (lead) => {
    setReportModal({ visible: true, lead, reason: null });
    setReportDescription('');
  };

  const handleReport = async () => {
    if (!reportModal.lead || !reportModal.reason) return;
    if (reportDescription.trim().length < 10) {
      Alert.alert('Error', 'Description must be at least 10 characters long.');
      return;
    }
    setReporting(true);
    try {
      await leadService.reportLead(reportModal.lead.id, { 
        reason: reportModal.reason,
        description: reportDescription.trim()
      });
      setReportModal({ visible: false, lead: null, reason: null });
      setReportDescription('');
      Alert.alert('Reported', 'Thank you for your report.');
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to report lead');
    } finally {
      setReporting(false);
    }
  };

  const handleCall = (phoneNumber) => {
    const phoneUrl = `tel:${phoneNumber}`;
    Linking.canOpenURL(phoneUrl).then((supported) => {
      if (supported) Linking.openURL(phoneUrl);
    });
  };

  const handleImageClick = (imageUrl) => {
    if (imageUrl) {
      setSelectedImage(imageUrl);
      setImageViewerVisible(true);
    }
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const time = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    if (isToday) return `${time} Today`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // --- Render ---

  const freeLeads = quota?.quota?.currentMonthFreeLeads || 0;
  const totalLeads = quota?.quota?.monthlyFreeLeads || 10;
  const usedLeads = totalLeads - freeLeads;
  const progressPercent = (freeLeads / totalLeads) * 100;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Animated Header */}
      <Animated.View style={[styles.animatedHeader, { transform: [{ translateY }], zIndex: 100 }]}>
        <Text style={styles.headerTitle}>Bizzap</Text>
      </Animated.View>

      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingTop: HEADER_HEIGHT + 16 }]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            tintColor="#3B82F6" 
            progressViewOffset={HEADER_HEIGHT}
          />
        }
      >
        {/* Quota Card */}
        <View style={styles.quotaCard}>
          <View style={styles.quotaHeader}>
            <Text style={styles.quotaText}>{freeLeads} leads available out of {totalLeads} leads</Text>
            <Text style={styles.quotaCount}>{usedLeads}/{totalLeads}</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
          </View>
        </View>

        {/* Leads List */}
        {leads.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="briefcase-outline" size={64} color="#4C1D95" />
            <Text style={styles.emptyTitle}>No Leads Available</Text>
          </View>
        ) : (
          leads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              onChat={() => handleChatWithBuyer(lead)}
              onReport={() => openReportModal(lead)}
              onImageClick={() => handleImageClick(lead.imageUrl)}
              formatTime={formatTime}
            />
          ))
        )}
      </Animated.ScrollView>

      {/* --- Modals --- */}
      
      {/* Image Zoom Modal */}
      <Modal visible={imageViewerVisible} transparent={true} animationType="fade" onRequestClose={() => setImageViewerVisible(false)}>
        <View style={styles.imageModalOverlay}>
          <TouchableOpacity style={styles.imageCloseButton} onPress={() => setImageViewerVisible(false)}>
            <Ionicons name="close-circle" size={40} color="#fff" />
          </TouchableOpacity>
          {selectedImage && (
            <Image source={{ uri: selectedImage }} style={styles.fullScreenImage} resizeMode="contain" />
          )}
        </View>
      </Modal>

      {/* Consume Modal */}
      <Modal visible={consumeModal.visible} transparent animationType="fade" onRequestClose={() => setConsumeModal({ visible: false, lead: null })}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Contact Buyer</Text>
            <Text style={styles.modalSubtitle}>Use a credit to view contact details</Text>
            
            <TouchableOpacity
              style={[styles.consumeOption, (quota?.quota?.currentMonthFreeLeads || 0) <= 0 && styles.disabledOption]}
              onPress={() => handleConsume('FREE')}
              disabled={consuming || (quota?.quota?.currentMonthFreeLeads || 0) <= 0}
            >
              <Ionicons name="gift-outline" size={24} color="#10B981" />
              <View style={{flex: 1, marginLeft: 12}}>
                <Text style={styles.consumeOptionTitle}>Free Lead</Text>
                <Text style={styles.consumeOptionCount}>{quota?.quota?.currentMonthFreeLeads || 0} remaining</Text>
              </View>
              {consuming ? <ActivityIndicator color="#10B981" /> : <Ionicons name="chevron-forward" size={20} color="#666" />}
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelButton} onPress={() => setConsumeModal({ visible: false, lead: null })}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Contact Details Modal */}
      <Modal visible={contactModal.visible} transparent animationType="fade" onRequestClose={() => setContactModal({ visible: false, lead: null })}>
        <View style={styles.modalOverlay}>
          <View style={styles.contactModalContent}>
            <TouchableOpacity style={styles.closeButton} onPress={() => setContactModal({ visible: false, lead: null })}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
            
            <View style={styles.contactHeader}>
              <Ionicons name="person-circle" size={60} color="#3B82F6" />
              <Text style={styles.contactTitle}>Buyer Details</Text>
            </View>

            {contactModal.lead?.contactDetails && (
              <View style={styles.contactDetails}>
                 <Text style={styles.contactValue}>{contactModal.lead.contactDetails.companyName}</Text>
                 <Text style={styles.contactLabel}>{contactModal.lead.contactDetails.mobileNumber}</Text>
                 
                 <TouchableOpacity 
                  style={styles.callButton} 
                  onPress={() => handleCall(contactModal.lead.contactDetails.mobileNumber)}
                >
                  <Ionicons name="call" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.callButtonText}>Call Now</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Report Modal */}
      <Modal visible={reportModal.visible} transparent animationType="fade" onRequestClose={() => setReportModal({ visible: false, lead: null, reason: null })}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Report Lead</Text>
            {!reportModal.reason ? (
               REPORT_REASONS.map((reason) => (
                  <TouchableOpacity key={reason.value} style={styles.reportOption} onPress={() => setReportModal(prev => ({ ...prev, reason: reason.value }))}>
                    <Text style={styles.reportOptionText}>{reason.label}</Text>
                  </TouchableOpacity>
                ))
            ) : (
              <>
                <TextInput
                  style={styles.reportInput}
                  placeholder="Describe the issue..."
                  placeholderTextColor="#666"
                  value={reportDescription}
                  onChangeText={setReportDescription}
                  multiline
                />
                <TouchableOpacity
                  style={styles.submitReportButton}
                  onPress={handleReport}
                  disabled={reporting}
                >
                  {reporting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitReportText}>Submit</Text>}
                </TouchableOpacity>
              </>
            )}
            <TouchableOpacity style={styles.cancelButton} onPress={() => setReportModal({ visible: false, lead: null, reason: null })}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// --- Lead Card Component ---
const LeadCard = ({ lead, onChat, onReport, onImageClick, formatTime }) => {
  const extractMaterial = (desc) => {
    if (desc?.toLowerCase().includes('cotton')) return '100% cotton';
    if (desc?.toLowerCase().includes('steel')) return 'Steel';
    return 'Various';
  };
  const locationCity = lead.location?.split(',')[0] || 'Unknown';

  return (
    <View style={styles.leadCard}>
      {/* Top: Title and Report (Replaced Share) */}
      <View style={styles.cardTopRow}>
        <Text style={styles.leadTitle}>{lead.title}</Text>
        <TouchableOpacity style={styles.iconContainer} onPress={onReport}>
           <Ionicons name="flag-outline" size={18} color="#6B7280" /> 
        </TouchableOpacity>
      </View>

      {/* Location/Time */}
      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons name="location-outline" size={14} color="#10B981" />
          <Text style={styles.metaText}>{locationCity}, {lead.location?.split(',')[1]?.trim() || ''}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color="#10B981" />
          <Text style={styles.metaText}>{formatTime(lead.createdAt)}</Text>
        </View>
      </View>

      {/* Middle: Image and Stats */}
      <View style={styles.contentRow}>
        <TouchableOpacity onPress={onImageClick} activeOpacity={0.8}>
          {lead.imageUrl ? (
            <Image source={{ uri: lead.imageUrl }} style={styles.avatarImage} />
          ) : (
            <View style={[styles.avatarImage, styles.placeholderAvatar]}>
              <Ionicons name="shirt-outline" size={24} color="#666" />
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.statsGrid}>
          <View style={styles.statCol}>
            <Text style={styles.statLabel}>Quantity</Text>
            <Text style={styles.statValue}>{lead.quantity || 'N/A'}</Text>
          </View>
          <View style={styles.verticalDivider} />
          <View style={styles.statCol}>
            <Text style={styles.statLabel}>Budget</Text>
            <Text style={styles.statValue}>{lead.budget?.replace(/ - .*/, '') || 'N/A'}</Text>
          </View>
          <View style={styles.verticalDivider} />
          <View style={styles.statCol}>
            <Text style={styles.statLabel}>Material</Text>
            <Text style={styles.statValue}>{extractMaterial(lead.description)}</Text>
          </View>
        </View>
      </View>

      {/* Button */}
      <TouchableOpacity style={styles.chatButton} onPress={onChat} activeOpacity={0.9}>
        <Text style={styles.chatButtonText}>
          {lead.contactDetails ? 'View Contact' : 'Chat with Buyer'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0a0a0f' },
  scrollView: { flex: 1 },
  content: { padding: 16, paddingBottom: 100 },
  
  // Animated Header Styles
  animatedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: HEADER_HEIGHT,
    backgroundColor: '#0a0a0f',
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderBottomWidth: 1, 
    borderBottomColor: '#1a1a2e',
    zIndex: 100,
    elevation: 3,
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#3B82F6' },

  // Quota Card
  quotaCard: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 16, marginBottom: 16 },
  quotaHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  quotaText: { color: '#ccc', fontSize: 14 },
  quotaCount: { color: '#fff', fontWeight: 'bold' },
  progressBar: { height: 8, backgroundColor: '#2a2a3e', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#10B981', borderRadius: 4 },
  
  // Lead Card Styles
  leadCard: { 
    backgroundColor: '#0F1014', borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a3e'
  },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  leadTitle: { flex: 1, fontSize: 17, fontWeight: 'bold', color: '#fff', marginRight: 10 },
  iconContainer: { backgroundColor: '#1F2128', padding: 6, borderRadius: 8 },
  metaRow: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: '#6B7280', fontSize: 13 },
  contentRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatarImage: { width: 55, height: 55, borderRadius: 27.5, marginRight: 16, borderWidth: 1, borderColor: '#333' },
  placeholderAvatar: { backgroundColor: '#1F2128', justifyContent: 'center', alignItems: 'center' },
  statsGrid: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statCol: { alignItems: 'center', flex: 1 },
  statLabel: { fontSize: 12, color: '#8D9BB5', marginBottom: 4 },
  statValue: { fontSize: 14, color: '#fff', fontWeight: '500', textAlign: 'center' },
  verticalDivider: { width: 1, height: 30, backgroundColor: '#333' },
  chatButton: { backgroundColor: '#0055FF', borderRadius: 8, paddingVertical: 14, alignItems: 'center' },
  chatButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  // Empty State
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginTop: 16 },

  // Image Zoom Modal
  imageModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center', alignItems: 'center' },
  fullScreenImage: { width: width, height: height * 0.8 },
  imageCloseButton: { position: 'absolute', top: 50, right: 20, zIndex: 10 },

  // Common Modals
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#1a1a2e', borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  modalSubtitle: { fontSize: 14, color: '#888', marginBottom: 20 },
  consumeOption: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#2a2a3e', borderRadius: 12, padding: 16, marginBottom: 12 },
  consumeOptionTitle: { fontSize: 16, fontWeight: '600', color: '#fff' },
  consumeOptionCount: { fontSize: 12, color: '#888', marginTop: 2 },
  cancelButton: { marginTop: 12, paddingVertical: 14, alignItems: 'center' },
  cancelButtonText: { color: '#3B82F6', fontSize: 16, fontWeight: '600' },
  
  reportOption: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#2a2a3e' },
  reportOptionText: { fontSize: 16, color: '#fff' },
  reportInput: { backgroundColor: '#2a2a3e', borderRadius: 12, padding: 14, color: '#fff', fontSize: 15, minHeight: 100, marginBottom: 16 },
  submitReportButton: { backgroundColor: '#EF4444', borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  submitReportText: { color: '#fff', fontWeight: '600' },

  contactModalContent: { backgroundColor: '#1a1a2e', borderRadius: 20, padding: 24, width: '100%', alignItems: 'center' },
  closeButton: { position: 'absolute', top: 16, right: 16 },
  contactHeader: { alignItems: 'center', marginBottom: 20 },
  contactTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginTop: 10 },
  contactDetails: { width: '100%', alignItems: 'center' },
  contactValue: { fontSize: 18, color: '#fff', fontWeight: 'bold', marginBottom: 4 },
  contactLabel: { fontSize: 14, color: '#aaa', marginBottom: 20 },
  callButton: { backgroundColor: '#10B981', borderRadius: 12, width: '100%', paddingVertical: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  callButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});