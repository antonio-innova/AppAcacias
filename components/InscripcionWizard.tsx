import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

type WizardData = {
    nombres: string;
    apellidos: string;
    fecha_nacimiento: string;
    grado_actual: string;
    anio_escolar: string;
    // ... other fields
};

export default function InscripcionWizard() {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<WizardData>({
        nombres: '',
        apellidos: '',
        fecha_nacimiento: '',
        grado_actual: '',
        anio_escolar: '2024-2025',
    });
    const [file, setFile] = useState<File | null>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const nextStep = () => setStep(step + 1);
    const prevStep = () => setStep(step - 1);

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const user = (await supabase.auth.getUser()).data.user;
            if (!user) throw new Error('Usuario no autenticado');

            // 1. Create Alumno
            const { data: alumno, error: alumnoError } = await supabase
                .from('alumnos')
                .insert({
                    profile_id: user.id,
                    nombres: formData.nombres,
                    apellidos: formData.apellidos,
                    fecha_nacimiento: formData.fecha_nacimiento,
                    grado_actual: formData.grado_actual,
                })
                .select()
                .single();

            if (alumnoError) throw alumnoError;

            // 2. Create Inscripcion
            const { data: inscripcion, error: inscripcionError } = await supabase
                .from('inscripciones')
                .insert({
                    alumno_id: alumno.id,
                    anio_escolar: formData.anio_escolar,
                    datos_personales: { nombres: formData.nombres, apellidos: formData.apellidos }, // Example
                    datos_academicos: { grado: formData.grado_actual }, // Example
                    created_by: user.id,
                })
                .select()
                .single();

            if (inscripcionError) throw inscripcionError;

            // 3. Upload Document (if any)
            if (file) {
                const fileExt = file.name.split('.').pop();
                const fileName = `${user.id}/${Date.now()}.${fileExt}`;
                const { error: uploadError } = await supabase.storage
                    .from('documentos')
                    .upload(fileName, file);

                if (uploadError) throw uploadError;

                // Save document metadata
                await supabase.from('documentos').insert({
                    owner_id: user.id,
                    inscripcion_id: inscripcion.id,
                    nombre_archivo: file.name,
                    ruta_storage: fileName,
                    tipo_mime: file.type,
                    tamano_bytes: file.size,
                });
            }

            alert('Inscripción completada con éxito!');
            // Redirect or reset
        } catch (error: any) {
            console.error('Error:', error);
            alert('Error al procesar la inscripción: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Inscripción Nuevo Alumno - Paso {step}</h2>

            {/* Step 1: Personal Info */}
            {step === 1 && (
                <div className="space-y-4">
                    <input
                        name="nombres"
                        placeholder="Nombres"
                        value={formData.nombres}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                    />
                    <input
                        name="apellidos"
                        placeholder="Apellidos"
                        value={formData.apellidos}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                    />
                    <input
                        type="date"
                        name="fecha_nacimiento"
                        value={formData.fecha_nacimiento}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                    />
                    <button onClick={nextStep} className="bg-blue-600 text-white px-4 py-2 rounded">Siguiente</button>
                </div>
            )}

            {/* Step 2: Academic Info */}
            {step === 2 && (
                <div className="space-y-4">
                    <input
                        name="grado_actual"
                        placeholder="Grado Actual"
                        value={formData.grado_actual}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                    />
                    <div className="flex justify-between">
                        <button onClick={prevStep} className="bg-gray-300 px-4 py-2 rounded">Atrás</button>
                        <button onClick={nextStep} className="bg-blue-600 text-white px-4 py-2 rounded">Siguiente</button>
                    </div>
                </div>
            )}

            {/* Step 3: Documents */}
            {step === 3 && (
                <div className="space-y-4">
                    <label className="block">Subir Documento (PDF/Imagen)</label>
                    <input type="file" onChange={handleFileChange} accept=".pdf,.jpg,.png" />
                    <div className="flex justify-between">
                        <button onClick={prevStep} className="bg-gray-300 px-4 py-2 rounded">Atrás</button>
                        <button onClick={nextStep} className="bg-blue-600 text-white px-4 py-2 rounded">Siguiente</button>
                    </div>
                </div>
            )}

            {/* Step 4: Confirmation */}
            {step === 4 && (
                <div className="space-y-4">
                    <p>Por favor revise los datos antes de enviar.</p>
                    <div className="flex justify-between">
                        <button onClick={prevStep} className="bg-gray-300 px-4 py-2 rounded">Atrás</button>
                        <button onClick={handleSubmit} disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded">
                            {loading ? 'Enviando...' : 'Finalizar Inscripción'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
