// constants/config.ts

// ==================== API Configuration ====================

// IMPORTANT: Update this for your environment
// const ENV = 'development'; // 'development' | 'staging' | 'production'
const ENV = 'production'; // 'development' | 'staging' | 'production'

const API_CONFIGS = {
  development: {
    baseUrl: 'https://api.bizzap.app',
    // For Android Emulator: 'http://10.0.2.2:3000'
    // For iOS Simulator: 'http://localhost:3000'
    // For Physical Device: 'http://YOUR_LOCAL_IP:3000' (e.g., 'http://192.168.1.100:3000')
  },
  staging: {
    baseUrl: 'https://api.bizzap.app',
  },
  production: {
    baseUrl: 'https://api.bizzap.app',
  },
};

export const API_BASE_URL = API_CONFIGS[ENV].baseUrl;
export const API_VERSION = 'v1';
export const API_URL = `${API_BASE_URL}/api/${API_VERSION}`;

// ==================== App Configuration ====================

export const APP_NAME = 'Bizzap';
export const APP_VERSION = '1.0.0';

// ==================== Auth Configuration ====================

export const OTP_LENGTH = 4; // Your API uses 4-digit OTP
export const OTP_EXPIRY_MINUTES = 5;
export const OTP_RESEND_TIMEOUT = 60; // seconds

// ==================== GST Configuration ====================

export const GST_LENGTH = 15;
export const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

// ==================== Phone Configuration ====================

export const PHONE_REGEX = /^\+?[1-9]\d{1,14}$/;
export const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
export const DEFAULT_COUNTRY_CODE = '+91';

// ==================== Storage Keys ====================

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  USER: 'user',
  COMPANY: 'company',
  ONBOARDING_COMPLETED: 'onboardingCompleted',
  THEME: 'theme',
} as const;

// ==================== Validation Messages ====================

export const VALIDATION_MESSAGES = {
  // Phone
  PHONE_REQUIRED: 'Please enter your phone number',
  PHONE_INVALID: 'Please enter a valid phone number',
  PHONE_INVALID_FORMAT: 'Phone number must be 10 digits or include country code',
  
  // OTP
  OTP_REQUIRED: 'Please enter the OTP',
  OTP_INVALID: 'OTP must be 4 digits',
  OTP_EXPIRED: 'OTP has expired. Please request a new one.',
  
  // GST
  GST_REQUIRED: 'GST Number is required',
  GST_INVALID: 'Please enter a valid 15-character GST number',
  GST_INACTIVE: 'This GST number is not active',
  
  // Profile
  COMPANY_NAME_REQUIRED: 'Company Name is required',
  USER_NAME_REQUIRED: 'Your Name is required',
  ADDRESS_REQUIRED: 'Company Address is required',
  
  // Generic
  REQUIRED_FIELD: 'This field is required',
  INVALID_FORMAT: 'Invalid format',
} as const;

// ==================== Error Messages ====================

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your internet connection.',
  GENERIC_ERROR: 'Something went wrong. Please try again.',
  SESSION_EXPIRED: 'Your session has expired. Please login again.',
  UNAUTHORIZED: 'Unauthorized access. Please login again.',
  FORBIDDEN: 'You do not have permission to access this resource.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  TIMEOUT: 'Request timeout. Please try again.',
  INVALID_RESPONSE: 'Invalid response from server.',
} as const;

// ==================== Success Messages ====================

export const SUCCESS_MESSAGES = {
  OTP_SENT: 'OTP sent successfully to your phone',
  OTP_VERIFIED: 'Phone number verified successfully',
  REGISTRATION_COMPLETE: 'Registration completed successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
  LOGOUT_SUCCESS: 'Logged out successfully',
} as const;

// ==================== Theme Colors ====================

export const COLORS = {
  // Primary
  primary: '#4C1D95',        // Purple 800
  primaryLight: '#6D28D9',   // Purple 600
  primaryDark: '#3B0764',    // Purple 950
  
  // Secondary
  secondary: '#EDE9FE',      // Purple 100
  secondaryLight: '#F3F4F6', // Gray 100
  
  // Status
  success: '#059669',        // Green 600
  warning: '#F59E0B',        // Amber 500
  error: '#B91C1C',          // Red 700
  info: '#3B82F6',           // Blue 500
  
  // Text
  textPrimary: '#1F2937',    // Gray 800
  textSecondary: '#6B7280',  // Gray 500
  textLight: '#9CA3AF',      // Gray 400
  textWhite: '#FFFFFF',
  
  // Background
  background: '#FFFFFF',
  backgroundLight: '#F9FAFB', // Gray 50
  backgroundDark: '#111827',  // Gray 900
  
  // Border
  border: '#D1D5DB',         // Gray 300
  borderLight: '#E5E7EB',    // Gray 200
  
  // Shadow
  shadow: '#000000',
} as const;

// ==================== Spacing ====================

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// ==================== Border Radius ====================

export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

// ==================== Font Sizes ====================

export const FONT_SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 20,
  xxxl: 24,
  huge: 32,
} as const;

// ==================== Feature Flags ====================

export const FEATURES = {
  ENABLE_ANALYTICS: ENV === 'production',
  ENABLE_CRASH_REPORTING: ENV === 'production',
  ENABLE_DEBUG_LOGS: ENV === 'development',
  ENABLE_MOCK_API: false,
} as const;

// ==================== Limits ====================

export const LIMITS = {
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_DESCRIPTION_LENGTH: 500,
  MAX_COMPANY_NAME_LENGTH: 100,
  MAX_USER_NAME_LENGTH: 50,
  MAX_ADDRESS_LENGTH: 200,
} as const;

// ==================== Helper Functions ====================

/**
 * Get API URL for current environment
 */
export const getApiUrl = (): string => {
  return API_URL;
};

/**
 * Check if app is in development mode
 */
export const isDevelopment = (): boolean => {
  return ENV === 'development';
};

/**
 * Check if app is in production mode
 */
export const isProduction = (): boolean => {
  return ENV === 'production';
};

/**
 * Log only in development
 */
export const devLog = (...args: any[]): void => {
  if (FEATURES.ENABLE_DEBUG_LOGS) {
    console.log(...args);
  }
};

/**
 * Get storage key
 */
export const getStorageKey = (key: keyof typeof STORAGE_KEYS): string => {
  return STORAGE_KEYS[key];
};