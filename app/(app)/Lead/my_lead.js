import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  ActivityIndicator, Alert, Modal, TextInput, Image, 
  ScrollView, KeyboardAvoidingView, Platform 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker'; // Make sure to install: npx expo install expo-image-picker
import leadService from '../../../services/leadService';

export default function MyLeadsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'inactive'
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // --- Deactivate Modal State ---
  const [deactivateModal, setDeactivateModal] = useState({ visible: false, leadId: null });
  const [deactivateReason, setDeactivateReason] = useState('');
  
  // --- Edit Modal State ---
  const [editModal, setEditModal] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '', description: '', budget: '', quantity: '', location: '', image: null
  });
  const [saving, setSaving] = useState(false);

  // --- Fetch Data ---
  const fetchLeads = async () => {
    setLoading(true);
    try {
      const data = await leadService.getMyLeads(activeTab);
      setLeads(data || []);
    } catch (err) {
      console.error(err);
      setLeads([]); // Ensure leads is always an array
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchLeads(); }, [activeTab]);

  // --- Handlers ---

  const handleDelete = (id) => {
    Alert.alert('Delete Lead', 'Are you sure you want to delete this lead? This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await leadService.deleteLead(id);
            // Optimistic update: remove from list immediately
            setLeads(prev => prev.filter(l => l.id !== id));
            Alert.alert('Success', 'Lead deleted successfully');
          } catch (e) { 
            Alert.alert('Error', e.message || 'Failed to delete lead'); 
          }
        } 
      }
    ]);
  };

  const handleDeactivate = async () => {
    if (!deactivateReason.trim()) {
      Alert.alert('Required', 'Please enter a reason for deactivation.');
      return;
    }
    try {
      await leadService.deactivateLead(deactivateModal.leadId, { reason: deactivateReason });
      setDeactivateModal({ visible: false, leadId: null });
      setDeactivateReason('');
      fetchLeads(); // Refresh because item moves to 'inactive' tab
      Alert.alert('Success', 'Lead deactivated');
    } catch (e) { 
      Alert.alert('Error', e.message || 'Failed to deactivate'); 
    }
  };

  const handleReactivate = async (id) => {
    try {
      await leadService.toggleLeadStatus(id);
      fetchLeads(); // Refresh because item moves to 'active' tab
      Alert.alert('Success', 'Lead reactivated');
    } catch (e) { 
      Alert.alert('Error', e.message || 'Failed to reactivate'); 
    }
  };

  // --- Edit Logic ---

  const openEditModal = (lead) => {
    setEditingLead(lead);
    setEditForm({
      title: lead.title,
      description: lead.description,
      budget: lead.budget,
      quantity: lead.quantity,
      location: lead.location,
      image: null // We don't load the existing image into the picker object, just show preview
    });
    setEditModal(true);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setEditForm(prev => ({ ...prev, image: result.assets[0] }));
    }
  };

  const handleSaveEdit = async () => {
    if (!editForm.title || !editForm.description || !editForm.budget || !editForm.quantity || !editForm.location) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setSaving(true);
    try {
      const updatedLead = await leadService.updateLead(editingLead.id, editForm);
      
      // Update list locally
      setLeads(prev => prev.map(l => l.id === editingLead.id ? updatedLead : l));
      
      setEditModal(false);
      setEditingLead(null);
      Alert.alert('Success', 'Lead updated successfully');
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to update lead');
    } finally {
      setSaving(false);
    }
  };

  // --- Render ---

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: item.isActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)' }]}>
          <Text style={[styles.statusText, { color: item.isActive ? '#10B981' : '#EF4444' }]}>
            {item.isActive ? 'Active' : 'Inactive'}
          </Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
        ) : (
          <View style={[styles.cardImage, styles.placeholderImage]}>
            <Ionicons name="image-outline" size={24} color="#666" />
          </View>
        )}
        <View style={styles.cardInfo}>
           <Text style={styles.infoText}>Qty: {item.quantity}</Text>
           <Text style={styles.infoText}>Budget: {item.budget}</Text>
           <Text style={styles.dateText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
      </View>

      {!item.isActive && item.reasonForDeactivation && (
        <Text style={styles.reasonText}>Reason: {item.reasonForDeactivation}</Text>
      )}

      <View style={styles.actions}>
        {/* Edit Button */}
        <TouchableOpacity 
          style={[styles.actionBtn, { backgroundColor: '#3B82F6' }]}
          onPress={() => openEditModal(item)}
        >
          <Ionicons name="pencil" size={14} color="#fff" style={{marginRight: 4}} />
          <Text style={styles.actionBtnText}>Edit</Text>
        </TouchableOpacity>

        {/* Activate/Deactivate Button */}
        {item.isActive ? (
          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: '#F59E0B' }]}
            onPress={() => setDeactivateModal({ visible: true, leadId: item.id })}
          >
            <Text style={styles.actionBtnText}>Deactivate</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: '#10B981' }]}
            onPress={() => handleReactivate(item.id)}
          >
            <Text style={styles.actionBtnText}>Activate</Text>
          </TouchableOpacity>
        )}
        
        {/* Delete Button */}
        <TouchableOpacity 
          style={[styles.actionBtn, { backgroundColor: '#EF4444' }]}
          onPress={() => handleDelete(item.id)}
        >
          <Ionicons name="trash-outline" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Leads</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'active' && styles.activeTab]} 
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>Active</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'inactive' && styles.activeTab]} 
          onPress={() => setActiveTab('inactive')}
        >
          <Text style={[styles.tabText, activeTab === 'inactive' && styles.activeTabText]}>Inactive</Text>
        </TouchableOpacity>
      </View>

      {/* Lead List */}
      {loading ? (
        <ActivityIndicator size="large" color="#3B82F6" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={leads}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); fetchLeads(); }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No {activeTab} leads found.</Text>
            </View>
          }
        />
      )}

      {/* --- Deactivate Modal --- */}
      <Modal visible={deactivateModal.visible} transparent animationType="fade" onRequestClose={() => setDeactivateModal({visible: false, leadId: null})}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Deactivate Lead</Text>
            <Text style={styles.modalSubtitle}>Why are you deactivating this lead?</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Reason (e.g., Found supplier)"
              placeholderTextColor="#666"
              value={deactivateReason}
              onChangeText={setDeactivateReason}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setDeactivateModal({ visible: false, leadId: null })} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDeactivate} style={styles.confirmBtn}>
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* --- Edit Lead Modal --- */}
      <Modal visible={editModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setEditModal(false)}>
        <View style={styles.editModalContainer}>
          <View style={styles.editHeader}>
            <TouchableOpacity onPress={() => setEditModal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.editTitle}>Edit Lead</Text>
            <TouchableOpacity onPress={handleSaveEdit} disabled={saving}>
              {saving ? <ActivityIndicator color="#3B82F6" /> : <Text style={styles.saveText}>Save</Text>}
            </TouchableOpacity>
          </View>

          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1}}>
            <ScrollView style={styles.editForm}>
              {/* Image Picker */}
              <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                {editForm.image ? (
                  <Image source={{ uri: editForm.image.uri }} style={styles.previewImage} />
                ) : editingLead?.imageUrl ? (
                  <Image source={{ uri: editingLead.imageUrl }} style={styles.previewImage} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Ionicons name="camera-outline" size={32} color="#3B82F6" />
                    <Text style={styles.imageText}>Change Photo</Text>
                  </View>
                )}
              </TouchableOpacity>

              <Text style={styles.label}>Title</Text>
              <TextInput
                style={styles.input}
                value={editForm.title}
                onChangeText={t => setEditForm(prev => ({...prev, title: t}))}
              />

              <View style={styles.row}>
                <View style={{flex: 1, marginRight: 8}}>
                  <Text style={styles.label}>Quantity</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.quantity}
                    onChangeText={t => setEditForm(prev => ({...prev, quantity: t}))}
                  />
                </View>
                <View style={{flex: 1, marginLeft: 8}}>
                  <Text style={styles.label}>Budget</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.budget}
                    onChangeText={t => setEditForm(prev => ({...prev, budget: t}))}
                  />
                </View>
              </View>

              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.input}
                value={editForm.location}
                onChangeText={t => setEditForm(prev => ({...prev, location: t}))}
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={editForm.description}
                onChangeText={t => setEditForm(prev => ({...prev, description: t}))}
                multiline
                textAlignVertical="top"
              />
              
              <View style={{height: 40}} />
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, alignItems: 'center', paddingTop: 20 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#2a2a3e' },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  activeTab: { borderBottomWidth: 2, borderBottomColor: '#3B82F6' },
  tabText: { color: '#888', fontSize: 14 },
  activeTabText: { color: '#3B82F6', fontWeight: '600' },
  listContent: { padding: 16 },
  emptyState: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#666' },
  
  // Card
  card: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 16, marginBottom: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  cardTitle: { color: '#fff', fontSize: 16, fontWeight: '600', flex: 1, marginRight: 10 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  statusText: { fontSize: 10, fontWeight: 'bold' },
  cardBody: { flexDirection: 'row', marginBottom: 12 },
  cardImage: { width: 60, height: 60, borderRadius: 8, marginRight: 12, backgroundColor: '#2a2a3e' },
  placeholderImage: { justifyContent: 'center', alignItems: 'center' },
  cardInfo: { justifyContent: 'center', flex: 1 },
  infoText: { color: '#ccc', fontSize: 13, marginBottom: 2 },
  dateText: { color: '#666', fontSize: 11, marginTop: 4 },
  reasonText: { color: '#EF4444', fontSize: 12, marginBottom: 12, fontStyle: 'italic' },
  
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, borderTopWidth: 1, borderTopColor: '#2a2a3e', paddingTop: 12 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  actionBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  // Deactivate Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 24 },
  modalContent: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 20 },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  modalSubtitle: { color: '#aaa', fontSize: 14, marginBottom: 16 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  cancelBtn: { padding: 10 },
  cancelText: { color: '#888', fontSize: 16 },
  confirmBtn: { backgroundColor: '#3B82F6', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  confirmText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  // Edit Modal
  editModalContainer: { flex: 1, backgroundColor: '#0a0a0f' },
  editHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#1a1a2e' },
  editTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  saveText: { color: '#3B82F6', fontSize: 16, fontWeight: '600' },
  editForm: { padding: 16 },
  imagePicker: { height: 150, backgroundColor: '#1a1a2e', borderRadius: 12, overflow: 'hidden', marginBottom: 20, borderStyle: 'dashed', borderWidth: 1, borderColor: '#3B82F6' },
  imagePlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imageText: { color: '#3B82F6', marginTop: 8 },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  label: { color: '#ccc', marginBottom: 8, fontSize: 14 },
  input: { backgroundColor: '#1a1a2e', color: '#fff', padding: 14, borderRadius: 8, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a3e' },
  row: { flexDirection: 'row' },
  textArea: { height: 100 },
});