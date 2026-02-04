'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Inasistencia {
    id: string;
    alumno: {
        nombres: string;
        apellidos: string;
    };
    fecha: string;
    materia: {
        nombre: string;
    };
}

export default function JustificarInasistenciaPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [inasistencias, setInasistencias] = useState<Inasistencia[]>([]);
    const [selectedInasistencia, setSelectedInasistencia] = useState<Inasistencia | null>(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        motivo: '',
        detalles: '',
        archivo: null as File | null
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role !== 'representante' && profile.role !== 'padre') {
                router.push('/');
                return;
            }
            fetchInasistencias();
        }
    }, [authLoading, profile]);

    const fetchInasistencias = async () => {
        try {
            setLoading(true);

            // Obtener IDs de los hijos del representante
            const { data: hijos, error: hijosError } = await supabase
                .from('users')
                .select('id, nombres, apellidos')
                .eq('representante_id', user?.id);

            if (hijosError) throw hijosError;

            if (!hijos || hijos.length === 0) {
                setInasistencias([]);
                setLoading(false);
                return;
            }

            const hijosIds = hijos.map((h: any) => h.id);

            // Obtener inasistencias sin justificar
            const { data, error } = await supabase
                .from('asistencia')
                .select(`
                    id,
                    fecha,
                    alumno:users!asistencia_alumno_id_fkey(nombres, apellidos),
                    materia:materias(nombre)
                `)
                .in('alumno_id', hijosIds)
                .eq('presente', false)
                .is('justificacion_id', null)
                .order('fecha', { ascending: false });

            if (error) throw error;

            setInasistencias((data as any) || []);

        } catch (error: any) {
            console.error('Error fetching inasistencias:', error);
            setToast({ message: 'Error al cargar inasistencias', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleJustificar = (inasistencia: Inasistencia) => {
        setSelectedInasistencia(inasistencia);
        setShowModal(true);
        setFormData({
            motivo: '',
            detalles: '',
            archivo: null
        });
    };

    const handleSubmit = async () => {
        if (!selectedInasistencia) return;

        // Validaciones
        if (!formData.motivo || !formData.detalles) {
            setToast({ message: 'Complete todos los campos requeridos', type: 'error' });
            return;
        }

        try {
            // En producción, primero subirías el archivo a Supabase Storage
            // const archivoUrl = await uploadToStorage(formData.archivo);

            // Crear justificación
            const { data: justificacion, error: justError } = await supabase
                .from('justificaciones')
                .insert({
                    asistencia_id: selectedInasistencia.id,
                    motivo: formData.motivo,
                    descripcion: formData.detalles,
                    documento_url: null, // URL del documento subido
                    creado_por: user?.id
                })
                .select()
                .single();

            if (justError) throw justError;

            // Actualizar asistencia con la justificación
            const { error: updateError } = await supabase
                .from('asistencia')
                .update({ justificacion_id: justificacion.id })
                .eq('id', selectedInasistencia.id);

            if (updateError) throw updateError;

            setToast({ message: 'Justificación enviada exitosamente', type: 'success' });
            setShowModal(false);
            fetchInasistencias();

        } catch (error: any) {
            console.error('Error al enviar justificación:', error);
            setToast({ message: 'Error al enviar justificación', type: 'error' });
        }
    };



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Asistencia</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Justificar Inasistencias
                        </h1>
                    </div>
                    <button
                        onClick={() => router.back()}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {inasistencias.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">✅</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            Sin inasistencias pendientes
                        </h3>
                        <p className="text-gray-600">
                            No hay inasistencias sin justificar
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {inasistencias.map((inasistencia) => (
                            <Card key={inasistencia.id} className="p-6 hover:shadow-lg transition-all">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-neutral-900 mb-2">
                                            {inasistencia.alumno.nombres} {inasistencia.alumno.apellidos}
                                        </h3>
                                        <div className="space-y-1 text-sm text-gray-600 mb-4">
                                            <p>
                                                <span className="font-semibold">Materia:</span> {inasistencia.materia.nombre}
                                            </p>
                                            <p>
                                                <span className="font-semibold">Fecha:</span> {new Date(inasistencia.fecha).toLocaleDateString('es-ES', {
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleJustificar(inasistencia)}
                                            className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-6 py-2 rounded-xl transition-colors"
                                        >
                                            Justificar
                                        </button>
                                    </div>
                                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 ml-4">
                                        <span className="text-3xl">❌</span>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal de Justificación */}
            {showModal && selectedInasistencia && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
                        {/* Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-neutral-900">
                                Justificar Inasistencia
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Información de la inasistencia */}
                        <div className="bg-gray-50 rounded-xl p-4 mb-6">
                            <h3 className="font-semibold text-neutral-900 mb-2">Detalles de la Inasistencia</h3>
                            <div className="space-y-1 text-sm text-gray-700">
                                <p><span className="font-semibold">Estudiante:</span> {selectedInasistencia.alumno.nombres} {selectedInasistencia.alumno.apellidos}</p>
                                <p><span className="font-semibold">Materia:</span> {selectedInasistencia.materia.nombre}</p>
                                <p><span className="font-semibold">Fecha:</span> {new Date(selectedInasistencia.fecha).toLocaleDateString('es-ES')}</p>
                            </div>
                        </div>

                        {/* Formulario */}
                        <div className="space-y-4">
                            {/* Motivo */}
                            <div>
                                <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                    Motivo de la Inasistencia *
                                </label>
                                <select
                                    value={formData.motivo}
                                    onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
                                >
                                    <option value="">Seleccione un motivo...</option>
                                    <option value="enfermedad">Enfermedad</option>
                                    <option value="cita_medica">Cita Médica</option>
                                    <option value="emergencia_familiar">Emergencia Familiar</option>
                                    <option value="tramites">Trámites Personales</option>
                                    <option value="duelo">Duelo Familiar</option>
                                    <option value="otro">Otro</option>
                                </select>
                            </div>

                            {/* Detalles */}
                            <div>
                                <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                    Detalles / Descripción *
                                </label>
                                <textarea
                                    value={formData.detalles}
                                    onChange={(e) => setFormData({ ...formData, detalles: e.target.value })}
                                    placeholder="Describa el motivo de la inasistencia..."
                                    rows={4}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none resize-none"
                                />
                            </div>

                            {/* Adjuntar documento */}
                            <div>
                                <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                    Adjuntar Documento (opcional)
                                </label>
                                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-500 transition-colors cursor-pointer">
                                    <input
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                setFormData({ ...formData, archivo: e.target.files[0] });
                                            }
                                        }}
                                        className="hidden"
                                        id="file-upload"
                                    />
                                    <label htmlFor="file-upload" className="cursor-pointer">
                                        <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                        {formData.archivo ? (
                                            <div>
                                                <p className="text-sm font-semibold text-neutral-900 mb-1">{formData.archivo.name}</p>
                                                <p className="text-xs text-gray-500">{(formData.archivo.size / 1024).toFixed(2)} KB</p>
                                            </div>
                                        ) : (
                                            <>
                                                <p className="text-gray-600 mb-1">Click para seleccionar archivo</p>
                                                <p className="text-sm text-gray-400">PDF, JPG, PNG (máx 10MB)</p>
                                            </>
                                        )}
                                    </label>
                                </div>
                                {formData.archivo && (
                                    <button
                                        onClick={() => setFormData({ ...formData, archivo: null })}
                                        className="mt-2 text-sm text-red-500 hover:text-red-700"
                                    >
                                        Eliminar archivo
                                    </button>
                                )}
                            </div>

                            {/* Advertencia */}
                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <span className="text-xl">⚠️</span>
                                    <div className="text-sm text-yellow-800">
                                        <p className="font-semibold mb-1">Importante</p>
                                        <p>La justificación será revisada por el profesor. Asegúrate de proporcionar información verídica y documentación de respaldo cuando sea necesario.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Botones */}
                        <div className="mt-6 space-y-3">
                            <button
                                onClick={() => setShowModal(false)}
                                className="w-full py-3 text-gray-700 font-bold border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSubmit}
                                className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl transition-colors"
                            >
                                Enviar Justificación
                            </button>
                        </div>
                    </Card>
                </div>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

