import React from 'react';

interface AvatarProps {
    src?: string | null;
    alt?: string;
    size?: 'sm' | 'md' | 'lg';
    fallback?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ src, alt, size = 'md', fallback = '?' }) => {
    const sizes = {
        sm: 'h-8 w-8 text-xs',
        md: 'h-10 w-10 text-sm',
        lg: 'h-14 w-14 text-base',
    };

    return (
        <div className={`relative inline-block rounded-full overflow-hidden bg-gray-200 ${sizes[size]}`}>
            {src ? (
                <img src={src} alt={alt} className="h-full w-full object-cover" />
            ) : (
                <div className="flex h-full w-full items-center justify-center font-medium text-gray-500">
                    {fallback}
                </div>
            )}
        </div>
    );
};
