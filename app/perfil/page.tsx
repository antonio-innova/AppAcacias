'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Toast } from '@/components/ui/Toast';
import { supabase } from '@/lib/supabaseClient';
import { CarnetDigital } from '@/components/profile/CarnetDigital';

interface AlumnoData {
    nombres: string;
    apellidos: string;
    fecha_nacimiento: string | null;
    grado_actual: string | null;
    seccion_actual?: string | null;
}

interface PersonalData {
    nombres: string;
    apellidos: string;
    cedula: string;
    telefono: string | null;
    direccion: string | null;
    departamento: string | null;
    tipo: string;
}

export default function PerfilPage() {
    const { user, profile, loading, refreshProfile } = useAuth();
    const [editing, setEditing] = useState(false);
    const [fullName, setFullName] = useState('');
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    
    // Datos adicionales
    const [alumnoData, setAlumnoData] = useState<AlumnoData | null>(null);
    const [personalData, setPersonalData] = useState<PersonalData | null>(null);
    const [cedula, setCedula] = useState('');
    const [fechaNacimiento, setFechaNacimiento] = useState('');
    const [gradoSeccion, setGradoSeccion] = useState('');
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (profile) {
            setFullName(profile.full_name || '');
            fetchAdditionalData();
        }
    }, [profile, user]);

    const fetchAdditionalData = async () => {
        if (!user || !profile) return;

        try {
            // Si es estudiante, buscar en alumnos
            if (profile.role === 'estudiante' || profile.role === 'representante') {
                const { data: alumno } = await supabase
                    .from('alumnos')
                    .select('*')
                    .eq('profile_id', user.id)
                    .maybeSingle();

                if (alumno) {
                    setAlumnoData(alumno);
                    setFechaNacimiento(alumno.fecha_nacimiento || '');
                    const grado = alumno.grado_actual || '';
                    setGradoSeccion(grado);
                }
            }

            // Si es personal/docente, buscar en personal
            if (['admin', 'profesor', 'administrativo', 'coordinador', 'personal_apoyo', 'mantenimiento', 'cafetin', 'tienda', 'cobranza'].includes(profile.role || '')) {
                const { data: personal } = await supabase
                    .from('personal')
                    .select('*')
                    .eq('user_id', user.id)
                    .maybeSingle();

                if (personal) {
                    setPersonalData(personal);
                    setCedula(personal.cedula || '');
                }
            }

            // Intentar obtener cédula de profiles si existe
            if (profile.cedula) {
                setCedula(profile.cedula);
            }
        } catch (error) {
            console.error('Error fetching additional data:', error);
        }
    };

    const handleSave = async () => {
        if (!user) return;

        setSaving(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ full_name: fullName })
                .eq('id', user.id);

            if (error) throw error;

            await refreshProfile();
            setEditing(false);
            setToast({ message: 'Perfil actualizado con éxito', type: 'success' });
        } catch (error: any) {
            console.error('Error updating profile:', error);
            setToast({ message: error.message || 'Error al actualizar perfil', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        // Validar tipo de archivo
        if (!file.type.startsWith('image/')) {
            setToast({ message: 'Solo se permiten archivos de imagen', type: 'error' });
            return;
        }

        // Validar tamaño (máx 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setToast({ message: 'La imagen es muy grande (máximo 5MB)', type: 'error' });
            return;
        }

        setUploadingPhoto(true);
        try {
            // Subir imagen a Supabase Storage
            const fileExt = file.name.split('.').pop();
            const fileName = `${user.id}/${Date.now()}.${fileExt}`;
            
            let avatarUrl = '';
            let uploadError: any = null;

            // Lista de buckets a intentar (en orden de preferencia)
            const bucketsToTry = ['avatars', 'public-assets'];
            
            for (const bucketName of bucketsToTry) {
                try {
                    // Para public-assets, usar subcarpeta avatars
                    const fullPath = bucketName === 'public-assets' 
                        ? `avatars/${fileName}` 
                        : fileName;

                    const { error: uploadErr } = await supabase.storage
                        .from(bucketName)
                        .upload(fullPath, file, {
                            cacheControl: '3600',
                            upsert: true
                        });

                    if (!uploadErr) {
                        // Eliminar avatar anterior si existe
                        if (profile?.avatar_url && profile.avatar_url.includes(bucketName)) {
                            try {
                                const urlParts = profile.avatar_url.split(`/${bucketName}/`);
                                if (urlParts.length > 1) {
                                    const oldPath = urlParts[1].split('?')[0]; // Remover query params
                                    await supabase.storage.from(bucketName).remove([oldPath]);
                                }
                            } catch (e) {
                                // Ignorar errores al eliminar archivo anterior
                                console.log('No se pudo eliminar avatar anterior:', e);
                            }
                        }

                        // Obtener URL pública
                        const { data: { publicUrl } } = supabase.storage
                            .from(bucketName)
                            .getPublicUrl(fullPath);
                        
                        avatarUrl = publicUrl;
                        uploadError = null;
                        break; // Éxito, salir del loop
                    } else {
                        uploadError = uploadErr;
                        // Si el error es "Bucket not found", continuar con el siguiente bucket
                        if (uploadErr.message?.includes('Bucket not found') || 
                            uploadErr.message?.includes('not found')) {
                            continue; // Intentar siguiente bucket
                        } else {
                            // Otro tipo de error, lanzarlo
                            throw uploadErr;
                        }
                    }
                } catch (err: any) {
                    uploadError = err;
                    // Si no es "Bucket not found", lanzar el error
                    if (!err.message?.includes('Bucket not found') && 
                        !err.message?.includes('not found')) {
                        throw err;
                    }
                }
            }

            // Si todos los buckets fallaron
            if (uploadError && !avatarUrl) {
                throw new Error(
                    'No se encontró ningún bucket de almacenamiento configurado. ' +
                    'Por favor, crea un bucket llamado "avatars" o "public-assets" en Supabase Storage. ' +
                    'Ve a: Supabase Dashboard > Storage > New bucket'
                );
            }

            // Actualizar perfil con la nueva URL
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ avatar_url: avatarUrl })
                .eq('id', user.id);

            if (updateError) throw updateError;

            await refreshProfile();
            setToast({ message: 'Foto actualizada con éxito', type: 'success' });
        } catch (error: any) {
            console.error('Error uploading photo:', error);
            
            let errorMessage = 'Error al subir la foto';
            
            if (error.message?.includes('Bucket not found') || 
                error.message?.includes('not found')) {
                errorMessage = 'No se encontró ningún bucket de almacenamiento. ' +
                    'Por favor, crea un bucket llamado "avatars" en Supabase Storage. ' +
                    'Instrucciones: Supabase Dashboard > Storage > New bucket > Nombre: "avatars" > Public: Sí';
            } else if (error.message?.includes('row-level security') || 
                       error.message?.includes('RLS') ||
                       error.message?.includes('policy')) {
                errorMessage = 'Error de permisos: Las políticas RLS no están configuradas. ' +
                    'Por favor, ejecuta el script "scripts/politicas-rls-bucket-avatars.sql" ' +
                    'en el SQL Editor de Supabase para configurar los permisos.';
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            setToast({ message: errorMessage, type: 'error' });
        } finally {
            setUploadingPhoto(false);
            // Limpiar el input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const getRoleLabel = (role: string | null) => {
        const labels: { [key: string]: string } = {
            'admin': 'Administrador',
            'profesor': 'Profesor',
            'estudiante': 'Estudiante',
            'representante': 'Representante',
            'administrativo': 'Administrativo',
            'coordinador': 'Coordinador',
            'personal_apoyo': 'Personal de Apoyo',
            'mantenimiento': 'Mantenimiento',
            'cafetin': 'Cafetín',
            'tienda': 'Tienda',
            'cobranza': 'Cobranza'
        };
        return labels[role || ''] || role || 'Sin rol';
    };

    const formatFechaNacimiento = (fecha: string | null) => {
        if (!fecha) return 'No especificada';
        const date = new Date(fecha);
        return date.toLocaleDateString('es-ES', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
                    <p className="text-gray-700">Cargando perfil...</p>
                </div>
            </div>
        );
    }

    if (!user || !profile) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
                <Card className="max-w-md w-full">
                    <div className="text-center">
                        <p className="text-gray-700 mb-4">No se pudo cargar el perfil</p>
                        <Button onClick={() => window.location.href = '/login'}>
                            Ir al Login
                        </Button>
                    </div>
                </Card>
            </div>
        );
    }

    const nombreCompleto = profile.full_name || user.email || 'Usuario';
    const cedulaDisplay = cedula || personalData?.cedula || 'No especificada';
    const fechaNacDisplay = fechaNacimiento || alumnoData?.fecha_nacimiento || null;
    const gradoSeccionDisplay = gradoSeccion || 
        (alumnoData?.grado_actual ? `${alumnoData.grado_actual}${alumnoData.seccion_actual ? ` - Sección '${alumnoData.seccion_actual}'` : ''}` : '') ||
        'No especificado';

    const esEstudiante = profile.role === 'estudiante' || profile.role === 'representante';
    const esPersonal = !esEstudiante;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="max-w-6xl mx-auto p-4 md:p-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                        {nombreCompleto}
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                        CI. {cedulaDisplay}
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Columna Izquierda - Información Personal */}
                    <div className="space-y-6">
                        {/* Card de Usuario */}
                        <Card className="p-6">
                            <div className="flex items-center gap-4 mb-6">
                                <Avatar
                                    src={profile.avatar_url}
                                    fallback={nombreCompleto.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                    size="lg"
                                />
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">{nombreCompleto}</h2>
                                    <p className="text-sm text-gray-600">{user.email}</p>
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 bg-gray-100 text-gray-800">
                                        {getRoleLabel(profile.role)}
                                    </span>
                                </div>
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoUpload}
                                className="hidden"
                                id="photo-upload"
                            />
                            <Button
                                size="sm"
                                variant="secondary"
                                className="w-full"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploadingPhoto}
                            >
                                {uploadingPhoto ? '⏳ Subiendo...' : '📷 Cambiar Foto'}
                            </Button>
                        </Card>

                        {/* Información Personal */}
                        <Card className="p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Información Personal</h3>
                            
                            {!editing ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                                            Nombre Completo
                                        </label>
                                        <p className="text-gray-900">{nombreCompleto}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                                            Cédula
                                        </label>
                                        <p className="text-gray-900">{cedulaDisplay}</p>
                                    </div>
                                    {fechaNacDisplay && (
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                Fecha de Nacimiento
                                            </label>
                                            <p className="text-gray-900">{formatFechaNacimiento(fechaNacDisplay)}</p>
                                        </div>
                                    )}
                                    {esEstudiante && gradoSeccionDisplay !== 'No especificado' && (
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                Grado y Sección
                                            </label>
                                            <p className="text-gray-900">{gradoSeccionDisplay}</p>
                                        </div>
                                    )}
                                    {esPersonal && personalData?.departamento && (
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                Departamento
                                            </label>
                                            <p className="text-gray-900">{personalData.departamento}</p>
                                        </div>
                                    )}
                                    <div className="pt-4">
                                        <Button onClick={() => setEditing(true)}>
                                            ✏️ Editar Perfil
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        handleSave();
                                    }}
                                    className="space-y-4"
                                >
                                    <Input
                                        label="Nombre Completo"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder="Ingresa tu nombre completo"
                                    />
                                    <div className="flex gap-2">
                                        <Button type="submit" isLoading={saving}>
                                            Guardar Cambios
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            onClick={() => {
                                                setEditing(false);
                                                setFullName(profile.full_name || '');
                                            }}
                                        >
                                            Cancelar
                                        </Button>
                                    </div>
                                </form>
                            )}
                        </Card>

                        {/* Seguridad */}
                        <Card className="p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Seguridad</h3>
                            <p className="text-sm text-gray-700 mb-4">
                                Gestiona la seguridad de tu cuenta
                            </p>
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    alert('Cambiar contraseña: próximamente');
                                }}
                            >
                                🔐 Cambiar Contraseña
                            </Button>
                        </Card>

                        {/* Acceso Administrativo */}
                        {profile.role === 'admin' && (
                            <Card className="p-6">
                                <h3 className="text-lg font-bold text-gray-800 mb-4">Acceso Administrativo</h3>
                                <p className="text-sm text-gray-700 mb-4">
                                    Tienes privilegios de administrador
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        onClick={() => (window.location.href = '/admin/personal')}
                                    >
                                        👥 Gestionar Personal
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        onClick={() => (window.location.href = '/test-auth')}
                                    >
                                        🔍 Test de Auth
                                    </Button>
                                </div>
                            </Card>
                        )}
                    </div>

                    {/* Columna Derecha - Carnet Digital */}
                    <div>
                        <Card className="p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Carnet Estudiantil Digital</h3>
                            <CarnetDigital
                                nombreCompleto={nombreCompleto}
                                cedula={cedulaDisplay}
                                fotoUrl={profile.avatar_url}
                                gradoSeccion={esEstudiante ? gradoSeccionDisplay : undefined}
                                tipoUsuario={esEstudiante ? 'estudiante' : 'personal'}
                                departamento={personalData?.departamento || undefined}
                            />
                        </Card>
                    </div>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

