'use client';

import React, { useState } from 'react';

interface CalendarProps {
    selectedDate?: Date;
    onDateSelect?: (date: Date) => void;
    markedDates?: Date[];
    className?: string;
}

export const Calendar: React.FC<CalendarProps> = ({
    selectedDate = new Date(),
    onDateSelect,
    markedDates = [],
    className = '',
}) => {
    const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate));

    const monthNames = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    const dayNames = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        return { daysInMonth, startingDayOfWeek };
    };

    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentMonth);

    const previousMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
    };

    const nextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
    };

    const isToday = (day: number) => {
        const today = new Date();
        return (
            day === today.getDate() &&
            currentMonth.getMonth() === today.getMonth() &&
            currentMonth.getFullYear() === today.getFullYear()
        );
    };

    const isSelected = (day: number) => {
        return (
            day === selectedDate.getDate() &&
            currentMonth.getMonth() === selectedDate.getMonth() &&
            currentMonth.getFullYear() === selectedDate.getFullYear()
        );
    };

    const isMarked = (day: number) => {
        return markedDates.some(date =>
            date.getDate() === day &&
            date.getMonth() === currentMonth.getMonth() &&
            date.getFullYear() === currentMonth.getFullYear()
        );
    };

    const handleDateClick = (day: number) => {
        const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
        onDateSelect?.(newDate);
    };

    const renderDays = () => {
        const days = [];
        
        // Empty cells for days before month starts
        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(
                <div key={`empty-${i}`} className="aspect-square p-2"></div>
            );
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const isCurrentDay = isToday(day);
            const isSelectedDay = isSelected(day);
            const hasAppointment = isMarked(day);

            days.push(
                <button
                    key={day}
                    onClick={() => handleDateClick(day)}
                    className={`
                        aspect-square p-2 rounded-lg text-sm font-medium transition-all
                        hover:bg-gray-100 relative
                        ${isCurrentDay && !isSelectedDay ? 'bg-blue-50 text-blue-700 font-bold ring-2 ring-blue-500' : ''}
                        ${isSelectedDay ? 'bg-red-500 text-white font-bold shadow-lg' : ''}
                        ${!isCurrentDay && !isSelectedDay ? 'text-gray-700' : ''}
                    `}
                >
                    {day}
                    {hasAppointment && !isSelectedDay && (
                        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-red-500 rounded-full"></div>
                    )}
                </button>
            );
        }

        return days;
    };

    return (
        <div className={`bg-white rounded-2xl shadow-sm p-6 ${className}`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={previousMonth}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>

                <h3 className="text-lg font-bold text-gray-900">
                    {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </h3>

                <button
                    onClick={nextMonth}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>

            {/* Day names */}
            <div className="grid grid-cols-7 gap-2 mb-2">
                {dayNames.map((day, index) => (
                    <div
                        key={index}
                        className="text-center text-xs font-semibold text-gray-500 p-2"
                    >
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-2">
                {renderDays()}
            </div>

            {/* Legend */}
            <div className="mt-6 pt-4 border-t flex items-center justify-center gap-6 text-xs">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-50 border-2 border-blue-500 rounded-lg"></div>
                    <span className="text-gray-600">Hoy</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-red-500 rounded-lg"></div>
                    <span className="text-gray-600">Seleccionado</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-white border border-gray-200 rounded-lg relative">
                        <div className="absolute bottom-0.5 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-red-500 rounded-full"></div>
                    </div>
                    <span className="text-gray-600">Cita</span>
                </div>
            </div>
        </div>
    );
};

