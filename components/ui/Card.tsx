import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    className?: string;
    title?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, ...props }) => {
    return (
        <div
            className={`bg-surface rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 ${className}`}
            {...props}
        >
            {title && (
                <div className="px-6 py-4 border-b border-gray-50">
                    <h3 className="font-bold text-lg text-brand-black">{title}</h3>
                </div>
            )}
            <div className="p-6">{children}</div>
        </div>
    );
};
