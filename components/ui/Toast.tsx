import React, { useEffect } from 'react';

export interface ToastProps {
    message: string;
    type?: 'success' | 'error' | 'info';
    onClose: () => void;
    duration?: number;
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'info', onClose, duration = 3000 }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, duration);
        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const bgColors = {
        success: 'bg-green-600',
        error: 'bg-accent-red',
        info: 'bg-neutral-900',
    };

    return (
        <div className={`fixed bottom-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg text-white ${bgColors[type]} animate-in slide-in-from-bottom-5`}>
            <div className="flex items-center gap-2">
                <span>{message}</span>
                <button onClick={onClose} className="ml-4 opacity-75 hover:opacity-100">
                    ×
                </button>
            </div>
        </div>
    );
};
