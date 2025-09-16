import { NextRequest, NextResponse } from 'next/server'
import axios, { AxiosHeaders } from 'axios'
import { AuthService } from '@service/index';
import { instance } from '@utility';

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET!;
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI!;

export async function GET(req: NextRequest) {
    const code = req.nextUrl.searchParams.get('code')
    if (!code) return new NextResponse('No code in callback', { status: 400 })

    try {
        const form = new FormData();
        form.append('code', code);
        form.append('client_id', CLIENT_ID);
        form.append('client_secret', CLIENT_SECRET);
        form.append('redirect_uri', REDIRECT_URI);
        form.append('grant_type', 'authorization_code');

        // Exchange code for tokens
        const { data: tokenRes } = await axios.post(
            'https://oauth2.googleapis.com/token',
            form,
            {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            }
        )

        // Get user info using access token
        const { data: userInfo } = await axios.get(
            'https://www.googleapis.com/oauth2/v3/userinfo',
            {
                headers: { Authorization: `Bearer ${tokenRes.access_token}` },
            }
        )

        console.log('User google info: ', userInfo);
        // You now have userInfo like:
        // { sub, name, email, picture, ... }

        // TODO: set cookie, create session, store user in DB
        if (userInfo) {
            const authenticatedUser = await instance.post('/auth/OAuth2', {

            }, {
                headers: new AxiosHeaders({
                    "x-device-id": ''
                })
            })
        }
        return NextResponse.redirect(`${req.nextUrl.origin}/login`)
    } catch (err) {
        console.error(err)
        return new NextResponse('Failed to authenticate', { status: 500 })
    }
}
