import React, { useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, Image, 
  ActivityIndicator, Linking, Modal, SafeAreaView, ScrollView, Dimensions 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import leadService, { ConsumptionHistoryItem, Lead } from '../../../services/leadService';

const { width } = Dimensions.get('window');

export default function ConsumedLeadsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [consumptions, setConsumptions] = useState<ConsumptionHistoryItem[]>([]);
  
  // Modal State for Company Details
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadConsumptions();
  }, []);

  const loadConsumptions = async () => {
    try {
      const data = await leadService.getConsumptions();
      setConsumptions(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCall = (mobileNumber: string) => {
    if (mobileNumber) Linking.openURL(`tel:${mobileNumber}`);
  };

  const openDetails = (lead: Lead) => {
    setSelectedLead(lead);
    setModalVisible(true);
  };

  const renderItem = ({ item }: { item: ConsumptionHistoryItem }) => {
    const lead = item.lead;
    // Prefer contactDetails from the lead, fallback to company user
    const contact = lead.contactDetails || lead.company?.user; 

    return (
      <TouchableOpacity 
        style={styles.card} 
        activeOpacity={0.8}
        onPress={() => openDetails(lead)}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.date}>{new Date(item.consumedAt).toLocaleDateString()}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.consumptionType}</Text>
          </View>
        </View>

        <Text style={styles.title}>{lead.title}</Text>
        <Text style={styles.subtitle}>Budget: {lead.budget} • Qty: {lead.quantity}</Text>

        <View style={styles.divider} />

        <View style={styles.contactSection}>
          <View style={{flex: 1}}>
            <Text style={styles.companyName} numberOfLines={1}>
              {lead.contactDetails?.companyName || lead.company?.legalName}
            </Text>
            <Text style={styles.location}>{lead.location}</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.callButton}
            onPress={() => handleCall(contact?.mobileNumber || '')}
          >
            <Ionicons name="call" size={18} color="#fff" />
            <Text style={styles.callText}>Call</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Consumed Leads</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#3B82F6" size="large" />
        </View>
      ) : (
        <FlatList
          data={consumptions}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="folder-open-outline" size={48} color="#666" />
              <Text style={styles.emptyText}>No consumed leads yet.</Text>
            </View>
          }
        />
      )}

      {/* === Company Details Modal === */}
      <Modal 
        visible={modalVisible} 
        animationType="slide" 
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Company Details</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close-circle" size={30} color="#666" />
              </TouchableOpacity>
            </View>
            
            {selectedLead && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Company Name</Text>
                  <Text style={styles.detailValue}>
                    {selectedLead.contactDetails?.companyName || selectedLead.company.legalName}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>GSTIN</Text>
                  <Text style={styles.detailValue}>
                    {selectedLead.contactDetails?.gstin || selectedLead.company.gstin}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Mobile Number</Text>
                  <Text style={styles.detailValueHighlight}>
                    {selectedLead.contactDetails?.mobileNumber || selectedLead.company.user?.mobileNumber}
                  </Text>
                </View>

                {/* Display Full Address from Company Object if available */}
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Address</Text>
                  <Text style={styles.detailValue}>
                    {selectedLead.company.principalAddress?.adr || selectedLead.location}
                  </Text>
                </View>

                {/* Call Action in Modal */}
                <TouchableOpacity 
                  style={styles.modalCallButton}
                  onPress={() => handleCall(selectedLead.contactDetails?.mobileNumber || '')}
                >
                  <Ionicons name="call" size={20} color="#fff" style={{marginRight: 8}} />
                  <Text style={styles.modalCallText}>Call Now</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#1a1a2e' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  backBtn: { padding: 4 },
  list: { padding: 16 },
  
  // Card
  card: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a3e' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  date: { color: '#888', fontSize: 12 },
  badge: { backgroundColor: 'rgba(16, 185, 129, 0.2)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  badgeText: { color: '#10B981', fontSize: 10, fontWeight: 'bold' },
  title: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 4 },
  subtitle: { color: '#aaa', fontSize: 13 },
  divider: { height: 1, backgroundColor: '#2a2a3e', marginVertical: 12 },
  contactSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  companyName: { color: '#fff', fontWeight: '500', fontSize: 14 },
  location: { color: '#666', fontSize: 12, marginTop: 2 },
  callButton: { flexDirection: 'row', backgroundColor: '#3B82F6', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, alignItems: 'center', gap: 6 },
  callText: { color: '#fff', fontWeight: '600', fontSize: 12 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#666', marginTop: 12 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1a1a2e', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  modalBody: { marginBottom: 20 },
  detailRow: { marginBottom: 16 },
  detailLabel: { color: '#888', fontSize: 12, marginBottom: 4 },
  detailValue: { color: '#fff', fontSize: 16 },
  detailValueHighlight: { color: '#3B82F6', fontSize: 18, fontWeight: 'bold' },
  modalCallButton: { backgroundColor: '#10B981', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 16, borderRadius: 12, marginTop: 10 },
  modalCallText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});