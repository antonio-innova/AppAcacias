import { NextResponse } from 'next/server';

export async function GET() {
    const startTime = Date.now();
    
    // Simular un poco de trabajo
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const endTime = Date.now();
    
    return NextResponse.json({
        message: 'pong',
        timestamp: new Date().toISOString(),
        processingTime: endTime - startTime,
        success: true
    });
}

export async function OPTIONS() {
    return NextResponse.json({});
}
