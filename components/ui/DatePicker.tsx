import React, { forwardRef } from 'react';
import { Input } from './Input';

interface DatePickerProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
    ({ label, error, className = '', ...props }, ref) => {
        return (
            <Input
                ref={ref}
                type="date"
                label={label}
                error={error}
                className={className}
                {...props}
            />
        );
    }
);

DatePicker.displayName = 'DatePicker';
