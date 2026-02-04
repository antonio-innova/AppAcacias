'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';

interface SuccessScreenProps {
    title: string;
    message: string;
    icon?: string;
    onContinue: () => void;
    buttonText?: string;
    citaInfo?: {
        fecha: string;
        hora: string;
    };
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({ 
    title, 
    message, 
    icon = '✅', 
    onContinue,
    buttonText = 'Continuar',
    citaInfo
}) => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center p-4">
            <div className="max-w-md w-full text-center">
                {/* Success Icon */}
                <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 animate-bounce">
                    <span className="text-6xl">{icon}</span>
                </div>
                
                {/* Title */}
                <h1 className="text-3xl font-bold text-neutral-900 mb-4">
                    {title}
                </h1>
                
                {/* Message */}
                <p className="text-neutral-700 text-lg mb-8">
                    {message}
                </p>
                
                {/* Cita Agendada Card (si existe) */}
                {citaInfo && (
                    <div className="bg-white rounded-2xl p-6 shadow-lg mb-6 text-left border-2 border-primary">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="text-2xl">📅</span>
                            <h3 className="font-bold text-neutral-900">Tu Cita está Agendada</h3>
                        </div>
                        <div className="bg-primary bg-opacity-10 rounded-xl p-4 mb-3">
                            <p className="text-sm text-neutral-700 mb-2">Fecha y Hora:</p>
                            <p className="text-lg font-bold text-neutral-900">
                                {new Date(citaInfo.fecha).toLocaleDateString('es-ES', { 
                                    weekday: 'long', 
                                    year: 'numeric', 
                                    month: 'long', 
                                    day: 'numeric' 
                                })}
                            </p>
                            <p className="text-2xl font-bold text-primary mt-1">
                                🕐 {citaInfo.hora}
                            </p>
                        </div>
                        <p className="text-xs text-neutral-700">
                            📍 Instalaciones de Las Acacias - Coordinación Académica
                        </p>
                    </div>
                )}
                
                {/* Success Details Card */}
                <div className="bg-white rounded-2xl p-6 shadow-lg mb-8 text-left">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-sm">
                            <span className="text-2xl">📧</span>
                            <div>
                                <p className="font-medium text-neutral-900">Revisa tu correo</p>
                                <p className="text-gray-600">Te hemos enviado un correo de confirmación</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <span className="text-2xl">⏱️</span>
                            <div>
                                <p className="font-medium text-neutral-900">Tiempo de procesamiento</p>
                                <p className="text-gray-600">24-48 horas hábiles</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <span className="text-2xl">📱</span>
                            <div>
                                <p className="font-medium text-neutral-900">Te contactaremos</p>
                                <p className="text-gray-600">Recibirás notificaciones sobre tu inscripción</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Continue Button */}
                <button
                    onClick={onContinue}
                    className="w-full bg-accent-red hover:bg-accent-red-700 text-white font-semibold py-4 rounded-2xl shadow-lg transition-all transform active:scale-95"
                >
                    {buttonText}
                </button>
                
                {/* Confetti Animation */}
                <div className="fixed inset-0 pointer-events-none">
                    {Array.from({ length: 20 }).map((_, i) => (
                        <div
                            key={i}
                            className="absolute animate-ping"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 2}s`,
                                animationDuration: '2s'
                            }}
                        >
                            {['🎉', '🎊', '⭐', '✨'][Math.floor(Math.random() * 4)]}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

