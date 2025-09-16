import { ChangeEvent } from "react";
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { ResponseApi } from "@models/api";
import { HttpError, HttpStatusCode } from "@exception";

export const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>, setState: Function) => {
  setState((prev: any) => ({
    ...prev,
    [e.target.name]: e.target.value
  }))
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export function generateResponse<T>(status: HttpStatusCode, data: T): ResponseApi<T> {
  const responseApi: ResponseApi<T> = {
    success: true,
    status: status,
    responseBody: data
  };

  return responseApi;
}

export function generateError(error: unknown): ResponseApi<unknown> {
  const responseApi: ResponseApi<unknown> = {
    success: false,
    status: error instanceof HttpError ? error.statusCode : HttpStatusCode.INTERNAL_SERVER_ERROR,
    responseBody: error instanceof Error ? error.message : "An unexpected error occurred"
  };
  if(error instanceof HttpError){
    responseApi.responseBody = {
      message: error.message,
      statusCode: error.statusCode,
      errorCode: error.errorCode,
    };
  }
  return responseApi;
}


export const convertDates = (obj: any): any => {
  if (Array.isArray(obj)) return obj.map(convertDates);
  if (obj && typeof obj === 'object') {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [key, convertDates(value)])
    );
  }
  if (typeof obj === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(obj)) {
    const date = new Date(obj);
    if (!isNaN(date.getTime())) return date;
  }
  return obj;
};

export const formatDate = (date: Date) => {
  if (typeof date === 'string') {
      date = new Date(date);
  }
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
      return "Today"
  } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday"
  } else {
      return date.toLocaleDateString()
  }
};

export const formatTime = (date: Date) => {
  if (typeof date === 'string') {
      date = new Date(date);
  }
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};
