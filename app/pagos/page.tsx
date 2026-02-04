'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { FileUploader } from '@/components/ui/FileUploader';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { Table } from '@/components/ui/Table';

export default function PagosPage() {
    const [pagos, setPagos] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        monto: '',
        metodo_pago: 'transferencia',
        referencia: '',
        concepto: '',
    });
    const [file, setFile] = useState<File | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        fetchPagos();
    }, []);

    const fetchPagos = async () => {
        try {
            const token = (await import('@/lib/supabaseClient')).supabase.auth.getSession().then(({ data }: any) => data.session?.access_token);
            const res = await fetch('/api/pagos', {
                headers: { 'Authorization': `Bearer ${await token}` }
            });
            if (res.ok) {
                setPagos(await res.json());
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // 1. Upload file (simplified)
        // 2. Create payment record
        try {
            const token = (await import('@/lib/supabaseClient')).supabase.auth.getSession().then(({ data }: any) => data.session?.access_token);
            const res = await fetch('/api/pagos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${await token}`
                },
                body: JSON.stringify({
                    ...formData,
                    comprobante_url: file ? 'fake_url_for_demo' : null // In real app, upload first
                })
            });

            if (!res.ok) throw new Error('Error al registrar pago');

            setToast({ message: 'Pago registrado', type: 'success' });
            setShowForm(false);
            fetchPagos();
        } catch (error: any) {
            setToast({ message: error.message, type: 'error' });
        }
    };

    return (
        <div className="min-h-screen bg-surface-muted p-4">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-primary-mustard">Pagos y Cobranza</h1>
                    <Button onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Ver Historial' : 'Registrar Pago'}
                    </Button>
                </div>

                {showForm ? (
                    <Card title="Registrar Nuevo Pago">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input label="Monto" type="number" value={formData.monto} onChange={e => setFormData({ ...formData, monto: e.target.value })} required />
                                <Select
                                    label="Método de Pago"
                                    options={[{ value: 'transferencia', label: 'Transferencia' }, { value: 'pago_movil', label: 'Pago Móvil' }]}
                                    value={formData.metodo_pago}
                                    onChange={e => setFormData({ ...formData, metodo_pago: e.target.value })}
                                />
                            </div>
                            <Input label="Referencia / # Comprobante" value={formData.referencia} onChange={e => setFormData({ ...formData, referencia: e.target.value })} required />
                            <Input label="Concepto (Mensualidad, Inscripción...)" value={formData.concepto} onChange={e => setFormData({ ...formData, concepto: e.target.value })} required />
                            <FileUploader label="Comprobante (Captura)" onChange={setFile} fileName={file?.name} />

                            <div className="flex justify-end gap-2 mt-4">
                                <Button variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
                                <Button type="submit">Enviar Pago</Button>
                            </div>
                        </form>
                    </Card>
                ) : (
                    <Card>
                        <Table headers={['Fecha', 'Concepto', 'Monto', 'Método', 'Estado']}>
                            {pagos.map((pago) => (
                                <tr key={pago.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(pago.created_at).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{pago.concepto}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${pago.monto}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{pago.metodo_pago}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Badge variant={pago.status === 'verificado' ? 'success' : pago.status === 'rechazado' ? 'danger' : 'warning'}>
                                            {pago.status}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                            {pagos.length === 0 && !loading && (
                                <tr><td colSpan={5} className="px-6 py-4 text-center text-gray-500">No hay pagos registrados</td></tr>
                            )}
                        </Table>
                    </Card>
                )}
            </div>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
