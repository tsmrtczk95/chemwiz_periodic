import React from 'react';
import { GameMode } from '../types';

interface MainMenuProps {
    onSelectMode: (mode: GameMode) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onSelectMode }) => {
    const gameModes = Object.values(GameMode);

    const icons = {
        [GameMode.TRIVIA]: '❓',
        [GameMode.BALANCE_EQUATION]: '⚖️',
        [GameMode.IDENTIFY_CHEMICAL]: '🧪',
        [GameMode.FILL_IN_THE_BLANKS]: '🧩'
    };
    
    const descriptions = {
        [GameMode.TRIVIA]: 'Test your knowledge with multiple-choice questions.',
        [GameMode.BALANCE_EQUATION]: 'Balance the scales of chemical reactions.',
        [GameMode.IDENTIFY_CHEMICAL]: 'Guess the chemical name from its formula.',
        [GameMode.FILL_IN_THE_BLANKS]: 'Complete the periodic table by filling in missing elements.'
    };

    return (
        <div className="text-center animate-fade-in">
            <h2 className="text-3xl font-semibold mb-2 text-secondary">Select a Game Mode</h2>
            <p className="text-text-muted-light dark:text-text-muted-dark mb-8">Choose a challenge to begin your chemistry adventure!</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {gameModes.map((mode) => (
                    <button
                        key={mode}
                        onClick={() => onSelectMode(mode)}
                        className="group bg-slate-100 dark:bg-slate-800 p-6 rounded-lg text-left hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-300 transform hover:scale-105 border border-slate-200 dark:border-slate-700 hover:border-primary"
                    >
                        <div className="flex items-center mb-2">
                            <span className="text-3xl mr-4">{icons[mode]}</span>
                            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-primary transition-colors">{mode}</h3>
                        </div>
                        <p className="text-text-muted-light dark:text-text-muted-dark">{descriptions[mode]}</p>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default MainMenu;