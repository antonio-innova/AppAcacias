'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useRequireAuth } from '@/hooks/useAuth';
import { QRCodeCanvas } from 'qrcode.react';

interface QrResponse {
    ok: boolean;
    token: string;
    colegioId: string;
    rotationSeconds: number;
    step: number;
    issuedAtIso: string;
    expiresAtIso: string;
    error?: string;
}

function formatCountdown(ms: number) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function EntradaSalidaQrPage() {
    // Mostrarlo solo a personal/admin para evitar que cualquiera lo renderice desde la web
    const { loading } = useRequireAuth(['admin', 'personal', 'personal_cafetin', 'coordinador', 'profesor']);

    const [data, setData] = useState<QrResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [now, setNow] = useState(Date.now());

    const expiresAtMs = useMemo(() => (data ? Date.parse(data.expiresAtIso) : 0), [data]);
    const msLeft = expiresAtMs ? expiresAtMs - now : 0;

    const fetchQr = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const res = await fetch('/api/entradas-salidas/qr', { cache: 'no-store' });
            const json = (await res.json()) as QrResponse;
            if (!res.ok || !json.ok) throw new Error(json.error || 'No se pudo generar el QR');

            setData(json);
        } catch (e: any) {
            setError(e?.message || 'Error generando QR');
            setData(null);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (loading) return;
        fetchQr();
    }, [loading]);

    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 250);
        return () => clearInterval(t);
    }, []);

    useEffect(() => {
        if (!data) return;
        if (msLeft <= 0) fetchQr();
    }, [msLeft, data]);

    if (loading) return <LoadingSpinner fullScreen text="Cargando..." />;

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
            <Card className="w-full max-w-xl p-6">
                <div className="text-center mb-6">
                    <div className="text-5xl mb-2">🟨</div>
                    <h1 className="text-2xl font-bold text-neutral-900">QR Dinámico de Entrada/Salida</h1>
                    <p className="text-sm text-gray-600">
                        Este código cambia automáticamente para evitar reutilización.
                    </p>
                </div>

                {error ? (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                        {error}
                    </div>
                ) : null}

                <div className="flex flex-col items-center gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                        {isLoading || !data ? (
                            <div className="w-[280px] h-[280px] flex items-center justify-center">
                                <LoadingSpinner text="Generando QR..." />
                            </div>
                        ) : (
                            <QRCodeCanvas value={data.token} size={280} includeMargin />
                        )}
                    </div>

                    {data ? (
                        <div className="text-center">
                            <p className="text-sm text-gray-600">Expira en</p>
                            <p className="text-4xl font-bold text-neutral-900 tabular-nums">{formatCountdown(msLeft)}</p>
                            <p className="mt-2 text-xs text-gray-500">
                                Colegio: <span className="font-mono">{data.colegioId}</span> · Rotación:{' '}
                                <span className="font-mono">{data.rotationSeconds}s</span>
                            </p>
                        </div>
                    ) : null}

                    <button
                        onClick={fetchQr}
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors"
                    >
                        🔄 Regenerar ahora
                    </button>
                </div>
            </Card>
        </div>
    );
}

