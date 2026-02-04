'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Toast } from '@/components/ui/Toast';
import { SuccessScreen } from './SuccessScreen';

interface RenovacionMatriculaWizardProps {
    userData?: {
        nombres: string;
        apellidos: string;
        cedula: string;
        grado_actual: string;
        seccion_actual: string;
    };
}

export const RenovacionMatriculaWizard: React.FC<RenovacionMatriculaWizardProps> = ({ userData }) => {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const [formData, setFormData] = useState({
        // Datos del estudiante (pre-llenados)
        nombres: userData?.nombres || '',
        apellidos: userData?.apellidos || '',
        cedula: userData?.cedula || '',
        
        // Datos académicos para el nuevo año
        grado_nuevo: '',
        seccion_nueva: '',
        anio_escolar: '2025-2026',
        
        // Datos de pago
        monto_pago: '',
        metodo_pago: '',
        banco: '',
        referencia_pago: '',
        fecha_pago: '',
        comprobante_pago: null as File | null,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFormData({ ...formData, comprobante_pago: e.target.files[0] });
        }
    };

    const handleNext = () => {
        // Validaciones básicas por paso
        if (step === 1) {
            if (!formData.nombres || !formData.apellidos || !formData.cedula) {
                setToast({ message: 'Por favor completa todos los campos', type: 'error' });
                return;
            }
        }
        if (step === 2) {
            if (!formData.grado_nuevo || !formData.seccion_nueva) {
                setToast({ message: 'Por favor selecciona el grado y sección', type: 'error' });
                return;
            }
        }
        if (step === 3) {
            if (!formData.referencia_pago || !formData.monto_pago || !formData.metodo_pago) {
                setToast({ message: 'Por favor completa los datos de pago', type: 'error' });
                return;
            }
        }
        
        if (step < 4) {
            setStep(step + 1);
        }
    };

    const handleBack = () => {
        if (step > 1) {
            setStep(step - 1);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/auth/renovar-matricula', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    estudiante: {
                        nombres: formData.nombres,
                        apellidos: formData.apellidos,
                        cedula: formData.cedula,
                    },
                    academico: {
                        grado_nuevo: formData.grado_nuevo,
                        seccion_nueva: formData.seccion_nueva,
                        anio_escolar: formData.anio_escolar,
                    },
                    pago: {
                        monto: formData.monto_pago,
                        metodo: formData.metodo_pago,
                        banco: formData.banco,
                        referencia: formData.referencia_pago,
                        fecha: formData.fecha_pago,
                    }
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            // TODO: Upload comprobante if exists
            
            setShowSuccess(true);
        } catch (error: any) {
            setToast({ message: error.message || 'Error al procesar renovación', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    if (showSuccess) {
        return (
            <SuccessScreen
                title="¡Solicitud Enviada!"
                message="Tu renovación está siendo procesada por el equipo administrativo"
                icon="✅"
                onContinue={() => router.push('/pendiente-aprobacion')}
                buttonText="Ver Estado"
            />
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-white py-8 px-4">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 mx-auto mb-4 bg-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                        <span className="text-4xl">🔄</span>
                    </div>
                    <h1 className="text-3xl font-bold text-neutral-900 mb-2">
                        Renovación de Matrícula
                    </h1>
                    <p className="text-neutral-700">Año Escolar 2025-2026</p>
                </div>

                {/* Progress Indicator */}
                <div className="mb-8">
                    <div className="flex justify-between items-center">
                        {[1, 2, 3, 4].map((s) => (
                            <div key={s} className="flex items-center">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                                    s === step 
                                        ? 'bg-green-600 text-white scale-110' 
                                        : s < step 
                                        ? 'bg-green-500 text-white' 
                                        : 'bg-gray-200 text-gray-500'
                                }`}>
                                    {s < step ? '✓' : s}
                                </div>
                                {s < 4 && (
                                    <div className={`h-1 w-16 md:w-24 mx-2 transition-all ${
                                        s < step ? 'bg-green-500' : 'bg-gray-200'
                                    }`} />
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between mt-2 text-xs text-gray-600">
                        <span>Datos</span>
                        <span>Académico</span>
                        <span>Pago</span>
                        <span>Confirmar</span>
                    </div>
                </div>

                {/* Form Content */}
                <Card className="p-6 mb-6">
                    {/* PASO 1: DATOS DEL ESTUDIANTE */}
                    {step === 1 && (
                        <div className="space-y-5">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="text-4xl">👤</span>
                                <div>
                                    <h2 className="text-2xl font-bold text-neutral-900">Datos del Estudiante</h2>
                                    <p className="text-sm text-neutral-700">Verifica que tus datos sean correctos</p>
                                </div>
                            </div>

                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
                                <p className="text-sm text-blue-800">
                                    ℹ️ Estos datos están pre-llenados. Si necesitas corregir algo, actualízalos aquí.
                                </p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Nombres *
                                    </label>
                                    <Input
                                        name="nombres"
                                        value={formData.nombres}
                                        onChange={handleChange}
                                        placeholder="Ej: Juan Carlos"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Apellidos *
                                    </label>
                                    <Input
                                        name="apellidos"
                                        value={formData.apellidos}
                                        onChange={handleChange}
                                        placeholder="Ej: Pérez García"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Cédula de Identidad *
                                    </label>
                                    <Input
                                        name="cedula"
                                        value={formData.cedula}
                                        onChange={handleChange}
                                        placeholder="Ej: V-12345678"
                                        required
                                    />
                                </div>

                                {userData && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-neutral-900 mb-2">
                                                Grado Actual
                                            </label>
                                            <Input
                                                value={userData.grado_actual}
                                                disabled
                                                className="bg-gray-100"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-neutral-900 mb-2">
                                                Sección Actual
                                            </label>
                                            <Input
                                                value={userData.seccion_actual}
                                                disabled
                                                className="bg-gray-100"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {/* PASO 2: SELECCIÓN ACADÉMICA */}
                    {step === 2 && (
                        <div className="space-y-5">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="text-4xl">📚</span>
                                <div>
                                    <h2 className="text-2xl font-bold text-neutral-900">Selección Académica</h2>
                                    <p className="text-sm text-neutral-700">Grado y sección para el año escolar 2025-2026</p>
                                </div>
                            </div>

                            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-5">
                                <p className="text-sm text-green-800">
                                    ✅ Selecciona el grado al que avanzarás el próximo año escolar.
                                </p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Grado a Cursar *
                                    </label>
                                    <Select
                                        name="grado_nuevo"
                                        value={formData.grado_nuevo}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Selecciona un grado</option>
                                        <option value="1er-grado">1er Grado</option>
                                        <option value="2do-grado">2do Grado</option>
                                        <option value="3er-grado">3er Grado</option>
                                        <option value="4to-grado">4to Grado</option>
                                        <option value="5to-grado">5to Grado</option>
                                        <option value="6to-grado">6to Grado</option>
                                    </Select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Sección Deseada *
                                    </label>
                                    <Select
                                        name="seccion_nueva"
                                        value={formData.seccion_nueva}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Selecciona una sección</option>
                                        <option value="A">Sección A</option>
                                        <option value="B">Sección B</option>
                                        <option value="C">Sección C</option>
                                    </Select>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Año Escolar
                                    </label>
                                    <Input
                                        name="anio_escolar"
                                        value={formData.anio_escolar}
                                        disabled
                                        className="bg-gray-100"
                                    />
                                </div>
                            </div>

                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                                <p className="text-sm text-yellow-800">
                                    ⚠️ <strong>Nota:</strong> La sección definitiva será asignada por la coordinación académica según disponibilidad.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* PASO 3: DATOS DE PAGO */}
                    {step === 3 && (
                        <div className="space-y-5">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="text-4xl">💳</span>
                                <div>
                                    <h2 className="text-2xl font-bold text-neutral-900">Datos de Pago</h2>
                                    <p className="text-sm text-neutral-700">Información del pago de matrícula</p>
                                </div>
                            </div>

                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
                                <p className="text-sm text-blue-800 mb-2">
                                    💰 <strong>Monto de Renovación: $150 USD</strong>
                                </p>
                                <p className="text-xs text-blue-700">
                                    Este monto incluye: matrícula, seguro escolar y materiales básicos.
                                </p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Monto Pagado *
                                    </label>
                                    <Input
                                        name="monto_pago"
                                        type="number"
                                        value={formData.monto_pago}
                                        onChange={handleChange}
                                        placeholder="Ej: 150"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Método de Pago *
                                    </label>
                                    <Select
                                        name="metodo_pago"
                                        value={formData.metodo_pago}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Selecciona</option>
                                        <option value="transferencia">Transferencia Bancaria</option>
                                        <option value="pago-movil">Pago Móvil</option>
                                        <option value="zelle">Zelle</option>
                                        <option value="efectivo">Efectivo</option>
                                    </Select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Banco
                                    </label>
                                    <Input
                                        name="banco"
                                        value={formData.banco}
                                        onChange={handleChange}
                                        placeholder="Ej: Banco Venezuela"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Fecha de Pago *
                                    </label>
                                    <Input
                                        name="fecha_pago"
                                        type="date"
                                        value={formData.fecha_pago}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Número de Referencia *
                                    </label>
                                    <Input
                                        name="referencia_pago"
                                        value={formData.referencia_pago}
                                        onChange={handleChange}
                                        placeholder="Ej: 123456789"
                                        required
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Comprobante de Pago
                                    </label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary transition-colors">
                                        <input
                                            type="file"
                                            onChange={handleFileChange}
                                            accept="image/*,application/pdf"
                                            className="hidden"
                                            id="comprobante-upload"
                                        />
                                        <label htmlFor="comprobante-upload" className="cursor-pointer">
                                            <div className="text-4xl mb-2">📄</div>
                                            {formData.comprobante_pago ? (
                                                <p className="text-sm text-green-600 font-medium">
                                                    ✓ {formData.comprobante_pago.name}
                                                </p>
                                            ) : (
                                                <>
                                                    <p className="text-sm text-gray-600 mb-1">
                                                        Click para subir el comprobante
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        PDF, JPG o PNG (máx. 10MB)
                                                    </p>
                                                </>
                                            )}
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* PASO 4: RESUMEN Y CONFIRMACIÓN */}
                    {step === 4 && (
                        <div className="space-y-5">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="text-4xl">✅</span>
                                <div>
                                    <h2 className="text-2xl font-bold text-neutral-900">Confirmar Renovación</h2>
                                    <p className="text-sm text-neutral-700">Revisa los datos antes de enviar</p>
                                </div>
                            </div>

                            {/* Datos del Estudiante */}
                            <div className="bg-gray-50 rounded-xl p-4">
                                <h3 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
                                    <span>👤</span> Datos del Estudiante
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <p><strong>Nombre:</strong> {formData.nombres} {formData.apellidos}</p>
                                    <p><strong>Cédula:</strong> {formData.cedula}</p>
                                </div>
                            </div>

                            {/* Selección Académica */}
                            <div className="bg-gray-50 rounded-xl p-4">
                                <h3 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
                                    <span>📚</span> Selección Académica
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <p><strong>Año Escolar:</strong> {formData.anio_escolar}</p>
                                    <p><strong>Grado:</strong> {formData.grado_nuevo}</p>
                                    <p><strong>Sección Deseada:</strong> {formData.seccion_nueva}</p>
                                </div>
                            </div>

                            {/* Datos de Pago */}
                            <div className="bg-gray-50 rounded-xl p-4">
                                <h3 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
                                    <span>💳</span> Datos de Pago
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <p><strong>Monto:</strong> ${formData.monto_pago}</p>
                                    <p><strong>Método:</strong> {formData.metodo_pago}</p>
                                    <p><strong>Banco:</strong> {formData.banco || 'N/A'}</p>
                                    <p><strong>Referencia:</strong> {formData.referencia_pago}</p>
                                    <p><strong>Fecha:</strong> {formData.fecha_pago}</p>
                                    <p><strong>Comprobante:</strong> {formData.comprobante_pago ? '✓ Adjunto' : '⚠️ No adjunto'}</p>
                                </div>
                            </div>

                            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                                <p className="text-sm text-green-800">
                                    ✅ Al confirmar, tu renovación será procesada por el equipo administrativo en las próximas 24-48 horas.
                                </p>
                            </div>
                        </div>
                    )}
                </Card>

                {/* Navigation Buttons */}
                <div className="flex justify-between gap-4">
                    <Button
                        onClick={handleBack}
                        disabled={step === 1 || loading}
                        variant="secondary"
                        className="px-8"
                    >
                        ← Atrás
                    </Button>

                    {step < 4 ? (
                        <Button
                            onClick={handleNext}
                            disabled={loading}
                            className="px-8"
                        >
                            Continuar →
                        </Button>
                    ) : (
                        <Button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="px-8 bg-green-600 hover:bg-green-700"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Procesando...
                                </span>
                            ) : (
                                '🎉 Confirmar Renovación'
                            )}
                        </Button>
                    )}
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

