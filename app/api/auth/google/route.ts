import { NextRequest, NextResponse } from 'next/server'

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI!;
const GOOGLE_AUTH_URI = process.env.GOOGLE_AUTH_URI!;
const SCOPES = ['openid', 'profile', 'email']

export async function GET() {
  const googleAuthUrl = new URL(GOOGLE_AUTH_URI)

  googleAuthUrl.searchParams.set('client_id', CLIENT_ID)
  googleAuthUrl.searchParams.set('redirect_uri', REDIRECT_URI)
  googleAuthUrl.searchParams.set('response_type', 'code')
  googleAuthUrl.searchParams.set('scope', SCOPES.join(' '))
  googleAuthUrl.searchParams.set('access_type', 'offline')
  googleAuthUrl.searchParams.set('prompt', 'consent')

  return NextResponse.redirect(googleAuthUrl.toString())
}