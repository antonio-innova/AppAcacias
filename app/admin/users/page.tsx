'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { Toast } from '@/components/ui/Toast';

export default function AdminUsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const { supabase } = await import('@/lib/supabaseClient');
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setUsers(data || []);
        } catch (error) {
            console.error(error);
            setToast({ message: 'Error al cargar usuarios', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId: string, newRole: string) => {
        try {
            const { supabase } = await import('@/lib/supabaseClient');
            const { error } = await supabase
                .from('users')
                .update({ role: newRole })
                .eq('id', userId);

            if (error) throw error;

            setToast({ message: 'Rol actualizado', type: 'success' });
            fetchUsers();
        } catch (error: any) {
            setToast({ message: error.message, type: 'error' });
        }
    };

    return (
        <div className="min-h-screen bg-surface-muted p-4">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-2xl font-bold text-primary-mustard mb-6">Gestión de Usuarios</h1>

                <Card>
                    <Table headers={['Nombre', 'Email', 'Rol Actual', 'Acciones']}>
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.full_name || 'Sin nombre'}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">{user.email || 'N/A'}</td>
                                <td className="px-6 py-4">
                                    <Badge variant={user.role === 'admin' ? 'danger' : 'default'}>{user.role}</Badge>
                                </td>
                                <td className="px-6 py-4">
                                    <Select
                                        options={[
                                            { value: 'nuevo_alumno', label: 'Nuevo Alumno' },
                                            { value: 'estudiante', label: 'Estudiante' },
                                            { value: 'representante', label: 'Representante' },
                                            { value: 'profesor', label: 'Profesor' },
                                            { value: 'admin', label: 'Admin' },
                                            { value: 'cobranza', label: 'Cobranza' },
                                        ]}
                                        value={user.role}
                                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                        className="w-40 text-sm"
                                    />
                                </td>
                            </tr>
                        ))}
                    </Table>
                </Card>
            </div>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
