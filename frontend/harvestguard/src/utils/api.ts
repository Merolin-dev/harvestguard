import axios, { AxiosRequestConfig, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiConfig } from '../constants/Config';

// ──────────────────────────────────────────────────────────────────────────────
// Token helper
// ──────────────────────────────────────────────────────────────────────────────
export async function getAuthToken(): Promise<string | null> {
  return await AsyncStorage.getItem('auth_token');
}

// ──────────────────────────────────────────────────────────────────────────────
// Axios instance
// ──────────────────────────────────────────────────────────────────────────────
const apiClient = axios.create({
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Resolve baseURL dynamically on every request (handles Platform.OS getter)
apiClient.interceptors.request.use(async (config) => {
  config.baseURL = ApiConfig.baseUrl;
  const token = await getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ──────────────────────────────────────────────────────────────────────────────
// Standardised response type
// ──────────────────────────────────────────────────────────────────────────────
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
}

// ──────────────────────────────────────────────────────────────────────────────
// Options type (mirrors the old FetchOptions shape for easy migration)
// ──────────────────────────────────────────────────────────────────────────────
export interface FetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  data?: any;
  params?: Record<string, any>;
  headers?: Record<string, string>;
}

// ──────────────────────────────────────────────────────────────────────────────
// MongoDB _id → id normalizer
// MongoDB returns `_id` strings but all frontend types use `id`.
// This recursively maps every `_id` field to `id` in any API response.
// ──────────────────────────────────────────────────────────────────────────────
function normalizeIds(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(normalizeIds);
  }
  if (obj !== null && typeof obj === 'object') {
    const normalized: any = {};
    for (const key of Object.keys(obj)) {
      const value = normalizeIds(obj[key]);
      if (key === '_id') {
        normalized['id'] = value;   // map _id → id
        normalized['_id'] = value;  // keep _id too just in case
      } else {
        normalized[key] = value;
      }
    }
    return normalized;
  }
  return obj;
}

// ──────────────────────────────────────────────────────────────────────────────
// Main helper – drop-in replacement for the old apiFetch()
// ──────────────────────────────────────────────────────────────────────────────
export async function apiFetch<T = any>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<ApiResponse<T>> {
  try {
    const config: AxiosRequestConfig = {
      url: endpoint,
      method: options.method || 'GET',
      data: options.data,
      params: options.params,
      headers: options.headers,
    };

    const response = await apiClient.request<any>(config);
    const json = response.data;
    const rawData = json.data ?? json;

    return {
      success: true,
      message: json.message,
      data: normalizeIds(rawData),
    };
  } catch (err: unknown) {
    const error = err as AxiosError<any>;

    // Detailed debug logging
    console.error('──── API Error ────');
    console.error('URL    :', `${error.config?.baseURL}${error.config?.url}`);
    console.error('Method :', error.config?.method?.toUpperCase());
    console.error('Status :', error.response?.status);
    console.error('Body   :', JSON.stringify(error.response?.data));
    console.error('Msg    :', error.message);
    console.error('───────────────────');

    const serverMessage =
      error.response?.data?.message ||
      error.message ||
      'Network request failed. Please check your connection.';

    return {
      success: false,
      message: serverMessage,
      data: error.response?.data?.data,
    };
  }
}

export default apiClient;
