"use server"
import { cookies } from 'next/headers'
import { LoginInfo } from '@models/auth';
import { AuthService } from '@service/index';
import { ResponseApi } from '@models/api';
import { HttpError, HttpStatusCode } from '@exception';
import { verifyToken, JwtDecoded, generateError, generateResponse } from '@utility';

export async function login(loginInfo: LoginInfo, deviceId: string): Promise<ResponseApi> {
    try {
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        const resultApi = await AuthService.login(loginInfo, deviceId);

        if (resultApi.success) {
            const cookieStore = await cookies();

            const JwtDecoded = verifyToken(resultApi.responseBody.token);
            if (JwtDecoded) {
                cookieStore.set('token', resultApi.responseBody.token, {
                    httpOnly: true,
                    secure: true,
                    expires: new Date(JwtDecoded.exp * 1000),
                    sameSite: 'lax',
                    path: '/',
                })
            }
        }
        return resultApi;
    } catch (error) {
        return generateError(error);
    }
}

export async function authenticateToken(token: string): Promise<JwtDecoded | null> {
    try {
        if (token) {
            return verifyToken(token);
        }
    } catch (error) {
        console.log("AuthenticateToken error: ", error);
    }
    return null;
}

export async function verifyOTP({ otp, username, deviceId }: { otp: string, username: string, deviceId: string }): Promise<ResponseApi> {
    try {
        const resultApi = await AuthService.verifyOTP({
            otp,
            username,
            deviceId
        });

        if (resultApi.code === 200) {
            const cookieStore = await cookies();
            const JwtDecoded = verifyToken(resultApi.data.user.token);

            if (JwtDecoded) {
                cookieStore.set('token', resultApi.data.user.token, {
                    httpOnly: true,
                    secure: true,
                    expires: new Date(JwtDecoded.exp * 1000),
                    sameSite: 'lax',
                    path: '/',
                })
            }
        }
        return generateResponse(HttpStatusCode.OK, resultApi);
    } catch (error) {
        return generateError(error);
    }
}