import React, { useState } from 'react';
import { GameMode } from './types';
import MainMenu from './components/MainMenu';
import TriviaGame from './components/TriviaGame';
import BalancingGame from './components/BalancingGame';
import IdentifyChemicalGame from './components/IdentifyChemicalGame';
import PeriodicTableGame from './components/PeriodicTableGame';
import ThemeToggle from './components/ThemeToggle';

const AtomIcon = () => (
    <svg viewBox="0 0 200 200" className="w-16 h-16 absolute -top-4 -left-4 opacity-10 dark:opacity-20 transform -rotate-12">
        <g stroke="currentColor" strokeWidth="6" fill="none">
            <ellipse cx="100" cy="100" rx="80" ry="30" transform="rotate(45 100 100)"/>
            <ellipse cx="100" cy="100" rx="80" ry="30" transform="rotate(-45 100 100)"/>
            <ellipse cx="100" cy="100" rx="80" ry="30" transform="rotate(0 100 100)"/>
            <circle cx="100" cy="100" r="15" fill="currentColor"/>
        </g>
    </svg>
);

const BeakerIcon = () => (
     <svg viewBox="0 0 100 100" className="w-20 h-20 absolute -bottom-6 -right-6 opacity-10 dark:opacity-20 transform rotate-12">
        <g stroke="currentColor" fill="none" strokeWidth="3">
            <path d="M20,90 H80 V30 H20 Z"/>
            <path d="M15,30 H85"/>
            <path d="M30,80 Q50,70 50,80 T70,80"/>
        </g>
     </svg>
);


const App: React.FC = () => {
    const [gameMode, setGameMode] = useState<GameMode | null>(null);

    const renderGameMode = () => {
        switch (gameMode) {
            case GameMode.TRIVIA:
                return <TriviaGame backToMenu={() => setGameMode(null)} />;
            case GameMode.BALANCE_EQUATION:
                return <BalancingGame backToMenu={() => setGameMode(null)} />;
            case GameMode.IDENTIFY_CHEMICAL:
                return <IdentifyChemicalGame backToMenu={() => setGameMode(null)} />;
            case GameMode.FILL_IN_THE_BLANKS:
                 return <PeriodicTableGame backToMenu={() => setGameMode(null)} />;
            default:
                return <MainMenu onSelectMode={setGameMode} />;
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
            <header className="w-full max-w-5xl mx-auto text-center mb-6 z-10">
                <div className="absolute top-4 right-4">
                    <ThemeToggle />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-primary tracking-wider">
                    ChemWhiz
                </h1>
                <p className="text-text-muted-light dark:text-text-muted-dark mt-2 text-lg">The Periodic Table Challenge</p>
            </header>
            <main className="w-full max-w-5xl mx-auto flex-grow flex items-center justify-center z-10">
                <div className="w-full h-full p-4 md:p-8 bg-surface-light dark:bg-surface-dark/50 rounded-2xl shadow-2xl shadow-primary/10 border border-slate-200 dark:border-slate-700 relative">
                    <AtomIcon />
                    {renderGameMode()}
                    <BeakerIcon />
                </div>
            </main>
            <footer className="text-center text-text-muted-light dark:text-text-muted-dark py-4 mt-6 z-10">
                <p>Powered by React, Tailwind CSS, and Gemini API</p>
            </footer>
        </div>
    );
};

export default App;