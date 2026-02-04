// Utilidades para manejar CORS en API routes
import { NextResponse } from 'next/server';

export function corsHeaders(origin?: string | null) {
  const allowedOrigins = [
    'http://localhost:3000',
    'http://192.168.0.241:3000',
    'http://localhost',
    'https://192.168.0.241:3000',
    'capacitor://localhost',
    'ionic://localhost',
    'https://localhost',
  ];

  const requestOrigin = origin || '*';
  const isAllowed = allowedOrigins.includes(requestOrigin) || requestOrigin === '*';

  return {
    'Access-Control-Allow-Origin': isAllowed ? requestOrigin : allowedOrigins[0],
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Max-Age': '86400',
  };
}

export function handleCors(request: Request) {
  // Manejar preflight requests
  if (request.method === 'OPTIONS') {
    const origin = request.headers.get('origin');
    return NextResponse.json({}, { headers: corsHeaders(origin) });
  }
  return null;
}

export function addCorsHeaders(response: NextResponse, origin?: string | null) {
  const headers = corsHeaders(origin);
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}
