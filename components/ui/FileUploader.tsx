import React, { useRef } from 'react';
import { Button } from './Button';

interface FileUploaderProps {
    label?: string;
    accept?: string;
    onChange: (file: File) => void;
    progress?: number;
    error?: string;
    fileName?: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
    label = 'Subir archivo',
    accept,
    onChange,
    progress,
    error,
    fileName,
}) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleClick = () => inputRef.current?.click();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onChange(e.target.files[0]);
        }
    };

    return (
        <div className="w-full">
            {label && <label className="block text-sm font-medium text-neutral-700 mb-1">{label}</label>}
            <div className="flex items-center gap-3">
                <input
                    type="file"
                    ref={inputRef}
                    className="hidden"
                    accept={accept}
                    onChange={handleFileChange}
                />
                <Button type="button" variant="secondary" onClick={handleClick} size="sm">
                    Seleccionar
                </Button>
                <span className="text-sm text-neutral-700 truncate max-w-xs">
                    {fileName || 'Ningún archivo seleccionado'}
                </span>
            </div>

            {progress !== undefined && progress > 0 && progress < 100 && (
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2.5">
                    <div
                        className="bg-primary h-2.5 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
            )}

            {error && <p className="mt-1 text-sm text-accent-red">{error}</p>}
        </div>
    );
};
