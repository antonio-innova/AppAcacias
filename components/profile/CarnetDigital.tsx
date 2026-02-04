'use client';

import React, { useRef, useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface CarnetDigitalProps {
    nombreCompleto: string;
    cedula: string;
    fotoUrl?: string | null;
    gradoSeccion?: string;
    tipoUsuario: 'estudiante' | 'personal' | 'docente';
    departamento?: string;
}

export function CarnetDigital({ 
    nombreCompleto, 
    cedula, 
    fotoUrl, 
    gradoSeccion,
    tipoUsuario,
    departamento
}: CarnetDigitalProps) {
    const carnetRef = useRef<HTMLDivElement>(null);
    const qrRef = useRef<HTMLDivElement>(null);
    const [qrDataUrl, setQrDataUrl] = useState<string>('');

    const generarQR = () => {
        // Generar un código único para el carnet
        const datosQR = JSON.stringify({
            nombre: nombreCompleto,
            cedula: cedula,
            tipo: tipoUsuario,
            fecha: new Date().toISOString()
        });
        return datosQR;
    };

    // Función para convertir cualquier color a RGB hexadecimal
    const colorToHex = (color: string): string => {
        if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') {
            return '#ffffff';
        }
        
        // Si ya es hexadecimal, devolverlo
        if (color.startsWith('#')) {
            return color;
        }
        
        // Si es rgb/rgba, convertir a hex
        if (color.startsWith('rgb')) {
            const matches = color.match(/\d+/g);
            if (matches && matches.length >= 3) {
                const r = parseInt(matches[0]).toString(16).padStart(2, '0');
                const g = parseInt(matches[1]).toString(16).padStart(2, '0');
                const b = parseInt(matches[2]).toString(16).padStart(2, '0');
                return `#${r}${g}${b}`;
            }
        }
        
        // Fallback a colores conocidos
        const colorMap: { [key: string]: string } = {
            'white': '#ffffff',
            'black': '#000000',
            'gray': '#808080',
            'gray-200': '#e5e7eb',
            'gray-300': '#d1d5db',
            'gray-400': '#9ca3af',
            'gray-500': '#6b7280',
            'gray-600': '#4b5563',
            'gray-700': '#374151',
            'gray-800': '#1f2937',
            'gray-900': '#111827',
        };
        
        return colorMap[color.toLowerCase()] || '#ffffff';
    };

    // Generar QR como imagen base64
    useEffect(() => {
        if (qrRef.current) {
            const svg = qrRef.current.querySelector('svg');
            if (svg) {
                const svgData = new XMLSerializer().serializeToString(svg);
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const img = new Image();
                
                canvas.width = 60;
                canvas.height = 60;
                
                img.onload = () => {
                    if (ctx) {
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                        setQrDataUrl(canvas.toDataURL('image/png'));
                    }
                };
                
                img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
            }
        }
    }, [nombreCompleto, cedula, tipoUsuario]);

    const descargarCarnet = async () => {
        if (!carnetRef.current) return;

        try {
            const element = carnetRef.current;
            
            // Esperar a que las imágenes se carguen
            const images = element.querySelectorAll('img');
            await Promise.all(
                Array.from(images).map((img) => {
                    if (img.complete) return Promise.resolve();
                    return new Promise((resolve, reject) => {
                        img.onload = resolve;
                        img.onerror = reject;
                        setTimeout(resolve, 2000); // Timeout de 2 segundos
                    });
                })
            );

            // Usar html2canvas con configuración optimizada
            // Usar type assertion para incluir 'scale' que puede no estar en los tipos TypeScript
            const canvas = await html2canvas(element, {
                backgroundColor: '#dc2626', // Fondo rojo sólido
                logging: false,
                useCORS: true,
                allowTaint: true,
                scale: 4, // Aumentar resolución para mejor calidad
                onclone: (clonedDoc: Document) => {
                    // Asegurar que todos los gradientes y colores se conviertan a valores sólidos
                    const allElements = clonedDoc.querySelectorAll('*');
                    allElements.forEach((el: Element) => {
                        const htmlEl = el as HTMLElement;
                        const computed = window.getComputedStyle(htmlEl);
                        
                        // Convertir gradientes a colores sólidos
                        if (computed.backgroundImage && computed.backgroundImage.includes('gradient')) {
                            if (computed.backgroundImage.includes('yellow')) {
                                htmlEl.style.backgroundColor = '#fbbf24'; // Amarillo sólido
                            } else if (computed.backgroundImage.includes('red')) {
                                htmlEl.style.backgroundColor = '#dc2626'; // Rojo sólido
                            }
                            htmlEl.style.backgroundImage = 'none';
                        }
                        
                        // Asegurar que el elemento principal tenga fondo rojo
                        if (htmlEl === clonedDoc.body.firstElementChild || htmlEl.hasAttribute('data-carnet')) {
                            htmlEl.style.backgroundColor = '#dc2626';
                            htmlEl.style.backgroundImage = 'none';
                            }
                        
                        // Asegurar colores de texto
                        if (computed.color) {
                            htmlEl.style.color = computed.color;
                        }
                        
                        // Asegurar bordes
                        if (computed.borderColor && computed.borderColor !== 'rgba(0, 0, 0, 0)') {
                            htmlEl.style.borderColor = computed.borderColor;
                        }
                    });
                }
            } as any);

            // Crear PDF con dimensiones exactas del carnet (sin espacios en blanco)
            const imgData = canvas.toDataURL('image/png', 1.0);
            
            // Calcular dimensiones en mm basadas en el canvas
            // 1px = 0.264583mm (a 96 DPI)
            const mmPerPixel = 0.264583;
            const pdfWidth = (canvas.width * mmPerPixel);
            const pdfHeight = (canvas.height * mmPerPixel);
            
            // Hacer el carnet un poco más ancho (aumentar 10% en ancho)
            const adjustedWidth = pdfWidth * 1.1;
            const adjustedHeight = pdfHeight;

            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: [adjustedWidth, adjustedHeight]
            });

            // Agregar imagen sin márgenes, ocupando todo el espacio
            pdf.addImage(imgData, 'PNG', 0, 0, adjustedWidth, adjustedHeight, undefined, 'FAST');
            pdf.save(`carnet-${cedula}.pdf`);
        } catch (error) {
            console.error('Error al generar carnet:', error);
            alert('Error al generar el carnet. Por favor, intenta nuevamente.');
        }
    };

    return (
        <div className="space-y-4">
            {/* Vista previa del carnet */}
            <div 
                ref={carnetRef}
                data-carnet="true"
                className="bg-gradient-to-br from-red-600 to-red-700 rounded-xl shadow-2xl mx-auto overflow-hidden border-4 border-yellow-400"
                style={{ 
                    width: '400px', 
                    minHeight: '250px',
                    backgroundColor: '#dc2626',
                    background: 'linear-gradient(to bottom right, #dc2626, #b91c1c)',
                    color: '#ffffff',
                    borderColor: '#fbbf24',
                    borderWidth: '4px',
                    borderStyle: 'solid'
                }}
            >
                {/* Header con colores rojo y amarillo */}
                <div 
                    className="px-4 py-3 text-center border-b-2"
                    style={{
                        backgroundColor: '#fbbf24',
                        background: 'linear-gradient(to right, #fbbf24, #f59e0b)',
                        borderBottomColor: '#d97706',
                        borderBottomWidth: '2px',
                        borderBottomStyle: 'solid'
                    }}
                >
                    <h3 className="text-sm font-bold mb-0.5 uppercase tracking-wide" style={{ color: '#991b1b' }}>
                        Colegio Las Acacias
                    </h3>
                    <p className="text-[10px] font-semibold" style={{ color: '#7f1d1d' }}>
                        Carnet Estudiantil Digital
                    </p>
                </div>

                {/* Contenido del carnet */}
                <div className="p-4">
                    <div className="flex items-start gap-4 mb-3">
                        {/* Foto con borde amarillo */}
                    <div className="flex-shrink-0">
                        {fotoUrl ? (
                                <div 
                                    className="w-24 h-28 rounded-lg overflow-hidden border-4 shadow-lg"
                                    style={{
                                        borderColor: '#fbbf24',
                                        borderWidth: '4px',
                                        borderStyle: 'solid'
                                    }}
                                >
                            <img 
                                src={fotoUrl} 
                                alt={nombreCompleto}
                                        className="w-full h-full object-cover"
                            />
                                </div>
                        ) : (
                                <div 
                                    className="w-24 h-28 rounded-lg border-4 flex items-center justify-center shadow-lg"
                                    style={{
                                        backgroundColor: '#ffffff',
                                        borderColor: '#fbbf24',
                                        borderWidth: '4px',
                                        borderStyle: 'solid'
                                    }}
                                >
                                    <span className="text-3xl font-bold" style={{ color: '#dc2626' }}>
                                    {nombreCompleto.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </span>
                            </div>
                        )}
                    </div>

                        {/* Información con fondo blanco */}
                        <div 
                            className="flex-1 rounded-lg p-3 shadow-inner border-2"
                            style={{
                                backgroundColor: '#ffffff',
                                borderColor: '#fde047',
                                borderWidth: '2px',
                                borderStyle: 'solid'
                            }}
                        >
                            <div className="space-y-2">
                        <div>
                                    <p className="text-[9px] font-semibold mb-0.5 uppercase" style={{ color: '#dc2626' }}>Nombre</p>
                                    <p className="text-xs font-bold leading-tight" style={{ color: '#111827' }}>{nombreCompleto}</p>
                        </div>
                        <div>
                                    <p className="text-[9px] font-semibold mb-0.5 uppercase" style={{ color: '#dc2626' }}>Cédula</p>
                                    <p className="text-xs font-bold" style={{ color: '#1f2937' }}>CI. {cedula}</p>
                        </div>
                        {gradoSeccion && gradoSeccion !== 'No especificado' && (
                            <div>
                                        <p className="text-[9px] font-semibold mb-0.5 uppercase" style={{ color: '#dc2626' }}>Grado</p>
                                        <p className="text-xs font-bold" style={{ color: '#1f2937' }}>{gradoSeccion}</p>
                            </div>
                        )}
                        {departamento && (
                            <div>
                                        <p className="text-[9px] font-semibold mb-0.5 uppercase" style={{ color: '#dc2626' }}>Departamento</p>
                                        <p className="text-xs font-bold" style={{ color: '#1f2937' }}>{departamento}</p>
                            </div>
                        )}
                            </div>
                    </div>
                </div>

                    {/* QR Code con fondo amarillo */}
                    <div 
                        className="flex items-center justify-center gap-3 rounded-lg p-2 border-2"
                        style={{
                            backgroundColor: '#fbbf24',
                            borderColor: '#f59e0b',
                            borderWidth: '2px',
                            borderStyle: 'solid'
                        }}
                    >
                    <div 
                        ref={qrRef}
                        data-qr="true"
                            className="p-1.5 rounded border-2 shadow-md" 
                            style={{ 
                                width: '60px', 
                                height: '60px', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                backgroundColor: '#ffffff',
                                borderColor: '#dc2626',
                                borderWidth: '2px',
                                borderStyle: 'solid'
                            }}
                    >
                        <QRCodeSVG 
                            value={generarQR()}
                            size={60}
                            level="M"
                        />
                    </div>
                    <div className="flex flex-col">
                            <p className="text-[9px] font-bold uppercase" style={{ color: '#991b1b' }}>
                            Escanea para validar
                        </p>
                            <p className="text-[8px] font-medium" style={{ color: '#b91c1c' }}>
                                ID Digital
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Botón de descarga */}
            <div className="text-center">
                <button
                    onClick={descargarCarnet}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors shadow-md"
                >
                    📥 Descargar Carnet (PDF)
                </button>
            </div>
        </div>
    );
}

