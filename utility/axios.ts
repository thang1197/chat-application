import { HttpError, HttpStatusCode } from '@exception';
import { ResponseApi } from '@models/api';
import axios, { AxiosError, AxiosRequestHeaders } from 'axios';

const WEBSOCKET_URL = process.env.WEBSOCKET_URL || 'http://localhost:3000';

const isServer = typeof window === "undefined";

export const instance = axios.create({
  baseURL: isServer
    ? `${WEBSOCKET_URL}` // Use absolute URL for server-side
    : `/api/proxy`, // Relative URL for client-side
  timeout: 10000,
  headers: {
    "Content-Type": "application/json"
  },
});

// Define the URLs or methods where tokens should be excluded
const excludeUrls: string[] = ['/api/public', '/api/auth'];

export interface AxiosConfigRequest {
    token?: string | null,
    headers?: AxiosRequestHeaders,
    baseURl?: string
};

export const axiosInstance = (configRequest?: AxiosConfigRequest) => {
    // Add a request interceptor
    instance.interceptors.request.use(
        (config) => {
            // const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
            // Check if the URL or method matches exclusion criteria
            // const shouldExclude =
            (config.url && excludeUrls.some((url) => config.url?.startsWith(url)))
            if (configRequest?.headers) {
                if (config.headers) {
                    Object.entries(configRequest.headers).forEach(([key, value]) => {
                        config.headers[key] = value;
                    });
                }
            }

            if (configRequest?.baseURl) {
                config.baseURL = configRequest?.baseURl
            };

            if (configRequest?.token) {
                config.headers.Authorization = `Bearer ${configRequest?.token}`;
            }

            return config;
        },
        (error) => {
            console.error('Request error: ', error);
            return Promise.reject(error);
        }
    );

    return instance;
}

// Add a response interceptor
instance.interceptors.response.use(
  response => response,
  (error) => {
    if (error instanceof AxiosError) {
      const status = error.response?.status ?? HttpStatusCode.INTERNAL_SERVER_ERROR;

      const defaultMessage = 'An unexpected error occurred.';
      const apiMessage = error.response?.data?.message || error.message || defaultMessage;

      const statusCode = (() => {
        switch (status) {
          case 400: return HttpStatusCode.BAD_REQUEST;
          case 401: return HttpStatusCode.UNAUTHORIZED;
          case 403: return HttpStatusCode.FORBIDDEN;
          case 404: return HttpStatusCode.NOT_FOUND;
          case 500: return HttpStatusCode.INTERNAL_SERVER_ERROR;
          default: return status;
        }
      })();

      console.error(`[Axios Error] ${statusCode}: ${apiMessage}`);

      return Promise.reject(
        new HttpError({
          statusCode,
          message: apiMessage,
          errorCode: error.response?.data?.errorCode || 'UNKNOWN_ERROR',
        })
      );
    }

    // Non-Axios error (rare but possible)
    return Promise.reject(error);
  }
);