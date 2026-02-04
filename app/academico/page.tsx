'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function AcademicoPage() {
    const [activeTab, setActiveTab] = useState<'notas' | 'asistencia'>('notas');
    const [notas, setNotas] = useState<any[]>([]);
    const [asistencias, setAsistencias] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // NOTA: Las APIs de académico requieren backend MongoDB.
            // Deshabilitadas para versión estática.
            await new Promise(resolve => setTimeout(resolve, 500));
            setNotas([]);
            setAsistencias([]);

            /*
            const token = (await import('@/lib/supabaseClient')).supabase.auth.getSession().then(({ data }) => data.session?.access_token);
            const headers = { 'Authorization': `Bearer ${await token}` };

            if (activeTab === 'notas') {
                const res = await fetch('/api/academic/grades', { headers });
                if (res.ok) setNotas(await res.json());
            } else {
                const res = await fetch('/api/academic/attendance', { headers });
                if (res.ok) setAsistencias(await res.json());
            }
            */
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-surface-muted p-4">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-2xl font-bold text-primary-mustard mb-6">Información Académica</h1>

                <div className="flex gap-4 mb-6">
                    <Button
                        variant={activeTab === 'notas' ? 'primary' : 'secondary'}
                        onClick={() => setActiveTab('notas')}
                    >
                        Notas / Calificaciones
                    </Button>
                    <Button
                        variant={activeTab === 'asistencia' ? 'primary' : 'secondary'}
                        onClick={() => setActiveTab('asistencia')}
                    >
                        Asistencia
                    </Button>
                </div>

                <Card>
                    {activeTab === 'notas' ? (
                        <Table headers={['Materia', 'Lapso', 'Valor', 'Observaciones']}>
                            {notas.map((nota) => (
                                <tr key={nota.id}>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{nota.materias?.nombre || 'General'}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{nota.lapso}</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{nota.valor}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{nota.observaciones}</td>
                                </tr>
                            ))}
                            {notas.length === 0 && !loading && (
                                <tr><td colSpan={4} className="px-6 py-4 text-center text-gray-500">No hay notas registradas</td></tr>
                            )}
                        </Table>
                    ) : (
                        <Table headers={['Fecha', 'Materia', 'Estado']}>
                            {asistencias.map((asistencia) => (
                                <tr key={asistencia.id}>
                                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(asistencia.fecha).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900">{asistencia.materia_id || 'General'}</td>
                                    <td className="px-6 py-4">
                                        <Badge variant={asistencia.status === 'presente' ? 'success' : asistencia.status === 'justificado' ? 'warning' : 'danger'}>
                                            {asistencia.status}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                            {asistencias.length === 0 && !loading && (
                                <tr><td colSpan={3} className="px-6 py-4 text-center text-gray-500">No hay registros de asistencia</td></tr>
                            )}
                        </Table>
                    )}
                </Card>
            </div>
        </div>
    );
}
