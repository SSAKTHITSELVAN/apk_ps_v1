// // services/apiClient.ts

// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { API_URL, ERROR_MESSAGES, STORAGE_KEYS } from '../constants/config'; 

// export interface ApiResponse<T = any> {
//   status: boolean;
//   message: string;
//   data: T;
//   timestamp: string;
// }

// export class ApiError extends Error {
//   constructor(
//     message: string,
//     public statusCode?: number,
//     public response?: any
//   ) {
//     super(message);
//     this.name = 'ApiError';
//   }
// }

// class ApiClient {
//   private baseURL: string;

//   constructor() {
//     this.baseURL = API_URL;
//   }

//   /**
//    * Utility function to clean leading/trailing slashes from a string.
//    */
//   private cleanUrlPath(path: string): string {
//     return path.replace(/^\/+|\/+$/g, '');
//   }

//   /**
//    * Constructs the full request URL by cleaning and joining base URL and endpoint.
//    */
//   private buildUrl(endpoint: string): string {
//     const cleanedBaseURL = this.cleanUrlPath(this.baseURL);
//     const cleanedEndpoint = this.cleanUrlPath(endpoint);
//     return `${cleanedBaseURL}/${cleanedEndpoint}`;
//   }

//   /**
//    * Get stored access token
//    */
//   private async getToken(): Promise<string | null> {
//     try {
//       return await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
//     } catch (error) {
//       console.error('Error getting token:', error);
//       return null;
//     }
//   }

//   /**
//    * Build headers for API request
//    */
//   private async buildHeaders(
//     includeAuth: boolean = false,
//     customHeaders?: Record<string, string>
//   ): Promise<HeadersInit> {
//     const headers: HeadersInit = {
//       'Content-Type': 'application/json',
//       'Accept': 'application/json',
//       ...customHeaders,
//     };

//     if (includeAuth) {
//       const token = await this.getToken();
//       if (token) {
//         headers['Authorization'] = `Bearer ${token}`;
//       }
//     }

//     return headers;
//   }

//   /**
//    * Handle API Response (including error handling)
//    */
//   private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
//     const contentType = response.headers.get('content-type');
//     const isJson = contentType?.includes('application/json');
    
//     let data: any;
    
//     try {
//       if (isJson) {
//         data = await response.json();
//       } else {
//         data = await response.text();
//       }
//     } catch (parseError) {
//       console.error('Failed to parse response:', parseError);
//       throw new ApiError('Failed to parse server response', response.status);
//     }
    
//     // Success handling (2xx status codes)
//     if (response.ok) {
//       return isJson 
//         ? data 
//         : { 
//             status: true, 
//             message: 'Success', 
//             data: data as T, 
//             timestamp: new Date().toISOString() 
//           };
//     }

//     // Error handling
//     const errorMessage = isJson 
//       ? (data.message || ERROR_MESSAGES.DEFAULT) 
//       : (data || ERROR_MESSAGES.DEFAULT);
    
//     console.error(`API Error [${response.status}]:`, {
//       url: response.url,
//       status: response.status,
//       statusText: response.statusText,
//       message: errorMessage,
//       data
//     });
    
//     // Specific error handling for 401 Unauthorized
//     if (response.status === 401) {
//       throw new ApiError('Session expired. Please log in again.', response.status, data);
//     }

//     throw new ApiError(errorMessage, response.status, data);
//   }
  
//   /**
//    * Handle fetch errors (network issues, etc.)
//    */
//   private handleError(error: unknown): never {
//     if (error instanceof ApiError) {
//       throw error;
//     }
    
//     const errorMessage = error instanceof Error ? error.message : ERROR_MESSAGES.NETWORK;
//     console.error('API Client Network Error:', error);
//     throw new ApiError(errorMessage, undefined, error);
//   }

//   /**
//    * Safely stringify JSON body
//    */
//   private stringifyBody(body: any): string {
//     try {
//       // Ensure the body is properly serialized
//       const stringified = JSON.stringify(body);
//       console.log('📦 Stringified body:', stringified);
//       return stringified;
//     } catch (error) {
//       console.error('Failed to stringify body:', error);
//       throw new ApiError('Failed to prepare request body');
//     }
//   }

//   // ==================== HTTP METHODS ====================

//   /**
//    * POST request
//    */
//   async post<T>(
//     endpoint: string,
//     body: any,
//     requiresAuth: boolean = false,
//     customHeaders?: Record<string, string>
//   ): Promise<ApiResponse<T>> {
//     try {
//       const headers = await this.buildHeaders(requiresAuth, customHeaders);
//       const url = this.buildUrl(endpoint);

//       console.log(`[API POST] URL: ${url}`);
//       console.log('[API POST] Headers:', headers);
//       console.log('[API POST] Body:', body);

//       const response = await fetch(url, {
//         method: 'POST',
//         headers,
//         body: this.stringifyBody(body),
//       });

//       return await this.handleResponse<T>(response);
//     } catch (error) {
//       return this.handleError(error);
//     }
//   }

//   /**
//    * GET request
//    */
//   async get<T>(
//     endpoint: string,
//     requiresAuth: boolean = false,
//     customHeaders?: Record<string, string>
//   ): Promise<ApiResponse<T>> {
//     try {
//       const headers = await this.buildHeaders(requiresAuth, customHeaders);
//       const url = this.buildUrl(endpoint);

//       console.log(`[API GET] URL: ${url}`);
//       console.log('[API GET] Headers:', headers);

//       const response = await fetch(url, {
//         method: 'GET',
//         headers,
//       });

//       return await this.handleResponse<T>(response);
//     } catch (error) {
//       return this.handleError(error);
//     }
//   }

//   /**
//    * PUT request
//    */
//   async put<T>(
//     endpoint: string,
//     body: any,
//     requiresAuth: boolean = true,
//     customHeaders?: Record<string, string>
//   ): Promise<ApiResponse<T>> {
//     try {
//       const headers = await this.buildHeaders(requiresAuth, customHeaders);
//       const url = this.buildUrl(endpoint);

//       console.log(`[API PUT] URL: ${url}`);
//       console.log('[API PUT] Body:', body);

//       const response = await fetch(url, {
//         method: 'PUT',
//         headers,
//         body: this.stringifyBody(body),
//       });

//       return await this.handleResponse<T>(response);
//     } catch (error) {
//       return this.handleError(error);
//     }
//   }

//   /**
//    * DELETE request
//    */
//   async delete<T>(
//     endpoint: string,
//     requiresAuth: boolean = false,
//     customHeaders?: Record<string, string>
//   ): Promise<ApiResponse<T>> {
//     try {
//       const headers = await this.buildHeaders(requiresAuth, customHeaders);
//       const url = this.buildUrl(endpoint);

//       console.log(`[API DELETE] URL: ${url}`);

//       const response = await fetch(url, {
//         method: 'DELETE',
//         headers,
//       });

//       return await this.handleResponse<T>(response);
//     } catch (error) {
//       return this.handleError(error);
//     }
//   }

//   /**
//    * Upload file with multipart/form-data
//    */
//   async upload<T>(
//     endpoint: string,
//     formData: FormData,
//     requiresAuth: boolean = true
//   ): Promise<ApiResponse<T>> {
//     try {
//       const headers: HeadersInit = {
//         'Accept': 'application/json',
//       };

//       if (requiresAuth) {
//         const token = await this.getToken();
//         if (token) {
//           headers['Authorization'] = `Bearer ${token}`;
//         }
//       }

//       // Don't set Content-Type for FormData - browser will set it with boundary
//       const url = this.buildUrl(endpoint);

//       console.log(`[API UPLOAD] URL: ${url}`);

//       const response = await fetch(url, {
//         method: 'POST',
//         headers,
//         body: formData,
//       });

//       return await this.handleResponse<T>(response);
//     } catch (error) {
//       return this.handleError(error);
//     }
//   }
// }

// // Export singleton instance
// export const apiClient = new ApiClient();




// services/apiClient.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, ERROR_MESSAGES, STORAGE_KEYS } from '../constants/config'; 

export interface ApiResponse<T = any> {
  status: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

class ApiClient {
  private baseURL: string;

  constructor() {
    this.baseURL = API_URL;
  }

  private cleanUrlPath(path: string): string {
    return path.replace(/^\/+|\/+$/g, '');
  }

  private buildUrl(endpoint: string): string {
    const cleanedBaseURL = this.cleanUrlPath(this.baseURL);
    const cleanedEndpoint = this.cleanUrlPath(endpoint);
    return `${cleanedBaseURL}/${cleanedEndpoint}`;
  }

  private async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  private async buildHeaders(
    includeAuth: boolean = false,
    customHeaders?: Record<string, string>
  ): Promise<HeadersInit> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...customHeaders,
    };

    if (includeAuth) {
      const token = await this.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');
    
    let data: any;
    
    try {
      if (isJson) {
        data = await response.json();
      } else {
        data = await response.text();
      }
    } catch (parseError) {
      console.error('Failed to parse response:', parseError);
      throw new ApiError('Failed to parse server response', response.status);
    }
    
    if (response.ok) {
      return isJson 
        ? data 
        : { status: true, message: 'Success', data: data as T, timestamp: new Date().toISOString() };
    }

    const errorMessage = isJson 
      ? (data.message || ERROR_MESSAGES.DEFAULT) 
      : (data || ERROR_MESSAGES.DEFAULT);
    
    console.error(`API Error [${response.status}]:`, {
      url: response.url,
      status: response.status,
      statusText: response.statusText,
      message: errorMessage,
      data
    });
    
    if (response.status === 401) {
      throw new ApiError('Session expired. Please log in again.', response.status, data);
    }

    throw new ApiError(errorMessage, response.status, data);
  }
  
  private handleError(error: unknown): never {
    if (error instanceof ApiError) {
      throw error;
    }
    const errorMessage = error instanceof Error ? error.message : ERROR_MESSAGES.NETWORK;
    console.error('API Client Network Error:', error);
    throw new ApiError(errorMessage, undefined, error);
  }

  private stringifyBody(body: any): string {
    try {
      const stringified = JSON.stringify(body);
      console.log('📦 Stringified body:', stringified);
      return stringified;
    } catch (error) {
      console.error('Failed to stringify body:', error);
      throw new ApiError('Failed to prepare request body');
    }
  }

  // ==================== HTTP METHODS ====================

  async post<T>(
    endpoint: string,
    body: any,
    requiresAuth: boolean = false,
    customHeaders?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    try {
      const headers = await this.buildHeaders(requiresAuth, customHeaders);
      const url = this.buildUrl(endpoint);

      console.log(`[API POST] URL: ${url}`);
      console.log('[API POST] Headers:', headers);
      console.log('[API POST] Body:', body);

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: this.stringifyBody(body),
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async get<T>(
    endpoint: string,
    requiresAuth: boolean = false,
    customHeaders?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    try {
      const headers = await this.buildHeaders(requiresAuth, customHeaders);
      const url = this.buildUrl(endpoint);

      console.log(`[API GET] URL: ${url}`);
      console.log('[API GET] Headers:', headers);

      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async put<T>(
    endpoint: string,
    body: any,
    requiresAuth: boolean = true,
    customHeaders?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    try {
      const headers = await this.buildHeaders(requiresAuth, customHeaders);
      const url = this.buildUrl(endpoint);

      console.log(`[API PUT] URL: ${url}`);
      console.log('[API PUT] Body:', body);

      const response = await fetch(url, {
        method: 'PUT',
        headers,
        body: this.stringifyBody(body),
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async patch<T>(
    endpoint: string,
    body: any,
    requiresAuth: boolean = true,
    customHeaders?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    try {
      const headers = await this.buildHeaders(requiresAuth, customHeaders);
      const url = this.buildUrl(endpoint);

      console.log(`[API PATCH] URL: ${url}`);
      console.log('[API PATCH] Body:', body);

      const response = await fetch(url, {
        method: 'PATCH',
        headers,
        body: this.stringifyBody(body),
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async delete<T>(
    endpoint: string,
    body?: any,
    requiresAuth: boolean = true,
    customHeaders?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    try {
      const headers = await this.buildHeaders(requiresAuth, customHeaders);
      const url = this.buildUrl(endpoint);

      console.log(`[API DELETE] URL: ${url}`);
      if (body) {
        console.log('[API DELETE] Body:', body);
      }

      const fetchOptions: RequestInit = {
        method: 'DELETE',
        headers,
      };

      if (body) {
        fetchOptions.body = this.stringifyBody(body);
      }

      const response = await fetch(url, fetchOptions);

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async upload<T>(
    endpoint: string,
    formData: FormData,
    requiresAuth: boolean = true
  ): Promise<ApiResponse<T>> {
    try {
      const headers: HeadersInit = { 'Accept': 'application/json' };

      if (requiresAuth) {
        const token = await this.getToken();
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
      }

      const url = this.buildUrl(endpoint);
      console.log(`[API UPLOAD] URL: ${url}`);

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async uploadPatch<T>(
    endpoint: string,
    formData: FormData,
    requiresAuth: boolean = true
  ): Promise<ApiResponse<T>> {
    try {
      const headers: HeadersInit = { 'Accept': 'application/json' };

      if (requiresAuth) {
        const token = await this.getToken();
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
      }

      const url = this.buildUrl(endpoint);
      console.log(`[API UPLOAD PATCH] URL: ${url}`);

      const response = await fetch(url, {
        method: 'PATCH',
        headers,
        body: formData,
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }
}

export const apiClient = new ApiClient();