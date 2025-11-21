import React from 'react';

interface BackButtonProps {
    onClick: () => void;
    className?: string;
    isSecondary?: boolean;
}

const BackButton: React.FC<BackButtonProps> = ({ onClick, className = '', isSecondary = false }) => {
    const baseClass = 'font-bold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-focus';
    const primaryClass = 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600';
    const secondaryClass = 'bg-transparent border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700';

    return (
        <button onClick={onClick} className={`${baseClass} ${isSecondary ? secondaryClass : primaryClass} ${className}`}>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Back to Menu
        </button>
    );
};

export default BackButton;