import React from 'react';

interface LoadingSpinnerProps {
    message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = "Loading..." }) => {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 border-4 border-slate-300 dark:border-slate-600 border-t-primary rounded-full animate-spin"></div>
            <p className="mt-4 text-xl text-text-muted-light dark:text-text-muted-dark">{message}</p>
        </div>
    );
};

export default LoadingSpinner;