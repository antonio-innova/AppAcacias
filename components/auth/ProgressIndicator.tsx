import React from 'react';

interface ProgressIndicatorProps {
    currentStep: number;
    totalSteps: number;
    steps: string[];
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ currentStep, totalSteps, steps }) => {
    return (
        <div className="mb-8">
            {/* Progress Bar */}
            <div className="relative">
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-200 -translate-y-1/2"></div>
                <div 
                    className="absolute top-1/2 left-0 h-0.5 bg-primary -translate-y-1/2 transition-all duration-300"
                    style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
                ></div>
                
                {/* Step Dots */}
                <div className="relative flex justify-between">
                    {Array.from({ length: totalSteps }).map((_, index) => {
                        const stepNumber = index + 1;
                        const isCompleted = stepNumber < currentStep;
                        const isCurrent = stepNumber === currentStep;
                        
                        return (
                            <div key={stepNumber} className="flex flex-col items-center">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
                                        isCompleted
                                            ? 'bg-primary text-white shadow-md'
                                            : isCurrent
                                            ? 'bg-primary text-white shadow-lg scale-110'
                                            : 'bg-white border-2 border-gray-200 text-gray-400'
                                    }`}
                                >
                                    {isCompleted ? (
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    ) : (
                                        stepNumber
                                    )}
                                </div>
                                <span className={`text-xs mt-2 font-medium transition-all ${
                                    isCurrent ? 'text-primary' : 'text-gray-500'
                                }`}>
                                    {steps[index]}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};


