// services/loginService.ts

import { apiClient, ApiResponse } from './apiClient';

// ==================== Auth & Company Types ====================

export interface OtpResponse {
  mobileNumber: string;
  expiresIn: string;
}

export interface User {
  id: string;
  mobileNumber: string;
  isVerified: boolean;
}

export interface Company {
  id: string;
  gstin: string;
  legalName: string;
  tradeName: string;
  status: string;
  registrationDate: string;
  businessType: string;
  constitutionOfBusiness: string;
  natureOfBusinessActivity: string[];
  centerJurisdiction: string;
  stateJurisdiction: string;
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
  profileImage: string | null;
  companyLogo: {
    key: string;
    url: string;
    size: number;
    mimeType: string;
  } | null;
  referralCode: string;
  monthlyFreeLeads: number;
  bonusLeads: number;
  currentMonthFreeLeads: number;
  lastLeadResetDate: string;
  referredByCompanyId: string | null;
  referredBy?: {
    id: string;
    legalName: string;
    referralCode: string;
  } | null;
  user: User;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
  company: Company | null;
  isNewUser: boolean;
}

export interface GSTData {
  gstin: string;
  lgnm: string;
  tradeNam: string;
  stj: string;
  cd: string;
  sts: 'Active' | 'Cancelled';
  nba: string[];
  pradr: {
    addr: {
      stcd: string;
      loc: string;
      pncd: string;
      st: string;
      city: string;
      dst: string;
      bno: string;
      bnm: string;
      flno: string;
      lt: string;
      lg: string;
    };
    adr: string;
  };
  ctb: string;
  rgdt: string;
}

export interface CompanyCreationPayload {
  gstin: string;
  referralCode?: string;
}

export interface CreateCompanyResponse {
  status: boolean;
  message: string;
  data: Company;
  timestamp: string;
}

export interface UploadCompanyFilesResponse {
  company: Company;
}

// ==================== API Call Functions ====================

/**
 * Sends an OTP to the specified mobile number (Initial call).
 * @param mobileNumber The 10-digit mobile number.
 */
export const sendOtp = async (mobileNumber: string): Promise<OtpResponse> => {
  const endpoint = '/auth/send-otp';
  const payload = { mobileNumber };

  const response = await apiClient.post<OtpResponse>(endpoint, payload);

  if (!response.status) {
    throw new Error(response.message || 'Failed to send OTP.');
  }

  return response.data;
};

/**
 * Verifies the OTP and logs the user in.
 * @param mobileNumber The 10-digit mobile number.
 * @param otp The 4-digit OTP.
 */
export const verifyOtp = async (mobileNumber: string, otp: string): Promise<LoginResponse> => {
  const endpoint = '/auth/verify-otp';
  const payload = { mobileNumber, otp };

  const response = await apiClient.post<LoginResponse>(endpoint, payload);

  if (!response.status) {
    throw new Error(response.message || 'Invalid OTP. Please try again.');
  }

  return response.data;
};

/**
 * Resends a new OTP to the specified mobile number.
 * @param mobileNumber The 10-digit mobile number.
 */
export const resendOtp = async (mobileNumber: string): Promise<OtpResponse> => {
  const endpoint = '/auth/send-otp';
  const payload = { mobileNumber };

  const response = await apiClient.post<OtpResponse>(endpoint, payload);

  if (!response.status) {
    throw new Error(response.message || 'Failed to resend OTP.');
  }

  return response.data;
};

/**
 * Creates a company profile with GST number and optional referral code.
 * @param payload Object containing gstin and optional referralCode
 */
export const createCompany = async (payload: CompanyCreationPayload): Promise<Company> => {
  const endpoint = '/company';
  
  console.log('📤 Creating company with payload:', payload);

  const response = await apiClient.post<Company>(endpoint, payload, true); // requiresAuth = true

  if (!response.status) {
    throw new Error(response.message || 'Failed to create company.');
  }

  return response.data;
};

export const uploadCompanyFiles = async (formData: FormData): Promise<UploadCompanyFilesResponse> => {
  const endpoint = '/company/upload-files';
  
  console.log('📤 Uploading company files...');
  console.log('FormData entries:');
  // @ts-ignore - FormData entries() exists in React Native
  for (let pair of formData.entries()) {
    console.log(`  ${pair[0]}:`, pair[1]);
  }
  
  const response = await apiClient.upload<UploadCompanyFilesResponse>(endpoint, formData, true);

  console.log('📥 Upload response:', response);

  if (!response.status) {
    throw new Error(response.message || 'Failed to upload company files.');
  }

  return response;
};


export const refreshSession = async (refreshToken: string): Promise<{ accessToken: string }> => {
  const endpoint = '/auth/refresh-token';
  const payload = { refreshToken };

  const response = await apiClient.post<{ accessToken: string }>(endpoint, payload);

  if (!response.status) {
    throw new Error(response.message || 'Failed to refresh session.');
  }

  return response.data;
};

export const logout = async (): Promise<void> => {
  console.log('Logging out user...');
  // Clear tokens from storage if needed
};

export const verifyGSTNumber = async (gstin: string): Promise<GSTData> => {
  const endpoint = '/gst/verify';
  const payload = { gstin };

  const response = await apiClient.post<GSTData>(endpoint, payload, true);

  if (!response.status) {
    throw new Error(response.message || 'Failed to verify GST number.');
  }

  return response.data;
};

// ==================== Validation/Utility Functions ====================

export const getStateNameFromCode = (stateCode: string): string => {
  const stateCodes: { [key: string]: string } = {
    '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh',
    '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan',
    '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh',
    '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura',
    '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand',
    '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
    '25': 'Daman and Diu', '26': 'Dadra and Nagar Haveli', '27': 'Maharashtra',
    '28': 'Andhra Pradesh (Old)', '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep',
    '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman and Nicobar Islands',
    '36': 'Telangana', '37': 'Andhra Pradesh (New)', '38': 'Ladakh',
  };

  return stateCodes[stateCode] || 'Unknown State';
};

export const formatGSTAddress = (gstData: GSTData): string => {
  if (!gstData.pradr || !gstData.pradr.adr) {
    return '';
  }
  return gstData.pradr.adr;
};

export const getCompanyNameFromGST = (gstData: GSTData): string => {
  return gstData.tradeNam || gstData.lgnm || '';
};

export const getUserNameFromGST = (gstData: GSTData): string => {
  return '';
};

export const isValidMobileNumber = (number: string): boolean => {
  const cleanNumber = number.replace(/\D/g, '');
  return cleanNumber.length === 10;
};

export const isValidOtp = (otp: string): boolean => {
  const cleanOtp = otp.replace(/\D/g, '');
  return cleanOtp.length === 4;
};

export const isValidGstin = (gstin: string): boolean => {
  return gstin.length === 15;
};

// ==================== Export ====================

const loginService = {
  sendOtp,
  verifyOtp,
  resendOtp, 
  createCompany, 
  uploadCompanyFiles,
  refreshSession,
  logout,
  verifyGSTNumber, 
  isValidMobileNumber,
  isValidOtp,
  isValidGstin,
  getStateNameFromCode,
  formatGSTAddress,
  getCompanyNameFromGST,
  getUserNameFromGST,
};

export default loginService;