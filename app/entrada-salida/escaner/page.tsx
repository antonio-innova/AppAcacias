'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useRequireAuth } from '@/hooks/useAuth';

interface RegistroResponse {
  ok: boolean;
  registro?: {
    _id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    role: string | null;
    colegioId: string;
    accion: 'entrada' | 'salida';
    createdAt: string;
    qrIssuedAt?: string | null;
    qrExpiresAt?: string | null;
  };
  message: string;
}

export default function ScannerEntradaSalidaPage() {
  const { user, profile, loading } = useRequireAuth();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<RegistroResponse | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const addLog = (message: string, isError = false) => {
    const timestamp = new Date().toLocaleTimeString();
    const logMessage = `${timestamp} - ${message}`;
    setDebugLogs(prev => [...prev.slice(-19), logMessage]);
    if (isError) {
      console.error(logMessage);
    } else {
      console.log(logMessage);
    }
  };

  // Función para cargar jsQR dinámicamente
  const loadJsQR = async () => {
    if (typeof window !== 'undefined' && !(window as any).jsQR) {
      try {
        const jsQR = await import('jsqr');
        (window as any).jsQR = jsQR.default;
        addLog('✅ jsQR cargado correctamente');
      } catch (err: any) {
        addLog(`❌ Error cargando jsQR: ${err.message}`, true);
        throw err;
      }
    }
  };

  const processQRResult = async (qrData: string) => {
    try {
      setProcessing(true);
      addLog('🔍 Procesando código QR...');
      
      // Compatibilidad:
      // - QR JSON con datos del estudiante (modo antiguo)
      // - QR dinámico "ES1.*" (modo nuevo, se usa el usuario autenticado)
      const isDynamicQr = typeof qrData === 'string' && qrData.startsWith('ES1.');

      let nombres = profile?.nombres || '';
      let apellidos = profile?.apellidos || '';
      let cedula = profile?.cedula || '';

      if (!isDynamicQr) {
        // Parsear datos del QR (modo antiguo)
        let studentData;
        try {
          studentData = JSON.parse(qrData);
          addLog('✅ QR parseado correctamente (modo estudiante)');
        } catch (parseErr) {
          throw new Error('Código QR inválido');
        }

        const parsedNombres = studentData?.nombres;
        const parsedApellidos = studentData?.apellidos;
        const parsedCedula = studentData?.cedula;

        if (!parsedNombres || !parsedApellidos || !parsedCedula) {
          throw new Error('QR incompleto: faltan datos del estudiante');
        }

        nombres = parsedNombres;
        apellidos = parsedApellidos;
        cedula = parsedCedula;
      } else {
        addLog('✅ QR dinámico detectado (modo entrada/salida)');
        if (!user?.id) throw new Error('Sesión inválida: inicia sesión nuevamente');
        if (!nombres || !cedula) {
          addLog('⚠️ Perfil incompleto: se intentará registrar igualmente');
        }
      }

      addLog(`👤 Registro para: ${nombres || 'Usuario'} ${apellidos || ''} (${cedula || 'sin cédula'})`);

      // Preparar payload para la API
      const payload = {
        qrValue: qrData,
        colegioId: 'LAS-ACACIAS', // Valor fijo para el colegio
        userId: user?.id,
        nombres: nombres,
        apellidos: apellidos,
        cedula: cedula,
        role: profile?.role || 'estudiante'
      };

      addLog('📦 Enviando registro...');

      // Enviar a la API
      const response = await fetch('/api/entradas-salidas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok && result.ok) {
        addLog(`✅ ${result.registro.accion.toUpperCase()} registrada exitosamente`);
        setLastResult(result);
        setError(null);
      } else {
        throw new Error(result.error || 'Error desconocido del servidor');
      }

    } catch (err: any) {
      addLog(`💥 Error procesando QR: ${err.message}`, true);
      setError(err.message);
      setLastResult({
        ok: false,
        message: err.message
      });
    } finally {
      setProcessing(false);
    }
  };

  const captureQR = async () => {
    if (!isScanning || processing) {
      addLog('⚠️ No se puede capturar: cámara inactiva o procesando');
      return;
    }

    try {
      addLog('📸 Capturando frame...');
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      if (!video || !canvas) {
        throw new Error('Elementos de video no disponibles');
      }

      if (video.videoWidth === 0 || video.videoHeight === 0) {
        throw new Error('Video no está listo');
      }

      // Configurar canvas
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('No se pudo obtener contexto 2D');
      }

      // Capturar frame
      ctx.drawImage(video, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      addLog(`📊 Frame capturado: ${canvas.width}x${canvas.height}`);

      // Escanear QR
      const jsQR = (window as any).jsQR;
      if (!jsQR) {
        throw new Error('jsQR no está disponible');
      }

      const qrResult = jsQR(imageData.data, canvas.width, canvas.height);
      
      if (qrResult && qrResult.data) {
        addLog(`🎯 QR detectado: ${qrResult.data.substring(0, 50)}...`);
        await processQRResult(qrResult.data);
      } else {
        addLog('❌ No se detectó ningún código QR');
        setError('No se detectó ningún código QR. Asegúrate de que esté bien centrado y visible.');
      }

    } catch (err: any) {
      addLog(`💥 Error en captura: ${err.message}`, true);
      setError(`Error al capturar: ${err.message}`);
    }
  };

  const startCamera = async () => {
    if (isScanning || processing) {
      addLog('⚠️ Cámara ya está activa o procesando');
      return;
    }

    addLog('🚀 Iniciando cámara...');
    setError(null);
    setCameraError(null);

    try {
      // Verificar soporte
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Tu navegador no soporta acceso a la cámara');
      }

      addLog('✅ Navegador compatible');

      // Verificar contexto seguro
      const isSecure = window.isSecureContext || window.location.protocol === 'https:' || window.location.hostname === 'localhost';
      addLog(`🔒 Contexto seguro: ${isSecure ? 'SÍ' : 'NO'}`);

      if (!videoRef.current || !canvasRef.current) {
        throw new Error('Elementos de video no están disponibles');
      }

      addLog('📱 Solicitando acceso a la cámara...');

      // Configuraciones de cámara a probar
      const cameraConfigs = [
        { video: { facingMode: 'environment', width: 640, height: 480 } },
        { video: { facingMode: 'environment' } },
        { video: { width: 640, height: 480 } },
        { video: true }
      ];

      let stream = null;
      let configUsed = -1;

      // Probar diferentes configuraciones
      for (let i = 0; i < cameraConfigs.length; i++) {
        try {
          addLog(`📷 Probando configuración ${i + 1}...`);
          stream = await navigator.mediaDevices.getUserMedia(cameraConfigs[i]);
          configUsed = i + 1;
          addLog(`✅ Configuración ${configUsed} funcionó`);
          break;
        } catch (configErr: any) {
          addLog(`❌ Configuración ${i + 1} falló: ${configErr.message}`);
        }
      }

      if (!stream) {
        throw new Error('No se pudo acceder a ninguna cámara');
      }

      streamRef.current = stream;
      const video = videoRef.current;

      // Configurar video
      video.srcObject = stream;
      video.setAttribute('playsinline', 'true'); // iOS
      video.setAttribute('muted', 'true');

      addLog('📺 Configurando video...');

      // Esperar a que el video esté listo
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Timeout esperando video'));
        }, 10000);

        const onLoadedMetadata = () => {
          clearTimeout(timeout);
          video.removeEventListener('loadedmetadata', onLoadedMetadata);
          video.removeEventListener('error', onError);
          addLog(`📺 Video listo: ${video.videoWidth}x${video.videoHeight}`);
          resolve();
        };

        const onError = (err: any) => {
          clearTimeout(timeout);
          video.removeEventListener('loadedmetadata', onLoadedMetadata);
          video.removeEventListener('error', onError);
          reject(new Error('Error al cargar video'));
        };

        video.addEventListener('loadedmetadata', onLoadedMetadata);
        video.addEventListener('error', onError);

        video.play().catch(reject);
      });

      setIsScanning(true);
      addLog('🎬 Iniciando detección de QR...');
      
      // Cargar jsQR primero
      try {
        await loadJsQR();
        addLog('✅ jsQR listo para escanear');
      } catch (err: any) {
        addLog(`❌ Error al cargar jsQR: ${err.message}`, true);
        throw err;
      }
      
      // Esperar un momento para que el video esté completamente listo
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Verificar dimensiones del video
      addLog(`📺 Dimensiones finales: ${video.videoWidth}x${video.videoHeight}`);
      addLog('✅ Cámara lista para capturar');
      addLog('📱 Posiciona el QR y presiona "Escanear"');

      addLog('🎉 ¡Cámara iniciada exitosamente!');

    } catch (err: any) {
      addLog(`💥 Error crítico: ${err.message}`, true);
      
      let errorMsg = 'No se pudo acceder a la cámara.';
      
      if (err.message.includes('Permission denied') || err.message.includes('NotAllowedError')) {
        errorMsg = 'Permiso de cámara denegado. Habilita los permisos en tu navegador.';
      } else if (err.message.includes('NotFoundError')) {
        errorMsg = 'No se encontró ninguna cámara en tu dispositivo.';
      } else if (err.message.includes('NotReadableError')) {
        errorMsg = 'La cámara está siendo usada por otra aplicación.';
      } else if (err.message.includes('secure context')) {
        errorMsg = 'Se requiere HTTPS para acceder a la cámara.';
      } else {
        errorMsg = `Error: ${err.message}`;
      }
      
      setCameraError(errorMsg);
      
      // Limpiar recursos
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }
  };

  const stopCamera = () => {
    addLog('⏹️ Deteniendo cámara...');
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    setIsScanning(false);
    setCameraError(null);
    addLog('✅ Cámara detenida');
  };

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen text="Cargando sesión..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm px-6 py-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-3xl">📱</div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Escáner de Entrada/Salida
              </h1>
              <p className="text-sm text-gray-600">
                Escanea el QR dinámico del colegio (o el QR del estudiante)
              </p>
            </div>
          </div>
          {profile && (
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{profile.nombres} {profile.apellidos}</p>
              <p className="text-xs text-gray-500 capitalize">{profile.role}</p>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Controles principales */}
        <Card className="p-6">
          <div className="text-center space-y-4">
            <div className="text-4xl">🎯</div>
            <h2 className="text-xl font-semibold text-gray-900">Control de Acceso</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
              <button
                onClick={startCamera}
                disabled={isScanning || processing}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 disabled:transform-none shadow-lg flex items-center justify-center space-x-2"
              >
                <span className="text-xl">📷</span>
                <span>{isScanning ? 'Cámara Activa' : 'Activar Cámara'}</span>
              </button>

              <button
                onClick={captureQR}
                disabled={!isScanning || processing}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 disabled:transform-none shadow-lg flex items-center justify-center space-x-2"
              >
                <span className="text-xl">🔍</span>
                <span>{processing ? 'Procesando...' : 'Escanear QR'}</span>
              </button>

              <button
                onClick={stopCamera}
                disabled={!isScanning || processing}
                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 disabled:transform-none shadow-lg flex items-center justify-center space-x-2"
              >
                <span className="text-xl">⏹️</span>
                <span>Detener</span>
              </button>
            </div>
          </div>
        </Card>

        {/* Área de video */}
        <Card className="p-6">
          <div className="text-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Cámara de Escaneo</h3>
            <p className="text-sm text-gray-600">Posiciona el código QR del estudiante en el centro</p>
          </div>
          
          <div className="relative bg-gradient-to-br from-gray-900 to-black rounded-xl overflow-hidden shadow-2xl" style={{ aspectRatio: '4/3' }}>
            {cameraError ? (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100">
                <div className="text-center p-8">
                  <div className="text-6xl mb-4">📷</div>
                  <h4 className="text-lg font-semibold text-red-700 mb-2">Error de Cámara</h4>
                  <p className="text-red-600 text-sm max-w-md">{cameraError}</p>
                  <button
                    onClick={startCamera}
                    className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Reintentar
                  </button>
                </div>
              </div>
            ) : !isScanning ? (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                <div className="text-center p-8">
                  <div className="text-6xl mb-4">📱</div>
                  <p className="text-white text-lg mb-4">Haz clic en "Activar Cámara" para comenzar</p>
                  <div className="text-gray-400 text-sm">
                    El sistema detectará automáticamente los códigos QR
                  </div>
                </div>
              </div>
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                
                {/* Overlay de escaneo mejorado */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {/* Marco de escaneo */}
                  <div className="relative">
                    <div className="w-64 h-64 border-4 border-green-400 rounded-2xl shadow-2xl bg-green-400/5 backdrop-blur-sm">
                      {/* Esquinas animadas */}
                      <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-2xl animate-pulse"></div>
                      <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-2xl animate-pulse"></div>
                      <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-2xl animate-pulse"></div>
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-2xl animate-pulse"></div>
                      
                      {/* Línea de escaneo */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-full h-1 bg-gradient-to-r from-transparent via-green-400 to-transparent animate-pulse"></div>
                      </div>
                    </div>
                    
                    {/* Instrucciones */}
                    <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                      <div className="bg-black/70 text-white px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm">
                        📱 Posiciona el QR del estudiante aquí
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>
        </Card>

        {/* Resultado */}
        {lastResult && (
          <Card className={`p-6 border-2 ${
            lastResult.ok 
              ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
              : 'bg-gradient-to-r from-red-50 to-pink-50 border-red-200'
          }`}>
            <div className="flex items-start space-x-4">
              <div className="text-4xl">
                {lastResult.ok ? '🎉' : '⚠️'}
              </div>
              <div className="flex-1">
                <h3 className={`font-bold text-xl ${
                  lastResult.ok ? 'text-green-800' : 'text-red-800'
                }`}>
                  {lastResult.ok ? '¡Registro Exitoso!' : 'Error en Registro'}
                </h3>
                <p className={`mt-2 text-lg ${
                  lastResult.ok ? 'text-green-700' : 'text-red-700'
                }`}>
                  {lastResult.message}
                </p>
                {lastResult.ok && lastResult.registro && (
                  <div className="mt-4 bg-white/50 rounded-lg p-4 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">👤</span>
                        <div>
                          <p className="font-semibold text-gray-700">Estudiante</p>
                          <p className="text-green-800 font-medium">{lastResult.registro.nombres} {lastResult.registro.apellidos}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">🆔</span>
                        <div>
                          <p className="font-semibold text-gray-700">Cédula</p>
                          <p className="text-green-800 font-medium">{lastResult.registro.cedula}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{lastResult.registro.accion === 'entrada' ? '🚪➡️' : '🚪⬅️'}</span>
                        <div>
                          <p className="font-semibold text-gray-700">Acción</p>
                          <p className={`font-bold text-lg capitalize ${
                            lastResult.registro.accion === 'entrada' ? 'text-blue-600' : 'text-orange-600'
                          }`}>
                            {lastResult.registro.accion}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">⏰</span>
                        <div>
                          <p className="font-semibold text-gray-700">Hora</p>
                          <p className="text-green-800 font-medium">{new Date(lastResult.registro.createdAt).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    </div>
                    {(lastResult.registro.qrIssuedAt || lastResult.registro.qrExpiresAt) && (
                      <div className="mt-3 text-xs text-gray-600">
                        {lastResult.registro.qrIssuedAt ? (
                          <p>
                            QR emitido: <span className="font-mono">{new Date(lastResult.registro.qrIssuedAt).toLocaleString()}</span>
                          </p>
                        ) : null}
                        {lastResult.registro.qrExpiresAt ? (
                          <p>
                            QR expira: <span className="font-mono">{new Date(lastResult.registro.qrExpiresAt).toLocaleString()}</span>
                          </p>
                        ) : null}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Error general */}
        {error && (
          <Card className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200 p-6">
            <div className="flex items-start space-x-3">
              <span className="text-3xl">🚨</span>
              <div>
                <h4 className="text-red-800 font-bold text-lg">Error del Sistema</h4>
                <p className="text-red-700 mt-1">{error}</p>
                <button
                  onClick={() => setError(null)}
                  className="mt-3 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </Card>
        )}

        {/* Logs de diagnóstico */}
        <Card className="bg-gray-50 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🔧</span>
              <h3 className="font-semibold text-gray-900">Logs del Sistema</h3>
            </div>
            <button
              onClick={() => setDebugLogs([])}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm transition-colors font-medium"
            >
              Limpiar
            </button>
          </div>
          <div className="bg-gradient-to-br from-gray-900 to-black text-green-400 p-4 rounded-xl font-mono text-sm max-h-48 overflow-y-auto shadow-inner">
            {debugLogs.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                💭 Los logs del sistema aparecerán aquí...
              </p>
            ) : (
              <div className="space-y-1">
                {debugLogs.map((log, index) => (
                  <p key={index} className="break-all leading-relaxed">
                    <span className="text-gray-500">[{String(index + 1).padStart(2, '0')}]</span> {log}
                  </p>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}