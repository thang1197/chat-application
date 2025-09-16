import { handler } from '@utility';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  return handler(req, 'GET');
}

export async function POST(req: NextRequest) {
  return handler(req, 'POST');
}

export async function PUT(req: NextRequest) {
  return handler(req, 'PUT');
}

export async function DELETE(req: NextRequest) {
  return handler(req, 'DELETE');
}
