import {HttpStatusCode} from '@exception';
export type ResponseApi<T = any> = {
    success: boolean
    status: HttpStatusCode,
    responseBody: T | null
}

export interface ExternalApiResponse<T>{
    code: number;
    messsage: string;
    data: T;
}

export interface RequestQuery<T = string>{
    page?: number;
    limit?: number;
    sort?: string;
    order?: 'asc' | 'desc';
    search?: string;
    filter?: Record<string, string>;
    offset?: T
}

export interface BackEndResponseApi<T> {
  code: HttpStatus;
  message: string;
  data: T;
}

export enum HttpStatus {
  OK = 200,
  UNAUTHORIZED = 401,
  BAD_REQUEST = 400,
  NOT_FOUND = 404,
  INTERNAL_SERVER_ERROR = 500,
  // Add more as needed
}

export interface PaginationResult<T = any> {
    hasNext: boolean,
    data: T[]
}