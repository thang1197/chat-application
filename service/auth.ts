import { ExternalApiResponse, ResponseApi } from "@models/api";
import { LoginInfo } from "@models/auth";
import { generateError, generateResponse, instance } from "@utility";
import { AxiosHeaders } from "axios";
import { HttpError, HttpStatusCode } from '@exception';

export type UserLoginInfo = {
    username: string,
    token: string,
    role: string,
};

const apiKey = process.env.API_KEY || "";
const AUTH_SERVER_URL = process.env.AUTH_SERVER_URL || "http://localhost:3002/api/v1";

export async function login(loginInfo: LoginInfo, deviceId: string): Promise<ResponseApi> {
    try {
        const result = await instance.post("/auth/login", loginInfo, {
            headers: new AxiosHeaders({
                "x-api-key": apiKey,
                "x-device-id": deviceId
            }),
            baseURL: AUTH_SERVER_URL
        });

        const userInfoLogin: UserLoginInfo = {
            username: result.data.data.user.username,
            token: result.data.data.user.token,
            role: result.data.data.user.role
        };

        return generateResponse(HttpStatusCode.OK, userInfoLogin);
    } catch (error) {
        throw error;
    }
}

export interface SignupInfo {
    username: string;
    password: string;
    email: string;
};

export async function signup(loginInfo: LoginInfo): Promise<ResponseApi> {
    try {
        const result = await instance.post("/auth/signup", loginInfo, {
            headers: new AxiosHeaders({
                "x-api-key": apiKey
            }),
            baseURL: AUTH_SERVER_URL
        });

        const userInfoLogin: UserLoginInfo = {
            username: result.data.data.user.username,
            token: result.data.data.user.token,
            role: result.data.data.user.role
        };

        return generateResponse(HttpStatusCode.OK, userInfoLogin);
    } catch (error: any) {
        throw error;
    }
}

export async function verifyOTP({ otp, username, deviceId }: { otp: string, username: string, deviceId: string }): Promise<ExternalApiResponse<{ user: { username: string, token: string } }>> {
    try {
        const result = await instance.post<ExternalApiResponse<{ user: { username: string, token: string } }>>('/auth/verify-otp', {
            otp,
            username
        }, {
            headers: new AxiosHeaders({
                'x-device-id': deviceId,
                'x-api-key': apiKey
            }),
            baseURL: AUTH_SERVER_URL
        });
        return result.data;
    } catch (error) {
        throw error;
    }
}