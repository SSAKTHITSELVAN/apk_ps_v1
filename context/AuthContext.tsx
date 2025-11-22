// // // context/AuthContext.tsx

// // import React, { createContext, useState, useContext, useEffect } from 'react';
// // import AsyncStorage from '@react-native-async-storage/async-storage';
// // import { router } from 'expo-router';
// // import { 
// //   sendOtp as sendOtpApi, 
// //   verifyOtp as verifyOtpApi, 
// //   createCompany as createCompanyApi,
// //   User,
// //   Company,
// //   LoginResponse
// // } from '../services/loginService';
// // import { STORAGE_KEYS } from '../constants/config';

// // interface AuthContextType {
// //   user: User | null;
// //   company: Company | null;
// //   accessToken: string | null;
// //   isLoading: boolean;
// //   isProfileComplete: boolean;
// //   sendOtp: (phoneNumber: string) => Promise<void>;
// //   login: (phoneNumber: string, otp: string) => Promise<{ isNewUser: boolean }>;
// //   register: (gstin: string) => Promise<void>;
// //   updateCompany: (companyData: Company) => Promise<void>;
// //   setProfileComplete: (complete: boolean) => Promise<void>;
// //   logout: () => Promise<void>;
// // }

// // const AuthContext = createContext<AuthContextType | undefined>(undefined);

// // export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
// //   const [user, setUser] = useState<User | null>(null);
// //   const [company, setCompany] = useState<Company | null>(null);
// //   const [accessToken, setAccessToken] = useState<string | null>(null);
// //   const [isLoading, setIsLoading] = useState(true);
// //   const [isProfileComplete, setIsProfileComplete] = useState(false);

// //   useEffect(() => {
// //     loadAuthState();
// //   }, []);

// //   const loadAuthState = async () => {
// //     console.log('🔄 Loading auth state from storage...');
// //     try {
// //       const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
// //       const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER);
// //       const companyData = await AsyncStorage.getItem(STORAGE_KEYS.COMPANY);
// //       const profileComplete = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE_COMPLETE);

// //       console.log('📦 Storage data:', {
// //         hasToken: !!token,
// //         hasUser: !!userData,
// //         hasCompany: !!companyData,
// //         isProfileComplete: profileComplete === 'true'
// //       });

// //       if (token && userData) {
// //         setAccessToken(token);
// //         setUser(JSON.parse(userData));
        
// //         if (companyData) {
// //           setCompany(JSON.parse(companyData));
// //           console.log('✅ Loaded complete auth state (user + company)');
// //         } else {
// //           console.log('✅ Loaded partial auth state (user only)');
// //         }

// //         // Set profile complete flag
// //         if (profileComplete === 'true') {
// //           setIsProfileComplete(true);
// //           console.log('✅ Profile is marked as complete');
// //         } else {
// //           console.log('📋 Profile not yet complete');
// //         }
// //       } else {
// //         console.log('🧹 Clearing invalid auth data from storage');
// //         await AsyncStorage.multiRemove([
// //           STORAGE_KEYS.ACCESS_TOKEN,
// //           STORAGE_KEYS.USER,
// //           STORAGE_KEYS.COMPANY,
// //           STORAGE_KEYS.PROFILE_COMPLETE
// //         ]);
// //         console.log('✅ Starting fresh - no valid session');
// //       }
// //     } catch (error) {
// //       console.error('❌ Failed to load auth state:', error);
// //       await AsyncStorage.multiRemove([
// //         STORAGE_KEYS.ACCESS_TOKEN,
// //         STORAGE_KEYS.USER,
// //         STORAGE_KEYS.COMPANY,
// //         STORAGE_KEYS.PROFILE_COMPLETE
// //       ]);
// //     } finally {
// //       setIsLoading(false);
// //       console.log('✅ Auth state loading complete');
// //     }
// //   };

// //   const saveAuthState = async (token: string, userData: User, companyData?: Company | null) => {
// //     try {
// //       console.log('💾 Saving auth state...', {
// //         hasToken: !!token,
// //         hasUser: !!userData,
// //         hasCompany: !!companyData
// //       });

// //       await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
// //       await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
// //       setAccessToken(token);
// //       setUser(userData);
      
// //       if (companyData) {
// //         await AsyncStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyData));
// //         setCompany(companyData);
// //         // For existing users (old users), mark profile as complete
// //         await AsyncStorage.setItem(STORAGE_KEYS.PROFILE_COMPLETE, 'true');
// //         setIsProfileComplete(true);
// //         console.log('✅ Saved complete auth state (existing user)');
// //       } else {
// //         console.log('✅ Saved partial auth state (new user)');
// //       }
// //     } catch (error) {
// //       console.error('❌ Failed to save auth state:', error);
// //     }
// //   };

// //   const sendOtp = async (phoneNumber: string): Promise<void> => {
// //     console.log('📱 Sending OTP to:', phoneNumber);
// //     const cleanPhone = phoneNumber.replace(/\D/g, '').slice(-10);
// //     await sendOtpApi(cleanPhone);
// //     console.log('✅ OTP sent successfully');
// //   };

// //   const login = async (phoneNumber: string, otp: string): Promise<{ isNewUser: boolean }> => {
// //     console.log('🔐 Verifying OTP for:', phoneNumber);
// //     const cleanPhone = phoneNumber.replace(/\D/g, '').slice(-10);
    
// //     const loginData: LoginResponse = await verifyOtpApi(cleanPhone, otp);
    
// //     const { accessToken: token, user: userData, isNewUser, company: companyData } = loginData;

// //     console.log('✅ Login successful:', { 
// //       hasToken: !!token, 
// //       hasUser: !!userData, 
// //       isNewUser, 
// //       hasCompany: !!companyData 
// //     });

// //     // For new users, don't mark profile as complete yet
// //     if (isNewUser) {
// //       await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
// //       await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
// //       setAccessToken(token);
// //       setUser(userData);
// //       // Don't set company or profileComplete for new users
// //       console.log('✅ New user - awaiting GST entry and profile completion');
// //     } else {
// //       // Existing user - save full state including profile complete
// //       await saveAuthState(token, userData, companyData);
// //     }

// //     return { isNewUser };
// //   };

// //   const register = async (gstin: string): Promise<void> => {
// //     console.log('🏢 Creating company with GSTIN:', gstin);
// //     const companyData = await createCompanyApi({ gstin });

// //     await AsyncStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyData));
// //     setCompany(companyData);
// //     // Note: Don't set profileComplete here - user still needs to view complete-profile page
// //     console.log('✅ Company created and saved successfully');
// //   };

// //   const updateCompany = async (companyData: Company): Promise<void> => {
// //     console.log('🔄 Updating company data in context...');
// //     await AsyncStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyData));
// //     setCompany(companyData);
// //     console.log('✅ Company data updated in context');
// //   };

// //   const setProfileComplete = async (complete: boolean): Promise<void> => {
// //     console.log('📋 Setting profile complete:', complete);
// //     await AsyncStorage.setItem(STORAGE_KEYS.PROFILE_COMPLETE, complete ? 'true' : 'false');
// //     setIsProfileComplete(complete);
// //     console.log('✅ Profile complete status updated');
// //   };

// //   const logout = async (): Promise<void> => {
// //     console.log('🚪 Logging out...');
// //     await AsyncStorage.multiRemove([
// //       STORAGE_KEYS.ACCESS_TOKEN, 
// //       STORAGE_KEYS.USER, 
// //       STORAGE_KEYS.COMPANY,
// //       STORAGE_KEYS.PROFILE_COMPLETE
// //     ]);
// //     setAccessToken(null);
// //     setUser(null);
// //     setCompany(null);
// //     setIsProfileComplete(false);
// //     console.log('✅ Logged out successfully');
// //     router.replace('/(auth)/phone-entry');
// //   };

// //   return (
// //     <AuthContext.Provider value={{ 
// //       user, 
// //       company, 
// //       accessToken, 
// //       isLoading,
// //       isProfileComplete,
// //       sendOtp, 
// //       login, 
// //       register,
// //       updateCompany,
// //       setProfileComplete,
// //       logout 
// //     }}>
// //       {children}
// //     </AuthContext.Provider>
// //   );
// // };

// // export const useAuth = () => {
// //   const context = useContext(AuthContext);
// //   if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
// //   return context;
// // };


// // context/AuthContext.tsx

// import React, { createContext, useState, useContext, useEffect } from 'react';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { router } from 'expo-router';
// import { 
//   sendOtp as sendOtpApi, 
//   verifyOtp as verifyOtpApi, 
//   createCompany as createCompanyApi,
//   User,
//   Company,
// } from '../services/loginService';
// import { STORAGE_KEYS } from '../constants/config';

// interface AuthContextType {
//   user: User | null;
//   company: Company | null;
//   accessToken: string | null;
//   isLoading: boolean;
//   sendOtp: (phoneNumber: string) => Promise<void>;
//   login: (phoneNumber: string, otp: string) => Promise<{ isNewUser: boolean }>;
//   register: (gstin: string, referralCode?: string) => Promise<void>;
//   logout: () => Promise<void>;
//   updateCompany: (companyData: Company) => Promise<void>;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [company, setCompany] = useState<Company | null>(null);
//   const [accessToken, setAccessToken] = useState<string | null>(null);
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     loadAuthState();
//   }, []);

//   const loadAuthState = async () => {
//     try {
//       const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
//       const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER);
//       const companyData = await AsyncStorage.getItem(STORAGE_KEYS.COMPANY);

//       if (token && userData) {
//         setAccessToken(token);
//         setUser(JSON.parse(userData));
//         if (companyData) setCompany(JSON.parse(companyData));
//       }
//     } catch (error) {
//       console.error('❌ Failed to load auth state:', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const saveAuthState = async (token: string, userData: User, companyData?: Company | null) => {
//     try {
//       await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
//       await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
//       setAccessToken(token);
//       setUser(userData);
      
//       if (companyData) {
//         await AsyncStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyData));
//         setCompany(companyData);
//       }
//     } catch (error) {
//       console.error('❌ Failed to save auth state:', error);
//     }
//   };

//   const sendOtp = async (phoneNumber: string): Promise<void> => {
//     const cleanPhone = phoneNumber.replace(/\D/g, '').slice(-10);
//     await sendOtpApi(cleanPhone);
//   };

//   const login = async (phoneNumber: string, otp: string): Promise<{ isNewUser: boolean }> => {
//     const cleanPhone = phoneNumber.replace(/\D/g, '').slice(-10);
    
//     // verifyOtpApi already returns the unwrapped data (LoginResponse)
//     // NOT ApiResponse<LoginResponse>
//     const data = await verifyOtpApi(cleanPhone, otp);
    
//     // Now destructure directly from data
//     const { accessToken: token, user: userData, isNewUser, company: companyData } = data;

//     await saveAuthState(token, userData, companyData);
//     return { isNewUser };
//   };

//   const register = async (gstin: string, referralCode?: string): Promise<void> => {
//     // createCompanyApi already returns the unwrapped Company data
//     const companyData = await createCompanyApi({ gstin, referralCode });

//     await AsyncStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyData));
//     setCompany(companyData);
//   };

//   const updateCompany = async (companyData: Company): Promise<void> => {
//     await AsyncStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyData));
//     setCompany(companyData);
//   };

//   const logout = async (): Promise<void> => {
//     await AsyncStorage.multiRemove([
//       STORAGE_KEYS.ACCESS_TOKEN, 
//       STORAGE_KEYS.USER, 
//       STORAGE_KEYS.COMPANY
//     ]);
//     setAccessToken(null);
//     setUser(null);
//     setCompany(null);
//     router.replace('/(auth)/phone-entry');
//   };

//   return (
//     <AuthContext.Provider value={{ 
//       user, 
//       company, 
//       accessToken, 
//       isLoading, 
//       sendOtp, 
//       login, 
//       register, 
//       logout,
//       updateCompany 
//     }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
//   return context;
// };


import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { 
  sendOtp as sendOtpApi, 
  verifyOtp as verifyOtpApi, 
  createCompany as createCompanyApi,
  User,
  Company,
} from '../services/loginService';
import { STORAGE_KEYS } from '../constants/config';

interface AuthContextType {
  user: User | null;
  company: Company | null;
  accessToken: string | null;
  isLoading: boolean;
  sendOtp: (phoneNumber: string) => Promise<void>;
  login: (phoneNumber: string, otp: string) => Promise<{ isNewUser: boolean }>;
  register: (gstin: string, referralCode?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateCompany: (companyData: Company) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAuthState();
  }, []);

  const loadAuthState = async () => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      const companyData = await AsyncStorage.getItem(STORAGE_KEYS.COMPANY);

      if (token && userData) {
        setAccessToken(token);
        setUser(JSON.parse(userData));
        if (companyData) setCompany(JSON.parse(companyData));
      }
    } catch (error) {
      console.error('❌ Failed to load auth state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveAuthState = async (token: string, userData: User, companyData?: Company | null) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
      setAccessToken(token);
      setUser(userData);
      
      if (companyData) {
        await AsyncStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyData));
        setCompany(companyData);
      }
    } catch (error) {
      console.error('❌ Failed to save auth state:', error);
    }
  };

  const sendOtp = async (phoneNumber: string): Promise<void> => {
    const cleanPhone = phoneNumber.replace(/\D/g, '').slice(-10);
    await sendOtpApi(cleanPhone);
  };

  const login = async (phoneNumber: string, otp: string): Promise<{ isNewUser: boolean }> => {
    const cleanPhone = phoneNumber.replace(/\D/g, '').slice(-10);
    const data = await verifyOtpApi(cleanPhone, otp);
    const { accessToken: token, user: userData, isNewUser, company: companyData } = data;

    await saveAuthState(token, userData, companyData);
    return { isNewUser };
  };

  const register = async (gstin: string, referralCode?: string): Promise<void> => {
    const companyData = await createCompanyApi({ gstin, referralCode });
    await AsyncStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyData));
    setCompany(companyData);
  };

  const updateCompany = async (companyData: Company): Promise<void> => {
    await AsyncStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyData));
    setCompany(companyData);
  };

  const logout = async (): Promise<void> => {
    try {
      console.log('🧹 Clearing all local storage and logging out...');
      // Clears everything from AsyncStorage
      await AsyncStorage.clear(); 
    } catch (e) {
      console.error('Error clearing storage:', e);
    }
    
    setAccessToken(null);
    setUser(null);
    setCompany(null);
    router.replace('/(auth)/phone-entry');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      company, 
      accessToken, 
      isLoading, 
      sendOtp, 
      login, 
      register, 
      logout,
      updateCompany 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};