import { getCookie } from 'actions/cookie.actions';
import { NextRequest, NextResponse } from 'next/server';


interface LoginResponse {
    code: string,
    message: string,
    error: string,
    data: any
}

export interface LoginDTO {
    username: string,
    password: string
}

const WEBSOCKET_URL = process.env.WEBSOCKET_URL! || 'http://localhost:3001';

export async function handler(req: NextRequest, method: string) {
  const { pathname, search } = new URL(req.url);
  const path = pathname.replace('/api/proxy', ''); // strip the /api/proxy prefix
  const targetUrl = `${WEBSOCKET_URL}${path}${search}`;
  const cookie = await getCookie('token');

  console.log('Cookie Handler: ', cookie);
  const headers = new Headers(req.headers);
  headers.set('Authorization', `Bearer ${cookie}`);

  let body: BodyInit | undefined;

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const json = await req.json();
      body = JSON.stringify(json);
    } else {
      body = await req.text(); // handle other content-types like form data
    }
  }

  const response = await fetch(targetUrl, {
    method,
    headers,
    body,
  });

  let data = null;
  if(response.headers && response.headers.get('content-type') != 'application/json'){
    data = response.body;
  }else{
    data = await response.text();
  }
  return new NextResponse(data, {
    status: response.status,
    headers: response.headers,
  });
}
