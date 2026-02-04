'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { FileUploader } from '@/components/ui/FileUploader';
import { Card } from '@/components/ui/Card';
import { DatePicker } from '@/components/ui/DatePicker';
import { Toast } from '@/components/ui/Toast';
import { ProgressIndicator } from '@/components/auth/ProgressIndicator';
import { SuccessScreen } from '@/components/auth/SuccessScreen';

export default function RegisterWizard() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const steps = ['Personal', 'Académico', 'Tutor', 'Documentos', 'Resumen', 'Cita'];

    const [formData, setFormData] = useState({
        // Datos Personales
        nombres: '',
        apellidos: '',
        cedula: '',
        fecha_nacimiento: '',
        telefono: '',
        direccion: '',
        email: '',

        // Datos Académicos
        grado_actual: '',
        promedio_procedencia: '',
        escuela_procedencia: '',
        repitio_grado: 'no',
        procede_mismo_colegio: false,
        turno: '',

        // Datos del Tutor/Representante
        relacion_tutor: '',
        nombre_tutor: '',
        apellido_tutor: '',
        cedula_tutor: '',
        telefono_tutor: '',
        email_tutor: '',
        direccion_tutor: '',
        ocupacion_tutor: '',

        // Agendar Cita
        fecha_cita: '',
        hora_cita: '',
    });

    const [documentos, setDocumentos] = useState({
        partida_nacimiento: null as File | null,
        cedula_estudiante: null as File | null,
        foto_estudiante: null as File | null,
        cedula_representante: null as File | null,
    });

    const isGrado = (value: string) => value.toLowerCase().includes('grado');
    const isPrimerIngreso = (value: string) => value === '1 año' || value === '1 grado';

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        let newFormData = { ...formData };

        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            newFormData = { ...formData, [name]: checked };

            // Si se marca "procede del mismo colegio", limpiar el campo de escuela
            if (name === 'procede_mismo_colegio' && checked) {
                newFormData.escuela_procedencia = '';
            }
        } else {
            newFormData = { ...formData, [name]: value };

            // Si se selecciona un grado/año de primer ingreso, limpiar y deshabilitar campos relacionados
            if (name === 'grado_actual' && isPrimerIngreso(value)) {
                newFormData.escuela_procedencia = '';
                newFormData.promedio_procedencia = '';
                newFormData.repitio_grado = 'no';
                newFormData.procede_mismo_colegio = false;
            }

            // Si es "grado" (1-6 grado), no pedir promedio
            if (name === 'grado_actual' && isGrado(value)) {
                newFormData.promedio_procedencia = '';
            }
        }

        setFormData(newFormData);

        // Auto-save to localStorage
        localStorage.setItem('acacias_inscripcion_draft', JSON.stringify(newFormData));
    };

    // Load draft on mount
    React.useEffect(() => {
        const draft = localStorage.getItem('acacias_inscripcion_draft');
        if (draft) {
            try {
                const parsed = JSON.parse(draft);
                // Asegurar que procede_mismo_colegio siempre sea un booleano
                setFormData({
                    ...parsed,
                    procede_mismo_colegio: parsed.procede_mismo_colegio ?? false
                });
            } catch (error) {
                console.error('Error loading draft:', error);
            }
        }
    }, []);

    const handleNext = () => setStep(step + 1);
    const handleBack = () => setStep(step - 1);

    const handleSubmit = async () => {
        setLoading(true);
        try {
            // Validar documentos obligatorios
            const requiredDocs = ['partida_nacimiento', 'foto_estudiante', 'cedula_representante'];
            const missingDocs = requiredDocs.filter(key => !documentos[key as keyof typeof documentos]);

            if (missingDocs.length > 0) {
                setToast({
                    message: 'Faltan documentos obligatorios. Vuelve al paso de documentos.',
                    type: 'error'
                });
                setLoading(false);
                return;
            }

            // 1. Register User & Complete Inscription
            console.log('📝 Enviando datos de inscripción completa...');
            const res = await fetch('/api/inscripciones/registro-completo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    // Datos personales del estudiante
                    nombres: formData.nombres,
                    apellidos: formData.apellidos,
                    cedula: formData.cedula,
                    fecha_nacimiento: formData.fecha_nacimiento,
                    telefono: formData.telefono,
                    direccion: formData.direccion,
                    // Datos académicos
                    grado_actual: formData.grado_actual,
                    escuela_procedencia: formData.procede_mismo_colegio ? null : formData.escuela_procedencia,
                    promedio_procedencia: formData.promedio_procedencia ? parseFloat(formData.promedio_procedencia) : null,
                    repitio_grado: formData.repitio_grado === 'si',
                    datos_adicionales: {
                        turno: formData.turno || null,
                    },
                    // Datos del tutor/representante
                    relacion_tutor: formData.relacion_tutor,
                    nombre_tutor: formData.nombre_tutor,
                    apellido_tutor: formData.apellido_tutor,
                    cedula_tutor: formData.cedula_tutor,
                    telefono_tutor: formData.telefono_tutor,
                    email_tutor: formData.email_tutor || null,
                    direccion_tutor: formData.direccion_tutor,
                    ocupacion_tutor: formData.ocupacion_tutor || null,
                    // Datos de la cita
                    fecha_cita: formData.fecha_cita || null,
                    hora_cita: formData.hora_cita || null,
                }),
            });

            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || 'Error al registrar inscripción');
            }

            console.log('✅ Inscripción registrada:', data.data.inscripcion_id);

            // 2. Upload Documents to Supabase Storage
            const inscripcionId = data.data.inscripcion_id;
            console.log('📁 Subiendo documentos...');

            for (const [key, file] of Object.entries(documentos)) {
                if (file) {
                    try {
                        const formDataDoc = new FormData();
                        formDataDoc.append('inscripcion_id', inscripcionId);
                        formDataDoc.append('tipo_documento', key);
                        formDataDoc.append('archivo', file);

                        const docRes = await fetch('/api/inscripciones/documentos', {
                            method: 'POST',
                            body: formDataDoc,
                        });

                        const docData = await docRes.json();
                        if (!docRes.ok || !docData.success) {
                            console.warn(`⚠️ Error subiendo ${key}:`, docData.error);
                        } else {
                            console.log(`✅ ${key} subido exitosamente`);
                        }
                    } catch (docError: any) {
                        console.error(`❌ Error subiendo ${key}:`, docError.message);
                        // No lanzar error, solo registrar
                    }
                }
            }

            // 3. Clear the draft
            localStorage.removeItem('acacias_inscripcion_draft');

            // 4. Show success
            setShowSuccess(true);
        } catch (error: any) {
            setToast({ message: error.message || 'Error al procesar inscripción', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    if (showSuccess) {
        return (
            <SuccessScreen
                title="¡Inscripción Exitosa!"
                message="Tu solicitud de inscripción ha sido recibida correctamente"
                icon="🎉"
                onContinue={() => router.push('/login')}
                buttonText="Ir al Login"
                citaInfo={formData.fecha_cita && formData.hora_cita ? {
                    fecha: formData.fecha_cita,
                    hora: formData.hora_cita
                } : undefined}
            />
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-surface-muted to-white">
            {/* Header */}
            <div className="pt-6 pb-4 px-4">
                <div className="max-w-2xl mx-auto">
                    <button
                        onClick={() => router.push('/login')}
                        className="flex items-center gap-2 text-neutral-700 hover:text-neutral-900 mb-6"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Volver
                    </button>

                    <h1 className="text-2xl font-bold text-neutral-900 mb-2">Nuevo Ingreso</h1>
                    <p className="text-neutral-700 mb-6">Complete el formulario para iniciar su inscripción</p>

                    <ProgressIndicator currentStep={step} totalSteps={6} steps={steps} />
                </div>
            </div>

            {/* Formulario */}
            <div className="px-4 pb-8">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        {/* Step 1: Datos Personales */}
                        {step === 1 && (
                            <div className="space-y-5">
                                <div className="text-center mb-6">
                                    <span className="text-5xl mb-2 inline-block">👤</span>
                                    <h2 className="text-xl font-bold text-neutral-900">Datos Personales</h2>
                                    <p className="text-sm text-neutral-700">Información del estudiante</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-900 mb-2">
                                            Nombres *
                                        </label>
                                        <input
                                            name="nombres"
                                            value={formData.nombres}
                                            onChange={handleChange}
                                            placeholder="Nombre(s) del estudiante"
                                            required
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-900 mb-2">
                                            Apellidos *
                                        </label>
                                        <input
                                            name="apellidos"
                                            value={formData.apellidos}
                                            onChange={handleChange}
                                            placeholder="Apellido(s) del estudiante"
                                            required
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-900 mb-2">
                                            Cédula
                                        </label>
                                        <input
                                            name="cedula"
                                            value={formData.cedula}
                                            onChange={handleChange}
                                            placeholder="V-12345678"
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-900 mb-2">
                                            Fecha de Nacimiento *
                                        </label>
                                        <input
                                            type="date"
                                            name="fecha_nacimiento"
                                            value={formData.fecha_nacimiento}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Teléfono *
                                    </label>
                                    <input
                                        name="telefono"
                                        type="tel"
                                        value={formData.telefono}
                                        onChange={handleChange}
                                        placeholder="0414-1234567"
                                        required
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Dirección de Habitación *
                                    </label>
                                    <textarea
                                        name="direccion"
                                        value={formData.direccion}
                                        onChange={handleChange}
                                        placeholder="Calle, Urbanización, Ciudad"
                                        required
                                        rows={2}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                                    />
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                                    <div className="flex items-start gap-3">
                                        <span className="text-xl">🔐</span>
                                        <div>
                                            <h3 className="font-semibold text-neutral-900 mb-1">Credenciales de Acceso</h3>
                                            <p className="text-sm text-neutral-700">Estos datos se usarán para ingresar al sistema</p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Correo Electrónico *
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="correo@ejemplo.com"
                                        required
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
                                </div>


                                <button
                                    onClick={handleNext}
                                    className="w-full bg-brand-red hover:bg-red-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all transform active:scale-95 mt-4"
                                >
                                    Continuar
                                </button>
                            </div>
                        )}

                        {/* Step 2: Datos Académicos */}
                        {step === 2 && (
                            <div className="space-y-5">
                                <div className="text-center mb-6">
                                    <span className="text-5xl mb-2 inline-block">📚</span>
                                    <h2 className="text-xl font-bold text-neutral-900">Datos Académicos</h2>
                                    <p className="text-sm text-neutral-700">Información escolar del estudiante</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Grado a Cursar *
                                    </label>
                                    <select
                                        name="grado_actual"
                                        value={formData.grado_actual}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none"
                                        style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
                                    >
                                        <option value="">Seleccione...</option>
                            <option value="1 grado">1 grado</option>
                            <option value="2 grado">2 grado</option>
                            <option value="3 grado">3 grado</option>
                            <option value="4 grado">4 grado</option>
                            <option value="5 grado">5 grado</option>
                            <option value="6 grado">6 grado</option>
                                        <option value="1 año">1 año</option>
                                        <option value="2 año">2 año</option>
                                        <option value="3 año">3 año</option>
                                        <option value="4 año">4 año</option>
                                        <option value="5 año">5 año</option>
                                    </select>
                                </div>

                    <div>
                        <label className="block text-sm font-medium text-neutral-900 mb-2">
                            Turno *
                        </label>
                        <select
                            name="turno"
                            value={formData.turno}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none"
                            style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
                        >
                            <option value="">Seleccione...</option>
                            <option value="mañana">Mañana</option>
                            <option value="tarde">Tarde</option>
                        </select>
                    </div>

                                <div>
                                    <div className="flex items-center mb-3">
                                        <input
                                            type="checkbox"
                                            name="procede_mismo_colegio"
                                            checked={formData.procede_mismo_colegio ?? false}
                                            onChange={handleChange}
                                disabled={isPrimerIngreso(formData.grado_actual)}
                                            className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                                        />
                                        <label className="ml-2 text-sm font-medium text-neutral-900 cursor-pointer">
                                            Procede del mismo colegio
                                        </label>
                                    </div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Escuela o Lugar de Procedencia
                                    </label>
                                    <input
                                        name="escuela_procedencia"
                                        value={formData.escuela_procedencia}
                                        onChange={handleChange}
                                        placeholder="Nombre de la escuela anterior"
                                        disabled={formData.procede_mismo_colegio || isPrimerIngreso(formData.grado_actual)}
                                        className={`w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${formData.procede_mismo_colegio || isPrimerIngreso(formData.grado_actual)
                                                ? 'opacity-50 cursor-not-allowed' : ''
                                            }`}
                                    />
                                    {formData.procede_mismo_colegio && (
                                        <p className="text-xs text-gray-500 mt-1">El estudiante procede del mismo colegio</p>
                                    )}
                                    {isPrimerIngreso(formData.grado_actual) && (
                                        <p className="text-xs text-gray-500 mt-1">No aplica para primer ingreso</p>
                                    )}
                                </div>

                                {!isGrado(formData.grado_actual) && (
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-900 mb-2">
                                            Promedio de Procedencia
                                        </label>
                                        <input
                                            name="promedio_procedencia"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="20"
                                            value={formData.promedio_procedencia}
                                            onChange={handleChange}
                                            placeholder="18.50"
                                            disabled={isPrimerIngreso(formData.grado_actual)}
                                            className={`w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${isPrimerIngreso(formData.grado_actual) ? 'opacity-50 cursor-not-allowed' : ''
                                                }`}
                                        />
                                        {isPrimerIngreso(formData.grado_actual) && (
                                            <p className="text-xs text-gray-500 mt-1">No aplica para primer ingreso</p>
                                        )}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        ¿Repitió algún grado? *
                                    </label>
                                    <div className={`flex gap-4 ${isPrimerIngreso(formData.grado_actual) ? 'opacity-50' : ''}`}>
                                        <label className={`flex items-center ${isPrimerIngreso(formData.grado_actual) ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                                            <input
                                                type="radio"
                                                name="repitio_grado"
                                                value="no"
                                                checked={formData.repitio_grado === 'no'}
                                                onChange={handleChange}
                                                disabled={isPrimerIngreso(formData.grado_actual)}
                                                className="w-4 h-4 text-primary"
                                            />
                                            <span className="ml-2 text-neutral-900">No</span>
                                        </label>
                                        <label className={`flex items-center ${isPrimerIngreso(formData.grado_actual) ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                                            <input
                                                type="radio"
                                                name="repitio_grado"
                                                value="si"
                                                checked={formData.repitio_grado === 'si'}
                                                onChange={handleChange}
                                                disabled={isPrimerIngreso(formData.grado_actual)}
                                                className="w-4 h-4 text-primary"
                                            />
                                            <span className="ml-2 text-neutral-900">Sí</span>
                                        </label>
                                    </div>
                                    {isPrimerIngreso(formData.grado_actual) && (
                                        <p className="text-xs text-gray-500 mt-1">No aplica para primer ingreso</p>
                                    )}
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={handleBack}
                                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-neutral-900 font-semibold py-4 rounded-xl transition-all"
                                    >
                                        Atrás
                                    </button>
                                    <button
                                        onClick={handleNext}
                                        className="flex-1 bg-brand-red hover:bg-red-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all transform active:scale-95"
                                    >
                                        Continuar
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Datos del Tutor/Representante */}
                        {step === 3 && (
                            <div className="space-y-5">
                                <div className="text-center mb-6">
                                    <span className="text-5xl mb-2 inline-block">👨‍👩‍👧</span>
                                    <h2 className="text-xl font-bold text-neutral-900">Datos del Tutor</h2>
                                    <p className="text-sm text-neutral-700">Información del padre, madre o representante</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Relación con el Estudiante *
                                    </label>
                                    <select
                                        name="relacion_tutor"
                                        value={formData.relacion_tutor}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none"
                                        style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
                                    >
                                        <option value="">Seleccione...</option>
                                        <option value="Padre">Padre</option>
                                        <option value="Madre">Madre</option>
                                        <option value="Representante Legal">Representante Legal</option>
                                        <option value="Tutor">Tutor</option>
                                        <option value="Abuelo/a">Abuelo/a</option>
                                        <option value="Tío/a">Tío/a</option>
                                        <option value="Otro">Otro</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-900 mb-2">
                                            Nombres *
                                        </label>
                                        <input
                                            name="nombre_tutor"
                                            value={formData.nombre_tutor}
                                            onChange={handleChange}
                                            placeholder="Nombre(s)"
                                            required
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-900 mb-2">
                                            Apellidos *
                                        </label>
                                        <input
                                            name="apellido_tutor"
                                            value={formData.apellido_tutor}
                                            onChange={handleChange}
                                            placeholder="Apellido(s)"
                                            required
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-900 mb-2">
                                            Cédula de Identidad *
                                        </label>
                                        <input
                                            name="cedula_tutor"
                                            value={formData.cedula_tutor}
                                            onChange={handleChange}
                                            placeholder="V-12345678"
                                            required
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-900 mb-2">
                                            Teléfono *
                                        </label>
                                        <input
                                            name="telefono_tutor"
                                            type="tel"
                                            value={formData.telefono_tutor}
                                            onChange={handleChange}
                                            placeholder="0414-1234567"
                                            required
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Correo Electrónico *
                                    </label>
                                    <input
                                        type="email"
                                        name="email_tutor"
                                        value={formData.email_tutor}
                                        onChange={handleChange}
                                        placeholder="tutor@ejemplo.com"
                                        required
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Ocupación
                                    </label>
                                    <input
                                        name="ocupacion_tutor"
                                        value={formData.ocupacion_tutor}
                                        onChange={handleChange}
                                        placeholder="Profesión u ocupación"
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Dirección de Habitación *
                                    </label>
                                    <textarea
                                        name="direccion_tutor"
                                        value={formData.direccion_tutor}
                                        onChange={handleChange}
                                        placeholder="Calle, Urbanización, Ciudad"
                                        required
                                        rows={2}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                                    />
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={handleBack}
                                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-neutral-900 font-semibold py-4 rounded-xl transition-all"
                                    >
                                        Atrás
                                    </button>
                                    <button
                                        onClick={handleNext}
                                        className="flex-1 bg-brand-red hover:bg-red-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all transform active:scale-95"
                                    >
                                        Continuar
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 4: Carga de Documentos */}
                        {step === 4 && (
                            <div className="space-y-5">
                                <div className="text-center mb-6">
                                    <span className="text-5xl mb-2 inline-block">📄</span>
                                    <h2 className="text-xl font-bold text-neutral-900">Carga de Documentos</h2>
                                    <p className="text-sm text-neutral-700">Adjunta los documentos requeridos</p>
                                </div>

                                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4">
                                    <div className="flex items-start gap-3">
                                        <span className="text-xl">⚠️</span>
                                        <div className="text-sm">
                                            <p className="font-semibold text-neutral-900 mb-1">Requisitos</p>
                                            <ul className="text-neutral-700 space-y-1">
                                                <li>• Formatos: PDF, JPG, PNG</li>
                                                <li>• Tamaño máximo: 10MB por archivo</li>
                                                <li>• Los documentos marcados con (*) son obligatorios</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* Lista de Documentos */}
                                <div className="space-y-4">
                                    {[
                                        { key: 'partida_nacimiento', label: 'Partida de Nacimiento', required: true },
                                        ...(isGrado(formData.grado_actual) ? [] : [{ key: 'cedula_estudiante', label: 'Cédula del Estudiante', required: false }]),
                                        { key: 'foto_estudiante', label: 'Foto tipo Carnet', required: true },
                                        { key: 'cedula_representante', label: 'Cédula del Representante', required: true },
                                    ].map((doc) => (
                                        <div key={doc.key} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-2">
                                                    {documentos[doc.key as keyof typeof documentos] ? (
                                                        <span className="text-green-500 text-xl">✓</span>
                                                    ) : (
                                                        <span className="text-gray-400 text-xl">○</span>
                                                    )}
                                                    <div>
                                                        <p className="font-medium text-neutral-900">
                                                            {doc.label} {doc.required && <span className="text-brand-red">*</span>}
                                                        </p>
                                                        {documentos[doc.key as keyof typeof documentos] && (
                                                            <p className="text-xs text-gray-600">
                                                                {documentos[doc.key as keyof typeof documentos]!.name}
                                                                ({(documentos[doc.key as keyof typeof documentos]!.size / 1024 / 1024).toFixed(2)} MB)
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {!documentos[doc.key as keyof typeof documentos] ? (
                                                <label className="cursor-pointer block">
                                                    <input
                                                        type="file"
                                                        accept=".pdf,.jpg,.jpeg,.png"
                                                        onChange={(e) => {
                                                            if (e.target.files && e.target.files[0]) {
                                                                setDocumentos({
                                                                    ...documentos,
                                                                    [doc.key]: e.target.files[0]
                                                                });
                                                            }
                                                        }}
                                                        className="hidden"
                                                    />
                                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary transition-colors">
                                                        <span className="text-2xl block mb-1">📤</span>
                                                        <p className="text-sm text-neutral-700">Click para seleccionar</p>
                                                    </div>
                                                </label>
                                            ) : (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => setDocumentos({
                                                            ...documentos,
                                                            [doc.key]: null
                                                        })}
                                                        className="flex-1 text-sm py-2 px-4 bg-white border border-gray-300 rounded-lg text-neutral-900 hover:bg-gray-50"
                                                    >
                                                        Cambiar
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Contador de documentos */}
                                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-neutral-700">Documentos adjuntos:</span>
                                        <span className="font-semibold text-neutral-900">
                                            {Object.values(documentos).filter(d => d !== null).length} / {isGrado(formData.grado_actual) ? 3 : 4}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={handleBack}
                                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-neutral-900 font-semibold py-4 rounded-xl transition-all"
                                    >
                                        Atrás
                                    </button>
                                    <button
                                        onClick={handleNext}
                                        className="flex-1 bg-brand-red hover:bg-red-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all transform active:scale-95"
                                    >
                                        Continuar
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 5: Resumen y Confirmación */}
                        {step === 5 && (
                            <div className="space-y-5">
                                <div className="text-center mb-6">
                                    <span className="text-5xl mb-2 inline-block">✅</span>
                                    <h2 className="text-xl font-bold text-neutral-900">Resumen de Inscripción</h2>
                                    <p className="text-sm text-neutral-700">Verifica que todos los datos sean correctos</p>
                                </div>

                                {/* Datos Personales Card */}
                                <div className="bg-gray-50 rounded-xl p-5">
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="text-xl">👤</span>
                                        <h3 className="font-semibold text-neutral-900">Datos Personales del Estudiante</h3>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Nombres:</span>
                                            <span className="font-medium text-neutral-900 text-right">{formData.nombres}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Apellidos:</span>
                                            <span className="font-medium text-neutral-900 text-right">{formData.apellidos}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Cédula:</span>
                                            <span className="font-medium text-neutral-900 text-right">{formData.cedula || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Fecha de Nacimiento:</span>
                                            <span className="font-medium text-neutral-900 text-right">{formData.fecha_nacimiento}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Teléfono:</span>
                                            <span className="font-medium text-neutral-900 text-right">{formData.telefono}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Email:</span>
                                            <span className="font-medium text-neutral-900 text-right truncate ml-4">{formData.email}</span>
                                        </div>
                                        <div className="flex justify-between items-start">
                                            <span className="text-neutral-700">Dirección:</span>
                                            <span className="font-medium text-neutral-900 text-right max-w-[60%]">{formData.direccion}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Datos Académicos Card */}
                                <div className="bg-gray-50 rounded-xl p-5">
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="text-xl">📚</span>
                                        <h3 className="font-semibold text-neutral-900">Datos Académicos</h3>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Grado:</span>
                                            <span className="font-medium text-neutral-900">{formData.grado_actual}</span>
                                        </div>
                                    <div className="flex justify-between">
                                        <span className="text-neutral-700">Turno:</span>
                                        <span className="font-medium text-neutral-900">{formData.turno || 'N/A'}</span>
                                    </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Escuela de Procedencia:</span>
                                            <span className="font-medium text-neutral-900 text-right max-w-[60%]">{formData.escuela_procedencia || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Promedio:</span>
                                        <span className="font-medium text-neutral-900">
                                            {isGrado(formData.grado_actual) ? 'N/A' : (formData.promedio_procedencia || 'N/A')}
                                        </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">¿Repitió grado?:</span>
                                            <span className="font-medium text-neutral-900">{formData.repitio_grado === 'si' ? 'Sí' : 'No'}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Datos del Tutor Card */}
                                <div className="bg-gray-50 rounded-xl p-5">
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="text-xl">👨‍👩‍👧</span>
                                        <h3 className="font-semibold text-neutral-900">Datos del Representante</h3>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Relación:</span>
                                            <span className="font-medium text-neutral-900">{formData.relacion_tutor}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Nombres:</span>
                                            <span className="font-medium text-neutral-900 text-right">{formData.nombre_tutor} {formData.apellido_tutor}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Cédula:</span>
                                            <span className="font-medium text-neutral-900">{formData.cedula_tutor}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Teléfono:</span>
                                            <span className="font-medium text-neutral-900">{formData.telefono_tutor}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Email:</span>
                                            <span className="font-medium text-neutral-900 text-right truncate ml-4">{formData.email_tutor}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-700">Ocupación:</span>
                                            <span className="font-medium text-neutral-900 text-right">{formData.ocupacion_tutor || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-start">
                                            <span className="text-neutral-700">Dirección:</span>
                                            <span className="font-medium text-neutral-900 text-right max-w-[60%]">{formData.direccion_tutor}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Documentos Card */}
                                <div className="bg-gray-50 rounded-xl p-5">
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="text-xl">📄</span>
                                        <h3 className="font-semibold text-neutral-900">Documentos Adjuntos</h3>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        {[
                                            { key: 'partida_nacimiento', label: 'Partida de Nacimiento', required: true },
                                        ...(isGrado(formData.grado_actual) ? [] : [{ key: 'cedula_estudiante', label: 'Cédula del Estudiante', required: false }]),
                                            { key: 'foto_estudiante', label: 'Foto tipo Carnet', required: true },
                                            { key: 'cedula_representante', label: 'Cédula del Representante', required: true },
                                        ].map((doc) => (
                                            <div key={doc.key} className="flex items-center justify-between">
                                                <span className="text-neutral-700">{doc.label}:</span>
                                                {documentos[doc.key as keyof typeof documentos] ? (
                                                    <span className="text-green-600 font-medium flex items-center gap-1">
                                                        ✓ Adjunto
                                                    </span>
                                                ) : doc.required ? (
                                                    <span className="text-amber-600 font-medium flex items-center gap-1">
                                                        ⚠️ Falta
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-500">Opcional</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4">
                                    <div className="flex items-start gap-3">
                                        <span className="text-xl">ℹ️</span>
                                        <div className="text-sm text-neutral-700">
                                            <p className="font-semibold text-neutral-900 mb-1">¿Qué sigue?</p>
                                            <ul className="space-y-1">
                                                <li>• Se creará tu cuenta en el sistema</li>
                                                <li>• Recibirás un correo de confirmación</li>
                                                <li>• Tu solicitud será revisada en 24-48 horas</li>
                                                <li>• Te contactaremos para agendar una cita</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={handleBack}
                                        disabled={loading}
                                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-neutral-900 font-semibold py-4 rounded-xl transition-all disabled:opacity-50"
                                    >
                                        Atrás
                                    </button>
                                    <button
                                        onClick={handleNext}
                                        disabled={loading}
                                        className="flex-1 bg-brand-red hover:bg-red-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all transform active:scale-95 disabled:opacity-50 disabled:transform-none"
                                    >
                                        Agendar Cita →
                                    </button>
                                </div>
                            </div>
                        )}
                        {/* Step 6: Agendar Cita */}
                        {step === 6 && (
                            <div className="space-y-5">
                                <div className="text-center mb-6">
                                    <span className="text-5xl mb-2 inline-block">📅</span>
                                    <h2 className="text-xl font-bold text-neutral-900">Agendar Cita</h2>
                                    <p className="text-sm text-neutral-700">Selecciona fecha y hora para tu entrevista</p>
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                                    <div className="flex items-start gap-3">
                                        <span className="text-xl">ℹ️</span>
                                        <div className="text-sm">
                                            <p className="font-semibold text-neutral-900 mb-1">¿Qué incluye la cita?</p>
                                            <ul className="text-neutral-700 space-y-1">
                                                <li>• Entrevista con el coordinador académico</li>
                                                <li>• Recorrido por las instalaciones</li>
                                                <li>• Resolución de dudas sobre el proceso</li>
                                                <li>• Duración aproximada: 45 minutos</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* Selector de Fecha */}
                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Fecha de la Cita *
                                    </label>
                                    <input
                                        type="date"
                                        name="fecha_cita"
                                        value={formData.fecha_cita}
                                        onChange={handleChange}
                                        min={new Date().toISOString().split('T')[0]}
                                        required
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
                                </div>

                                {/* Selector de Hora */}
                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-3">
                                        Horario Disponible *
                                    </label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {[
                                            '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
                                            '2:00 PM', '3:00 PM', '4:00 PM'
                                        ].map((hora) => (
                                            <button
                                                key={hora}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, hora_cita: hora })}
                                                className={`py-3 px-4 rounded-xl border-2 font-medium transition-all ${formData.hora_cita === hora
                                                        ? 'bg-primary border-primary text-white shadow-md'
                                                        : 'bg-white border-gray-200 text-neutral-900 hover:border-primary'
                                                    }`}
                                            >
                                                {hora}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Confirmación de la cita */}
                                {formData.fecha_cita && formData.hora_cita && (
                                    <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                                        <div className="flex items-start gap-3">
                                            <span className="text-xl">✓</span>
                                            <div className="text-sm">
                                                <p className="font-semibold text-neutral-900 mb-1">Cita Seleccionada</p>
                                                <p className="text-neutral-700">
                                                    📅 {new Date(formData.fecha_cita).toLocaleDateString('es-ES', {
                                                        weekday: 'long',
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })}
                                                </p>
                                                <p className="text-neutral-700">
                                                    🕐 {formData.hora_cita}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={handleBack}
                                        disabled={loading}
                                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-neutral-900 font-semibold py-4 rounded-xl transition-all disabled:opacity-50"
                                    >
                                        Atrás
                                    </button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={loading || !formData.fecha_cita || !formData.hora_cita}
                                        className="flex-1 bg-brand-red hover:bg-red-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all transform active:scale-95 disabled:opacity-50 disabled:transform-none"
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Procesando...
                                            </span>
                                        ) : (
                                            '🎉 Finalizar Inscripción'
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
