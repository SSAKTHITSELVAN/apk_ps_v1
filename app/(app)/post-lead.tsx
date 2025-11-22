import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Platform,
  Dimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import leadService from '../../services/leadService';

const { width } = Dimensions.get('window');

export default function PostLeadScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false); // New state for success view
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  
  const [form, setForm] = useState({
    title: '',
    description: '',
    budget: '',
    quantity: '',
    location: '',
  });

  const resetForm = () => {
    setForm({
      title: '',
      description: '',
      budget: '',
      quantity: '',
      location: '',
    });
    setImage(null);
    setIsSuccess(false);
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImage(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleSubmit = async () => {
    if (!form.title || !form.description || !form.budget || !form.quantity || !form.location) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('budget', form.budget);
      formData.append('quantity', form.quantity);
      formData.append('location', form.location);

      if (image) {
        const fileName = image.fileName || image.uri.split('/').pop() || `lead_${Date.now()}.jpg`;
        const fileType = image.mimeType || (image.uri.endsWith('.png') ? 'image/png' : 'image/jpeg');

        if (Platform.OS === 'web') {
          const response = await fetch(image.uri);
          const blob = await response.blob();
          const file = new File([blob], fileName, { type: fileType });
          formData.append('image', file);
        } else {
          const fileObject = {
            uri: Platform.OS === 'android' ? image.uri : image.uri.replace('file://', ''),
            type: fileType,
            name: fileName,
          };
          // @ts-ignore
          formData.append('image', fileObject);
        }
      }

      console.log('🚀 Sending Lead Data:', form);
      await leadService.postLead(formData);
      
      // Instead of Alert, switch to Success View
      setIsSuccess(true);

    } catch (error: any) {
      console.error('Post Lead Error:', error);
      Alert.alert('Error', error.message || 'Failed to post lead');
    } finally {
      setLoading(false);
    }
  };

  // ---------------- RENDER: Success View ----------------
  if (isSuccess) {
    return (
      <SafeAreaView style={[styles.container, styles.centerContent]}>
        <StatusBar barStyle="light-content" backgroundColor="#0a0a0f" />
        <View style={styles.successCard}>
          <View style={styles.iconContainer}>
            <Ionicons name="checkmark-circle" size={80} color="#10B981" />
          </View>
          <Text style={styles.successTitle}>Lead Posted!</Text>
          <Text style={styles.successMessage}>
            Your requirement has been successfully broadcasted to the network.
          </Text>

          <TouchableOpacity style={styles.primaryButton} onPress={resetForm}>
            <Ionicons name="add-circle-outline" size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Post Another Lead</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton} 
            onPress={() => router.replace('/(app)/Lead')}
          >
            <Text style={styles.secondaryButtonText}>Done, Go to Feed</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ---------------- RENDER: Form View ----------------
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0f" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post Requirement</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image.uri }} style={styles.previewImage} resizeMode="cover" />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera-outline" size={32} color="#3B82F6" />
              <Text style={styles.imageText}>Add Photo (Optional)</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="E.g., Need 1000 units of Steel Rods"
            placeholderTextColor="#666"
            value={form.title}
            onChangeText={(t) => setForm({ ...form, title: t })}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>Quantity *</Text>
            <TextInput
              style={styles.input}
              placeholder="E.g., 1000 pcs"
              placeholderTextColor="#666"
              value={form.quantity}
              onChangeText={(t) => setForm({ ...form, quantity: t })}
            />
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>Budget *</Text>
            <TextInput
              style={styles.input}
              placeholder="₹50,000"
              placeholderTextColor="#666"
              value={form.budget}
              onChangeText={(t) => setForm({ ...form, budget: t })}
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Location *</Text>
          <TextInput
            style={styles.input}
            placeholder="City, State"
            placeholderTextColor="#666"
            value={form.location}
            onChangeText={(t) => setForm({ ...form, location: t })}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your requirement details..."
            placeholderTextColor="#666"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            value={form.description}
            onChangeText={(t) => setForm({ ...form, description: t })}
          />
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
          onPress={handleSubmit} 
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>Post Lead</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  centerContent: { justifyContent: 'center', alignItems: 'center', padding: 20 },
  
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: 16, 
    borderBottomWidth: 1, 
    borderBottomColor: '#1a1a2e' 
  },
  backBtn: { padding: 4 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  content: { padding: 16 },
  
  imagePicker: { 
    height: 150, 
    backgroundColor: '#1a1a2e', 
    borderRadius: 12, 
    overflow: 'hidden', 
    marginBottom: 20, 
    borderStyle: 'dashed', 
    borderWidth: 1, 
    borderColor: '#3B82F6' 
  },
  imagePlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imageText: { color: '#3B82F6', marginTop: 8 },
  previewImage: { width: '100%', height: '100%' },
  
  formGroup: { marginBottom: 16 },
  row: { flexDirection: 'row' },
  label: { color: '#ccc', marginBottom: 8, fontSize: 14 },
  input: { 
    backgroundColor: '#1a1a2e', 
    color: '#fff', 
    padding: 14, 
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: '#2a2a3e' 
  },
  textArea: { height: 100 },
  
  submitBtn: { 
    backgroundColor: '#3B82F6', 
    padding: 16, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginTop: 10, 
    marginBottom: 40 
  },
  submitBtnDisabled: { opacity: 0.7 },
  submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  // Success View Styles
  successCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  iconContainer: {
    marginBottom: 20,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  successMessage: {
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
    alignItems: 'center',
    gap: 8,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  secondaryButton: {
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
  }
});