'use client';

import React, { useState, useEffect } from 'react';
import { useRequireAuth } from '@/hooks/useAuth';
import { apiJson } from '@/lib/apiClient';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface RegistroEntradaSalida {
  id: string;
  user_id: string;
  colegio_id: string;
  qr_value: string;
  accion: 'entrada' | 'salida';
  nombres: string;
  apellidos?: string;
  cedula?: string;
  role?: string;
  fecha: string;
  hora: string;
  created_at: string;
}

interface UsuarioProfile {
  id: string;
  nombres?: string;
  apellidos?: string;
  cedula?: string;
  role?: string;
  avatar_url?: string;
  foto_url?: string;
}

export default function AdminEntradasSalidasPage() {
  const { user, profile, loading } = useRequireAuth(['admin']);
  const [registros, setRegistros] = useState<RegistroEntradaSalida[]>([]);
  const [usuarios, setUsuarios] = useState<Record<string, UsuarioProfile>>({});
  const [loadingRegistros, setLoadingRegistros] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fechaFiltro, setFechaFiltro] = useState(new Date().toISOString().split('T')[0]);
  const [fotoAmpliada, setFotoAmpliada] = useState<{ url: string; nombre: string } | null>(null);

  const fetchUsuarios = async (userIds: string[]) => {
    try {
      // Obtener información de usuarios desde la API de usuarios
      const uniqueUserIds = Array.from(new Set(userIds));
      const usuariosData: Record<string, UsuarioProfile> = {};
      
      console.log(`👥 Obteniendo información de ${uniqueUserIds.length} usuarios...`);
      
      for (const userId of uniqueUserIds) {
        try {
          console.log(`🔍 Buscando usuario: ${userId}`);
          const userData = await apiJson<UsuarioProfile>(`/api/usuarios/${userId}`);
          console.log(`✅ Usuario encontrado:`, {
            id: userData.id,
            nombres: userData.nombres,
            avatar_url: userData.avatar_url,
            foto_url: userData.foto_url
          });
          usuariosData[userId] = userData;
        } catch (err: any) {
          // Si no se encuentra el usuario, usar datos del registro
          console.warn(`⚠️ No se pudo obtener datos del usuario ${userId}:`, err?.message);
        }
      }
      
      console.log(`✅ ${Object.keys(usuariosData).length} usuarios cargados`);
      setUsuarios(usuariosData);
    } catch (err) {
      console.error('❌ Error al cargar usuarios:', err);
    }
  };

  const fetchRegistros = async () => {
    try {
      setLoadingRegistros(true);
      setError(null);
      
      const url = fechaFiltro 
        ? `/api/entradas-salidas?date=${fechaFiltro}&limit=200`
        : '/api/entradas-salidas?limit=200';
      
      const data = await apiJson<{ registros: RegistroEntradaSalida[] }>(url, {
        timeout: 60000, // 60 segundos para consultas grandes
        retries: 1,
        // cache: false es el valor por defecto, no es necesario especificarlo
      });
      
      const registrosData = data.registros || [];
      
      setRegistros(registrosData);
      
      // Obtener información de usuarios
      const userIds = registrosData.map(r => r.user_id);
      if (userIds.length > 0) {
        console.log(`👥 Obteniendo información de ${userIds.length} usuarios...`);
        await fetchUsuarios(userIds);
      }
    } catch (err: any) {
      console.error('❌ Error al cargar registros:', err);
      console.error('❌ Detalles del error:', {
        message: err?.message,
        status: err?.status,
        stack: err?.stack
      });
      setError(err?.message || 'Error al cargar los registros');
    } finally {
      setLoadingRegistros(false);
    }
  };

  useEffect(() => {
    if (user && profile?.role === 'admin') {
      fetchRegistros();
    }
  }, [user, profile, fechaFiltro]);

  // Cerrar modal con tecla Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fotoAmpliada) {
        setFotoAmpliada(null);
      }
    };

    if (fotoAmpliada) {
      document.addEventListener('keydown', handleEscape);
      // Prevenir scroll del body cuando el modal está abierto
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [fotoAmpliada]);

  // Separar entradas y salidas
  const entradas = registros.filter(r => r.accion === 'entrada');
  const salidas = registros.filter(r => r.accion === 'salida');

  const getUsuarioInfo = (registro: RegistroEntradaSalida) => {
    const usuarioData = usuarios[registro.user_id];
    
    // Priorizar datos del perfil, luego del registro
    const nombres = usuarioData?.nombres || registro.nombres || 'Sin nombre';
    const apellidos = usuarioData?.apellidos || registro.apellidos || '';
    const cedula = usuarioData?.cedula || registro.cedula || 'N/A';
    const role = usuarioData?.role || registro.role || 'Sin rol';
    
    // Obtener foto: usar avatar_url directamente (como en otras partes de la app)
    // Las URLs de Supabase ya vienen completas desde la API
    const foto_url = usuarioData?.avatar_url || usuarioData?.foto_url || null;
    
    console.log('🖼️ Foto para usuario:', {
      userId: registro.user_id,
      nombres,
      avatar_url: usuarioData?.avatar_url,
      foto_url: usuarioData?.foto_url,
      foto_final: foto_url
    });
    
    return {
      nombres,
      apellidos,
      cedula,
      role,
      foto_url
    };
  };

  const TablaRegistros = ({ 
    titulo, 
    registros, 
    tipo, 
    colorClass 
  }: { 
    titulo: string; 
    registros: RegistroEntradaSalida[]; 
    tipo: 'entrada' | 'salida';
    colorClass: string;
  }) => (
    <Card className="p-6">
      <div className={`flex items-center gap-3 mb-6 pb-3 border-b-2 ${colorClass}`}>
        <span className="text-2xl">
          {tipo === 'entrada' ? '🟢' : '🔴'}
        </span>
        <h2 className="text-xl font-bold text-gray-900">
          {titulo} ({registros.length})
        </h2>
      </div>

      {registros.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          No hay {tipo}s para la fecha seleccionada.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider border-b-2 border-gray-300">
                  👤 Usuario
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider border-b-2 border-gray-300">
                  🆔 Cédula
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider border-b-2 border-gray-300">
                  📅 Fecha
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider border-b-2 border-gray-300">
                  ⏰ Hora
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider border-b-2 border-gray-300">
                  👔 Rol
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y-2 divide-gray-200">
              {registros.map((registro) => {
                const usuarioInfo = getUsuarioInfo(registro);
                return (
                  <tr key={registro.id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        {usuarioInfo.foto_url ? (
                          <img
                            src={usuarioInfo.foto_url}
                            alt={`${usuarioInfo.nombres} ${usuarioInfo.apellidos}`}
                            className="w-20 h-20 rounded-full object-cover border-4 border-gray-300 shadow-lg hover:shadow-xl hover:scale-105 transition-all cursor-pointer"
                            onClick={() => setFotoAmpliada({
                              url: usuarioInfo.foto_url!,
                              nombre: `${usuarioInfo.nombres} ${usuarioInfo.apellidos}`
                            })}
                            onError={(e) => {
                              // Si falla la imagen, mostrar inicial
                              const target = e.target as HTMLImageElement;
                              const parent = target.parentElement;
                              if (parent) {
                                target.style.display = 'none';
                                const fallback = document.createElement('div');
                                fallback.className = 'w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg cursor-pointer hover:scale-105 transition-transform';
                                fallback.textContent = usuarioInfo.nombres.charAt(0).toUpperCase();
                                fallback.onclick = () => {}; // No hacer nada al click si no hay foto
                                parent.appendChild(fallback);
                              }
                            }}
                            loading="lazy"
                            title="Click para ver foto completa"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                            {usuarioInfo.nombres.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-base font-semibold text-gray-900 mb-1">
                            {usuarioInfo.nombres} {usuarioInfo.apellidos}
                          </div>
                          <div className="text-xs text-gray-500 font-mono">
                            ID: {registro.user_id.substring(0, 12)}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-base font-mono font-medium text-gray-900">
                        {usuarioInfo.cedula}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-base font-medium text-gray-900 mb-1">
                        {new Date(registro.fecha).toLocaleDateString('es-ES', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(registro.fecha).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-base font-mono font-semibold text-gray-900 mb-1">
                        {registro.hora.substring(0, 8)}
                      </div>
                      <div className="text-sm text-gray-600 font-medium">
                        {new Date(`2000-01-01T${registro.hora}`).toLocaleTimeString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <Badge variant={tipo === 'entrada' ? 'success' : 'danger'}>
                        <span className="text-sm font-semibold px-2 py-1">
                          {usuarioInfo.role}
                        </span>
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );

  if (loading) {
    return <LoadingSpinner fullScreen text="Cargando..." />;
  }

  if (!user || profile?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-6">
          <p className="text-red-600">Acceso denegado. Solo administradores.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              📊 Gestión de Entradas y Salidas
            </h1>
            <p className="text-gray-600 mt-1">
              Administra y monitorea el acceso de estudiantes y personal
            </p>
          </div>
          <button
            onClick={fetchRegistros}
            disabled={loadingRegistros}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 font-semibold"
          >
            <span className="text-lg">🔄</span>
            {loadingRegistros ? 'Cargando...' : 'Actualizar'}
          </button>
        </div>

        {/* Filtros y estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              📅 Filtrar por Fecha:
            </label>
            <input
              type="date"
              value={fechaFiltro}
              onChange={(e) => setFechaFiltro(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-700">{entradas.length}</div>
            <div className="text-sm text-green-600">🟢 Entradas</div>
          </div>
          
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <div className="text-2xl font-bold text-red-700">{salidas.length}</div>
            <div className="text-sm text-red-600">🔴 Salidas</div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-700">{registros.length}</div>
            <div className="text-sm text-blue-600">📊 Total</div>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 flex items-center gap-2">
              <span>❌</span>
              {error}
            </p>
          </div>
        )}
      </Card>

      {loadingRegistros ? (
        <Card className="p-8">
          <LoadingSpinner text="Cargando registros..." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8">
          {/* Tabla de Entradas */}
          <TablaRegistros
            titulo="🟢 Entradas del Día"
            registros={entradas}
            tipo="entrada"
            colorClass="border-green-500"
          />

          {/* Tabla de Salidas */}
          <TablaRegistros
            titulo="🔴 Salidas del Día"
            registros={salidas}
            tipo="salida"
            colorClass="border-red-500"
          />
        </div>
      )}

      {/* Modal para ver foto ampliada */}
      {fotoAmpliada && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4"
          onClick={() => setFotoAmpliada(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] w-full">
            {/* Botón cerrar */}
            <button
              onClick={() => setFotoAmpliada(null)}
              className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors"
              aria-label="Cerrar"
            >
              <svg
                className="w-6 h-6 text-gray-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* Contenedor de la imagen */}
            <div
              className="bg-white rounded-lg p-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
                {fotoAmpliada.nombre}
              </h3>
              <div className="flex items-center justify-center">
                <img
                  src={fotoAmpliada.url}
                  alt={fotoAmpliada.nombre}
                  className="max-w-full max-h-[70vh] rounded-lg shadow-lg object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23ddd" width="400" height="400"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3EImagen no disponible%3C/text%3E%3C/svg%3E';
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}