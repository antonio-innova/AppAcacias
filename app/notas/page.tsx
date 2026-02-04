'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { useRequireAuth } from '@/hooks/useAuth';
import { apiJson } from '@/lib/apiClient';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import Image from 'next/image';

const LOTTIE_SIZE = 'w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 min-h-[96px]';

interface Materia {
    _id: string;
    nombre: string;
    codigo: string;
    profesor?: string;
}

interface Aula {
    _id: string;
    nombre: string;
    año: string;
    seccion: string;
    materias: Materia[];
}

interface Estudiante {
    _id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
}

interface Actividad {
    _id: string;
    nombre: string;
    descripcion: string;
    fechaCreacion: string;
    fechaEntrega: string | null;
    puntosMaximos: number;
    calificacion: number | null;
    observaciones: string;
    porcentaje: number;
    momento: number;
}

export default function NotasPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();

    const [estudiante, setEstudiante] = useState<Estudiante | null>(null);
    const [aulas, setAulas] = useState<Aula[]>([]);
    const [selectedAula, setSelectedAula] = useState<Aula | null>(null);
    const [selectedMateria, setSelectedMateria] = useState<Materia | null>(null);
    const [actividades, setActividades] = useState<Actividad[]>([]);
    const [promedio, setPromedio] = useState<string>('0.00');
    const [loading, setLoading] = useState(false);
    const [loadingActividades, setLoadingActividades] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [cedula, setCedula] = useState('');
    const [step, setStep] = useState<'cedula' | 'aulas' | 'materias' | 'actividades'>('cedula');
    const [autoSearchDone, setAutoSearchDone] = useState(false);

    useEffect(() => {
        if (authLoading) return;
        if (autoSearchDone) return;

        // Si el usuario tiene cédula en su perfil, usarla automáticamente (una sola vez)
        if (profile?.cedula) {
            setAutoSearchDone(true);
            setCedula(profile.cedula);
            buscarEstudiante(profile.cedula);
            return;
        }

        setAutoSearchDone(true);
    }, [authLoading, profile]);

    const buscarEstudiante = async (cedulaBuscar: string) => {
        try {
            setLoading(true);
            console.log('🔍 [NUEVO] Iniciando búsqueda de estudiante:', cedulaBuscar);

            // Usar el nuevo endpoint optimizado para notas
            const data = await apiJson<{
                success: boolean;
                estudiante?: Estudiante;
                aulas?: Aula[];
                tiempo?: number;
                error?: string;
            }>(`/api/notas/buscar-estudiante?cedula=${cedulaBuscar}`, {
                timeout: 15000, // 15 segundos - más corto
                retries: 1,
                // cache: false es el valor por defecto
            });

            if (data.success && data.estudiante && data.aulas) {
                console.log('✅ [NUEVO] Estudiante encontrado:', data.estudiante.nombres, `(${data.tiempo}ms)`);
                setEstudiante(data.estudiante);
                setAulas(data.aulas);
                setStep('aulas');
                setToast({ message: '¡Estudiante encontrado!', type: 'success' });
            } else {
                throw new Error(data.error || 'Error desconocido');
            }
        } catch (error: any) {
            console.error('❌ [NUEVO] Error buscando estudiante:', error.message);
            
            let errorMessage = 'Error al buscar estudiante';
            
            if (error.name === 'AbortError') {
                errorMessage = 'La búsqueda tardó demasiado. Intenta nuevamente.';
            } else if (error.message?.includes('timeout') || error.message?.includes('Timeout')) {
                errorMessage = 'La consulta tardó demasiado. Verifica tu conexión.';
            } else if (error.message?.includes('no encontrado') || error.message?.includes('not found')) {
                errorMessage = 'No se encontró un estudiante con esa cédula. Verifica el número ingresado.';
            } else if (error.message) {
                errorMessage = error.message;
            } else if (error.error) {
                errorMessage = error.error;
            }
            
            setToast({ message: errorMessage, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitCedula = (e: React.FormEvent) => {
        e.preventDefault();
        if (cedula.trim()) {
            buscarEstudiante(cedula.trim());
        }
    };

    const seleccionarAula = (aula: Aula) => {
        setSelectedAula(aula);
        setStep('materias');
    };

    const seleccionarMateria = async (materia: Materia) => {
        try {
            setLoadingActividades(true);
            setSelectedMateria(materia);

            // Usar cliente API optimizado
            const data = await apiJson<{
                actividades: Actividad[];
                promedio: string;
            }>(
                `/api/notas/obtener-actividades?materiaId=${materia._id}&estudianteId=${estudiante?._id}`,
                {
                    timeout: 15000, // 15 segundos
                    retries: 1,
                    // cache: false es el valor por defecto
                }
            );

            console.log('✅ [NUEVO] Actividades cargadas:', data.actividades?.length);
            setActividades(data.actividades || []);
            setPromedio(data.promedio || '0.00');
            setStep('actividades');
        } catch (error: any) {
            console.error('❌ [NUEVO] Error cargando actividades:', error.message);
            const errorMessage =
                error.name === 'AbortError'
                    ? 'La carga tardó demasiado. Por favor, intenta nuevamente.'
                    : 'Error al cargar actividades: ' + (error.message || 'Error desconocido');
            setToast({ message: errorMessage, type: 'error' });
        } finally {
            setLoadingActividades(false);
        }
    };

    const volverAMaterias = () => {
        setSelectedMateria(null);
        setActividades([]);
        setStep('materias');
    };

    const volverAAulas = () => {
        setSelectedAula(null);
        setSelectedMateria(null);
        setActividades([]);
        setStep('aulas');
    };

    const getColorByNota = (nota: number, notaMaxima: number) => {
        const porcentaje = (nota / notaMaxima) * 100;
        if (porcentaje >= 80) return 'text-green-600 bg-green-100';
        if (porcentaje >= 60) return 'text-yellow-600 bg-yellow-100';
        return 'text-red-600 bg-red-100';
    };

    const formatDate = (value?: string | null) => {
        if (!value) return null;
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return null;
        return date.toLocaleDateString();
    };

    const getIconByTipo = (tipo: string | undefined | null) => {
        if (!tipo) {
            return '📄';
        }

        const normalizedTipo = String(tipo).toLowerCase();

        switch (normalizedTipo) {
            case 'examen':
                return '📝';
            case 'tarea':
                return '📚';
            case 'proyecto':
                return '🎯';
            case 'exposicion':
                return '🎤';
            case 'practica':
                return '⚗️';
            default:
                return '📄';
        }
    };

    

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50">
            {/* Fondo con imagen */}
            <Image
                src="/image.png"
                alt="Fondo de notas"
                fill
                priority
                sizes="100vw"
                className="object-cover opacity-25 pointer-events-none"
            />

            {/* Ocultar navegación inferior si existe */}
            <style jsx global>{`
                .fixed.bottom-0 {
                    display: none !important;
                }
            `}</style>

            <div className="relative min-h-screen flex flex-col items-center justify-center w-full px-4 py-6 sm:px-6 sm:py-8 md:px-8 md:py-10 pb-24 sm:pb-28 md:pb-32 z-10 overflow-y-auto">
                <div className="relative max-w-7xl mx-auto w-full flex flex-col items-center justify-center">
                {/* PASO 1: Ingresar Cédula */}
                {step === 'cedula' && (
                    <Card className="p-4 sm:p-6 md:p-8 max-w-md mx-auto w-full">
                        <div className="text-center mb-6">
                            <div className="relative inline-flex justify-center items-center mb-4">
                                <LottieAnimation path="/NoteGrade.json" className={`${LOTTIE_SIZE} relative`} />
                                <LottieAnimation path="/magnifier.json" className={`${LOTTIE_SIZE} absolute inset-0 z-10 pointer-events-none`} />
                            </div>
                            <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                                Consultar Notas
                            </h2>
                            <p className="text-gray-600">
                                Ingresa tu cédula para ver tus calificaciones
                            </p>
                        </div>

                        <form onSubmit={handleSubmitCedula} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Cédula
                                </label>
                                <input
                                    type="text"
                                    value={cedula}
                                    onChange={(e) => setCedula(e.target.value)}
                                    placeholder="Ej: 034035694"
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none transition-colors"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold py-4 rounded-xl transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Buscando...' : 'Buscar Estudiante'}
                            </button>
                            
                        </form>
                    </Card>
                )}

                {/* PASO 2: Seleccionar Aula */}
                {step === 'aulas' && (
                    <div>
                        <div className="mb-6">
                            <button
                                onClick={() => setStep('cedula')}
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-4"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                                Cambiar estudiante
                            </button>
                            <h2 className="text-2xl font-bold text-neutral-900 mb-2">Mis Aulas</h2>
                            <p className="text-gray-600">Selecciona un aula para ver las materias</p>
                        </div>

                        {aulas.length === 0 ? (
                            <Card className="p-12 text-center">
                                <div className="text-6xl mb-4">📭</div>
                                <h3 className="text-xl font-bold text-neutral-900 mb-2">
                                    No hay aulas registradas
                                </h3>
                                <p className="text-gray-600">
                                    Este estudiante no está inscrito en ningún aula
                                </p>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {aulas.map((aula) => (
                                    <Card
                                        key={aula._id}
                                        className="p-6 hover:shadow-xl transition-all cursor-pointer transform hover:scale-105"
                                        onClick={() => seleccionarAula(aula)}
                                    >
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                                {aula.año}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg text-neutral-900">
                                                    {aula.año}° Año - Sección {aula.seccion}
                                                </h3>
                                                <p className="text-sm text-gray-600">
                                                    {aula.materias.length} materias
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                            <span className="text-sm text-gray-500">Ver materias</span>
                                            <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* PASO 3: Seleccionar Materia */}
                {step === 'materias' && selectedAula && (
                    <div>
                        <div className="mb-6">
                            <button
                                onClick={volverAAulas}
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-4"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                                Volver a aulas
                            </button>
                            <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                                {selectedAula.año}° Año - Sección {selectedAula.seccion}
                            </h2>
                            <p className="text-gray-600">Selecciona una materia para ver las actividades</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {selectedAula.materias.map((materia) => (
                                <Card
                                    key={materia._id}
                                    className="p-6 hover:shadow-xl transition-all cursor-pointer transform hover:scale-105 bg-gradient-to-br from-white to-red-50"
                                    onClick={() => seleccionarMateria(materia)}
                                >
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg">
                                            📚
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-bold text-lg text-neutral-900">
                                                {materia.nombre}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                {materia.codigo}
                                            </p>
                                        </div>
                                    </div>
                                    {materia.profesor && (
                                        <div className="pt-4 border-t border-gray-100">
                                            <p className="text-sm text-gray-500">
                                                👨‍🏫 {materia.profesor}
                                            </p>
                                        </div>
                                    )}
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* PASO 4: Ver Actividades */}
                {step === 'actividades' && selectedMateria && (
                    <div>
                        <div className="mb-6">
                            <button
                                onClick={volverAMaterias}
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-4"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                                Volver a materias
                            </button>
                            <h2 className="text-2xl font-bold text-neutral-900 mb-1">
                                {selectedMateria.nombre}
                            </h2>
                            <div className="text-gray-600">
                                Actividades y calificaciones
                                {selectedMateria.profesor && (
                                    <span className="ml-3 text-sm text-gray-500">👨‍🏫 {selectedMateria.profesor}</span>
                                )}
                            </div>
                        </div>

                        {/* Card de Promedio */}
                        <Card className="p-8 mb-6 text-center bg-gradient-to-br from-red-500 to-orange-500 text-white">
                            <p className="text-white/90 mb-2 font-semibold">Promedio de la Materia</p>
                            <div className="text-6xl font-bold mb-2">
                                {promedio} <span className="text-3xl text-white/70">/ 20</span>
                            </div>
                            <p className="text-sm text-white/80">
                                {actividades.filter(a => a.calificacion !== null).length} de {actividades.length} actividades calificadas
                            </p>
                        </Card>

                        {/* Lista de Actividades */}
                        {loadingActividades ? (
                            <div className="flex justify-center py-12">
                                <LoadingSpinner size="lg" text="Cargando actividades..." />
                            </div>
                        ) : actividades.length === 0 ? (
                            <Card className="p-12 text-center">
                                <div className="text-6xl mb-4">📭</div>
                                <h3 className="text-xl font-bold text-neutral-900 mb-2">
                                    No hay actividades registradas
                                </h3>
                                <p className="text-gray-600">
                                    Aún no se han registrado actividades para esta materia
                                </p>
                            </Card>
                        ) : (
                            <div className="space-y-4">
                                {actividades.map((actividad) => (
                                    <Card
                                        key={actividad._id}
                                        className="p-6 hover:shadow-lg transition-all"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-start gap-4 flex-1">
                                                {/* Icon */}
                                                <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">
                                                    📄
                                                </div>

                                                {/* Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h3 className="font-bold text-neutral-900 text-lg">
                                                            {actividad.nombre}
                                                        </h3>
                                                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                                                            Actividad
                                                        </span>
                                                    </div>

                                                    {actividad.descripcion && (
                                                        <p className="text-sm text-gray-600 mb-2">
                                                            {actividad.descripcion}
                                                        </p>
                                                    )}

                                                    <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                                                        {formatDate(actividad.fechaCreacion) && (
                                                            <span className="flex items-center gap-1">
                                                                📅 {formatDate(actividad.fechaCreacion)}
                                                            </span>
                                                        )}
                                                        {formatDate(actividad.fechaEntrega) && (
                                                            <span className="flex items-center gap-1">
                                                                ⏰ Entrega: {formatDate(actividad.fechaEntrega)}
                                                            </span>
                                                        )}
                                                        {typeof actividad.momento === 'number' && (
                                                            <span className="flex items-center gap-1">
                                                                🧭 Momento: {actividad.momento}
                                                            </span>
                                                        )}
                                                        {actividad.porcentaje && (
                                                            <span className="flex items-center gap-1">
                                                                📊 {actividad.porcentaje}% del total
                                                            </span>
                                                        )}
                                                    </div>

                                                    {actividad.observaciones && actividad.calificacion !== null && (
                                                        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                                            <p className="text-sm text-gray-700">
                                                                <span className="font-semibold">Observaciones:</span> {actividad.observaciones}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Nota / Estado */}
                                            <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                                {typeof actividad.calificacion === 'number' && typeof actividad.puntosMaximos === 'number' && actividad.puntosMaximos > 0 ? (
                                                    <>
                                                        <div className={`px-4 py-2 rounded-xl font-bold text-center min-w-[80px] ${getColorByNota(actividad.calificacion, actividad.puntosMaximos)}`}>
                                                            <div className="text-2xl">
                                                                {actividad.calificacion.toFixed(1)}
                                                            </div>
                                                            <div className="text-xs opacity-75">
                                                                / {actividad.puntosMaximos}
                                                            </div>
                                                        </div>
                                                        <span className="text-xs text-gray-500">
                                                            {((actividad.calificacion / actividad.puntosMaximos) * 100).toFixed(0)}%
                                                        </span>
                                                        <span className="text-[11px] text-gray-400 mt-1">
                                                            Estado: Calificado
                                                        </span>
                                                    </>
                                                ) : (
                                                    <div className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl font-semibold text-sm">
                                                        ⏳ Pendiente
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                )}
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
