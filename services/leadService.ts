// // services/leadService.ts

// import { apiClient } from './apiClient';
// import { Platform } from 'react-native';

// // ==================== Interfaces ====================

// export interface User {
//   id: string;
//   mobileNumber: string;
//   isVerified: boolean;
//   isActive?: boolean;
//   createdAt: string;
// }

// export interface LeadCompany {
//   id: string;
//   gstin: string;
//   legalName: string;
//   tradeName: string;
//   status: string;
//   registrationDate: string;
//   businessType: string;
//   constitutionOfBusiness: string;
//   natureOfBusinessActivity: string[];
//   principalAddress: {
//     adr: string;
//     addr: {
//       flno: string;
//       lg: string;
//       loc: string;
//       pncd: string;
//       bnm: string;
//       city: string;
//       lt: string;
//       stcd: string;
//       bno: string;
//       dst: string;
//       st: string;
//     };
//   };
//   additionalAddresses: any[];
//   referralCode: string;
//   // Handle variations in API responses (profile vs feed)
//   profileImage: string | null; 
//   companyLogo: string | null;
//   profileImageUrl?: string | null; 
//   companyLogoUrl?: string | null;
//   user?: User; 
// }

// export interface ProfileData {
//   user: User;
//   company: LeadCompany;
// }

// export interface ContactDetails {
//   mobileNumber: string;
//   companyName: string;
//   gstin: string;
// }

// export interface Lead {
//   id: string;
//   title: string;
//   description: string;
//   budget: string;
//   quantity: string;
//   location: string;
//   isActive: boolean;
//   reasonForDeactivation: string | null;
//   viewCount: number;
//   consumptionCount: number;
//   isDeleted: boolean;
//   createdAt: string;
//   updatedAt: string;
//   companyId: string;
//   imageUrl: string | null;
//   imageName: string | null;
//   imageSize: number | null;
//   imageMimeType: string | null;
//   company: LeadCompany;
//   contactDetails?: ContactDetails;
// }

// export interface LeadQuota {
//   companyId: string;
//   quota: {
//     monthlyFreeLeads: number;
//     currentMonthFreeLeads: number;
//     bonusLeads: number;
//     totalAvailable: number;
//   };
// }

// export type ConsumptionType = 'FREE' | 'BONUS';

// export interface ConsumeLeadPayload {
//   consumptionType: ConsumptionType;
//   notes?: string;
// }

// export interface ConsumeLeadResponse {
//   lead: Lead;
//   remainingFreeLeads: number;
//   remainingBonusLeads: number;
//   consumptionType: ConsumptionType;
// }

// export interface ConsumptionHistoryItem {
//   id: string;
//   consumptionType: ConsumptionType;
//   notes: string | null;
//   consumedAt: string;
//   lead: Lead;
// }

// export interface CreateLeadPayload {
//   title: string;
//   description: string;
//   budget: string;
//   quantity: string;
//   location: string;
//   image?: any; // ImagePicker Asset
// }

// export interface UpdateLeadPayload extends CreateLeadPayload {
//   // Same structure as Create, image is optional
// }

// export interface ReportLeadPayload {
//   reason: string;
//   description: string;
// }

// // ==================== Helper Functions ====================

// /**
//  * Convert blob URI to File object for web platform
//  */
// const uriToFile = async (uri: string, fileName: string, mimeType: string): Promise<File | null> => {
//   try {
//     if (Platform.OS === 'web') {
//       const response = await fetch(uri);
//       const blob = await response.blob();
//       return new File([blob], fileName, { type: mimeType });
//     }
//     return null;
//   } catch (error) {
//     console.error('Error converting URI to File:', error);
//     return null;
//   }
// };

// /**
//  * Prepare image for FormData with platform-specific handling
//  */
// const prepareImageForUpload = async (
//   asset: any,
//   fieldName: string,
//   formData: FormData
// ): Promise<void> => {
//   const fileName = asset.fileName || asset.uri?.split('/').pop() || `${fieldName}_${Date.now()}.jpg`;
//   const fileType = asset.mimeType || asset.type || 'image/jpeg';

//   console.log(`📤 Preparing ${fieldName} for upload:`, {
//     fileName,
//     fileType,
//     platform: Platform.OS,
//   });

//   if (Platform.OS === 'web') {
//     const file = await uriToFile(asset.uri, fileName, fileType);
//     if (!file) {
//       throw new Error(`Failed to convert ${fieldName} to file`);
//     }
//     formData.append(fieldName, file);
//   } else {
//     const fileObject: any = {
//       uri: asset.uri,
//       type: fileType,
//       name: fileName,
//     };
//     // @ts-ignore - React Native FormData accepts this format
//     formData.append(fieldName, fileObject);
//   }
// };

// // ==================== API Functions ====================

// /**
//  * Get Profile (User + Company)
//  * Endpoint: /auth/profile
//  */
// export const getProfile = async (): Promise<ProfileData> => {
//   const endpoint = '/auth/profile';
//   const response = await apiClient.get<ProfileData>(endpoint, true);
//   if (!response.status) throw new Error(response.message || 'Failed to fetch profile.');
//   return response.data;
// };

// /**
//  * Get leads feed (Marketplace)
//  */
// export const getLeadsFeed = async (): Promise<Lead[]> => {
//   const endpoint = '/leads/feed';
//   const response = await apiClient.get<Lead[]>(endpoint, true);
//   if (!response.status) throw new Error(response.message || 'Failed to fetch leads.');
//   return response.data;
// };

// /**
//  * Get lead quota
//  */
// export const getLeadQuota = async (companyId: string): Promise<LeadQuota> => {
//   const endpoint = `/leads/quota/${companyId}`;
//   const response = await apiClient.get<LeadQuota>(endpoint, true);
//   if (!response.status) throw new Error(response.message || 'Failed to fetch lead quota.');
//   return response.data;
// };

// /**
//  * Consume a lead
//  */
// export const consumeLead = async (leadId: string, payload: ConsumeLeadPayload): Promise<ConsumeLeadResponse> => {
//   const endpoint = `/leads/${leadId}/consume`;
//   const response = await apiClient.post<ConsumeLeadResponse>(endpoint, payload, true);
//   if (!response.status) throw new Error(response.message || 'Failed to consume lead.');
//   return response.data;
// };

// /**
//  * Get Consumption History
//  */
// export const getConsumptions = async (): Promise<ConsumptionHistoryItem[]> => {
//   const endpoint = '/leads/my-consumptions';
//   const response = await apiClient.get<ConsumptionHistoryItem[]>(endpoint, true);
//   if (!response.status) throw new Error(response.message || 'Failed to fetch consumption history.');
//   return response.data;
// };

// /**
//  * Report a lead
//  */
// export const reportLead = async (leadId: string, payload: ReportLeadPayload) => {
//   const endpoint = `/leads/${leadId}/report`;
//   const response = await apiClient.post(endpoint, payload, true);
//   if (!response.status) throw new Error(response.message || 'Failed to report lead.');
//   return response.data;
// };

// /**
//  * Post a new lead (Multipart)
//  * Accepts a FormData object directly
//  */
// export const postLead = async (formData: FormData) => {
//   const endpoint = '/leads';
  
//   console.log('📤 Posting new lead...');
//   console.log('FormData entries:');
//   // @ts-ignore - FormData entries() exists in React Native
//   for (let pair of formData.entries()) {
//     console.log(`  ${pair[0]}:`, pair[1]);
//   }
  
//   const response = await apiClient.upload(endpoint, formData, true);
  
//   console.log('📥 Post lead response:', response);
  
//   if (!response.status) throw new Error(response.message || 'Failed to post lead.');
//   return response.data;
// };

// /**
//  * Update an existing lead (Multipart)
//  */
// export const updateLead = async (leadId: string, payload: UpdateLeadPayload) => {
//   const formData = new FormData();
//   formData.append('title', payload.title);
//   formData.append('description', payload.description);
//   formData.append('budget', payload.budget);
//   formData.append('quantity', payload.quantity);
//   formData.append('location', payload.location);

//   if (payload.image) {
//     await prepareImageForUpload(payload.image, 'image', formData);
//   }

//   const endpoint = `/leads/${leadId}`;
  
//   console.log('📤 Updating lead...');
//   console.log('FormData entries:');
//   // @ts-ignore - FormData entries() exists in React Native
//   for (let pair of formData.entries()) {
//     console.log(`  ${pair[0]}:`, pair[1]);
//   }
  
//   const response = await apiClient.uploadPatch(endpoint, formData, true);
  
//   if (!response.status) throw new Error(response.message || 'Failed to update lead.');
//   return response.data;
// };

// /**
//  * Get My Leads
//  */
// export const getMyLeads = async (status: 'active' | 'inactive') => {
//   const endpoint = `/leads/my-leads/${status}`;
//   const response = await apiClient.get(endpoint, true);
//   if (!response.status) throw new Error(response.message || `Failed to fetch ${status} leads.`);
//   return response.data;
// };

// /**
//  * Delete a lead
//  */
// export const deleteLead = async (leadId: string) => {
//   const endpoint = `/leads/${leadId}`;
//   const response = await apiClient.delete(endpoint, true);
//   if (!response.status) throw new Error(response.message || 'Failed to delete lead.');
//   return response.data;
// };

// /**
//  * Deactivate a lead
//  */
// export const deactivateLead = async (leadId: string, payload: { reason: string }) => {
//   const endpoint = `/leads/${leadId}/deactivate`;
//   const response = await apiClient.patch(endpoint, payload, true);
//   if (!response.status) throw new Error(response.message || 'Failed to deactivate lead.');
//   return response.data;
// };

// /**
//  * Toggle Lead Status
//  */
// export const toggleLeadStatus = async (leadId: string) => {
//   const endpoint = `/leads/${leadId}/toggle-status`;
//   const response = await apiClient.patch(endpoint, {}, true);
//   if (!response.status) throw new Error(response.message || 'Failed to toggle lead status.');
//   return response.data;
// };

// /**
//  * Upload Company Files (Multipart)
//  * Supports profileImage and/or companyLogo with platform-specific handling
//  */
// export const uploadCompanyFiles = async (profileImage?: any, companyLogo?: any) => {
//   const formData = new FormData();
  
//   console.log('📤 Uploading company files...', {
//     hasProfileImage: !!profileImage,
//     hasCompanyLogo: !!companyLogo,
//     platform: Platform.OS,
//   });
  
//   if (profileImage) {
//     await prepareImageForUpload(profileImage, 'profileImage', formData);
//   }
  
//   if (companyLogo) {
//     await prepareImageForUpload(companyLogo, 'companyLogo', formData);
//   }
  
//   const endpoint = '/company/upload-files';
  
//   console.log('FormData entries:');
//   // @ts-ignore - FormData entries() exists in React Native
//   for (let pair of formData.entries()) {
//     console.log(`  ${pair[0]}:`, pair[1]);
//   }
  
//   const response = await apiClient.upload(endpoint, formData, true);
  
//   console.log('📥 Upload response:', response);
  
//   if (!response.status) throw new Error(response.message || 'Failed to upload files.');
//   return response.data;
// };

// // ==================== Export ====================

// const leadService = {
//   getProfile,
//   getLeadsFeed,
//   getLeadQuota,
//   consumeLead,
//   getConsumptions,
//   reportLead,
//   postLead,
//   updateLead,
//   getMyLeads,
//   deleteLead,
//   deactivateLead,
//   toggleLeadStatus,
//   uploadCompanyFiles,
// };

// export default leadService;


// services/leadService.ts

import { apiClient } from './apiClient';
import { Platform } from 'react-native';

// ==================== Interfaces ====================

export interface User {
  id: string;
  mobileNumber: string;
  isVerified: boolean;
  isActive?: boolean;
  createdAt: string;
}

export interface LeadCompany {
  id: string;
  gstin: string;
  legalName: string;
  tradeName: string;
  status: string;
  registrationDate: string;
  businessType: string;
  constitutionOfBusiness: string;
  natureOfBusinessActivity: string[];
  principalAddress: {
    adr: string;
    addr: {
      flno: string;
      lg: string;
      loc: string;
      pncd: string;
      bnm: string;
      city: string;
      lt: string;
      stcd: string;
      bno: string;
      dst: string;
      st: string;
    };
  };
  additionalAddresses: any[];
  referralCode: string;
  profileImage: string | null; 
  companyLogo: string | null;
  profileImageUrl?: string | null; 
  companyLogoUrl?: string | null;
  user?: User; 
}

export interface ProfileData {
  user: User;
  company: LeadCompany;
}

export interface ContactDetails {
  mobileNumber: string;
  companyName: string;
  gstin: string;
}

export interface Lead {
  id: string;
  title: string;
  description: string;
  budget: string;
  quantity: string;
  location: string;
  isActive: boolean;
  reasonForDeactivation: string | null;
  viewCount: number;
  consumptionCount: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  companyId: string;
  imageUrl: string | null;
  imageName: string | null;
  imageSize: number | null;
  imageMimeType: string | null;
  company: LeadCompany;
  contactDetails?: ContactDetails;
}

export interface LeadQuota {
  companyId: string;
  quota: {
    monthlyFreeLeads: number;
    currentMonthFreeLeads: number;
    bonusLeads: number;
    totalAvailable: number;
  };
}

export type ConsumptionType = 'FREE' | 'BONUS';

export interface ConsumeLeadPayload {
  consumptionType: ConsumptionType;
  notes?: string;
}

export interface ConsumeLeadResponse {
  lead: Lead;
  remainingFreeLeads: number;
  remainingBonusLeads: number;
  consumptionType: ConsumptionType;
}

export interface ConsumptionHistoryItem {
  id: string;
  consumptionType: ConsumptionType;
  notes: string | null;
  consumedAt: string;
  lead: Lead;
}

export interface CreateLeadPayload {
  title: string;
  description: string;
  budget: string;
  quantity: string;
  location: string;
  image?: any;
}

export interface UpdateLeadPayload extends CreateLeadPayload {}

export interface ReportLeadPayload {
  reason: string;
  description: string;
}

// ==================== Helper Functions ====================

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

const prepareImageForUpload = async (
  asset: any,
  fieldName: string,
  formData: FormData
): Promise<void> => {
  const fileName = asset.fileName || asset.uri?.split('/').pop() || `${fieldName}_${Date.now()}.jpg`;
  const fileType = asset.mimeType || asset.type || 'image/jpeg';

  if (Platform.OS === 'web') {
    const file = await uriToFile(asset.uri, fileName, fileType);
    if (!file) throw new Error(`Failed to convert ${fieldName} to file`);
    formData.append(fieldName, file);
  } else {
    const fileObject: any = { uri: asset.uri, type: fileType, name: fileName };
    formData.append(fieldName, fileObject);
  }
};

// ==================== API Functions ====================

export const getProfile = async (): Promise<ProfileData> => {
  const response = await apiClient.get<ProfileData>('/auth/profile', true);
  if (!response.status) throw new Error(response.message || 'Failed to fetch profile.');
  return response.data;
};

export const getLeadsFeed = async (): Promise<Lead[]> => {
  const response = await apiClient.get<Lead[]>('/leads/feed', true);
  if (!response.status) throw new Error(response.message || 'Failed to fetch leads.');
  return response.data;
};

export const getLeadQuota = async (companyId: string): Promise<LeadQuota> => {
  const response = await apiClient.get<LeadQuota>(`/leads/quota/${companyId}`, true);
  if (!response.status) throw new Error(response.message || 'Failed to fetch lead quota.');
  return response.data;
};

export const consumeLead = async (leadId: string, payload: ConsumeLeadPayload): Promise<ConsumeLeadResponse> => {
  const response = await apiClient.post<ConsumeLeadResponse>(`/leads/${leadId}/consume`, payload, true);
  if (!response.status) throw new Error(response.message || 'Failed to consume lead.');
  return response.data;
};

export const getConsumptions = async (): Promise<ConsumptionHistoryItem[]> => {
  const response = await apiClient.get<ConsumptionHistoryItem[]>('/leads/my-consumptions', true);
  if (!response.status) throw new Error(response.message || 'Failed to fetch consumption history.');
  return response.data;
};

export const reportLead = async (leadId: string, payload: ReportLeadPayload) => {
  const response = await apiClient.post(`/leads/${leadId}/report`, payload, true);
  if (!response.status) throw new Error(response.message || 'Failed to report lead.');
  return response.data;
};

export const postLead = async (formData: FormData) => {
  const response = await apiClient.upload('/leads', formData, true);
  if (!response.status) throw new Error(response.message || 'Failed to post lead.');
  return response.data;
};

export const updateLead = async (leadId: string, payload: UpdateLeadPayload) => {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('description', payload.description);
  formData.append('budget', payload.budget);
  formData.append('quantity', payload.quantity);
  formData.append('location', payload.location);

  if (payload.image) {
    await prepareImageForUpload(payload.image, 'image', formData);
  }

  const response = await apiClient.uploadPatch(`/leads/${leadId}`, formData, true);
  if (!response.status) throw new Error(response.message || 'Failed to update lead.');
  return response.data;
};

export const getMyLeads = async (status: 'active' | 'inactive') => {
  const response = await apiClient.get(`/leads/my-leads/${status}`, true);
  if (!response.status) throw new Error(response.message || `Failed to fetch ${status} leads.`);
  return response.data;
};

export const deleteLead = async (leadId: string) => {
  const response = await apiClient.delete(`/leads/${leadId}`, undefined, true);
  if (!response.status) throw new Error(response.message || 'Failed to delete lead.');
  return response.data;
};

export const deactivateLead = async (leadId: string, payload: { reason: string }) => {
  const response = await apiClient.patch(`/leads/${leadId}/deactivate`, payload, true);
  if (!response.status) throw new Error(response.message || 'Failed to deactivate lead.');
  return response.data;
};

export const toggleLeadStatus = async (leadId: string) => {
  const response = await apiClient.patch(`/leads/${leadId}/toggle-status`, {}, true);
  if (!response.status) throw new Error(response.message || 'Failed to toggle lead status.');
  return response.data;
};

export const uploadCompanyFiles = async (profileImage?: any, companyLogo?: any) => {
  const formData = new FormData();
  
  if (profileImage) {
    await prepareImageForUpload(profileImage, 'profileImage', formData);
  }
  
  if (companyLogo) {
    await prepareImageForUpload(companyLogo, 'companyLogo', formData);
  }
  
  const response = await apiClient.upload('/company/upload-files', formData, true);
  if (!response.status) throw new Error(response.message || 'Failed to upload files.');
  return response.data;
};

// ==================== Account Deletion Methods ====================

export const sendDeleteAccountOtp = async () => {
  const response = await apiClient.post('/auth/send-delete-otp', {}, true);
  if (!response.status) throw new Error(response.message || 'Failed to send deletion OTP.');
  return response.data;
};

export const deleteAccount = async (otp: string) => {
  const response = await apiClient.delete('/auth/delete-account', { otp }, true);
  if (!response.status) throw new Error(response.message || 'Failed to delete account.');
  return response.data;
};

// ==================== Export ====================

const leadService = {
  getProfile,
  getLeadsFeed,
  getLeadQuota,
  consumeLead,
  getConsumptions,
  reportLead,
  postLead,
  updateLead,
  getMyLeads,
  deleteLead,
  deactivateLead,
  toggleLeadStatus,
  uploadCompanyFiles,
  sendDeleteAccountOtp,
  deleteAccount,
};

export default leadService;