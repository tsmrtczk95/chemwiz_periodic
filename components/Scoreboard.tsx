import React from 'react';
import { Score } from '../types';

interface ScoreboardProps {
    score: Score;
    total: number;
    current?: number;
}

const Scoreboard: React.FC<ScoreboardProps> = ({ score, total, current }) => {
    return (
        <div className="w-full flex justify-around items-center bg-slate-100 dark:bg-slate-900/50 p-3 rounded-lg text-center font-bold border border-slate-200 dark:border-slate-700">
            <div className="text-green-600 dark:text-green-400">
                <span className="block text-sm text-text-muted-light dark:text-text-muted-dark">Correct</span>
                <span className="text-2xl">{score.correct}</span>
            </div>
            {current && total > 0 && (
                 <div className="text-primary">
                    <span className="block text-sm text-text-muted-light dark:text-text-muted-dark">Question</span>
                    <span className="text-2xl">{current} / {total}</span>
                 </div>
            )}
            <div className="text-red-600 dark:text-red-400">
                <span className="block text-sm text-text-muted-light dark:text-text-muted-dark">Incorrect</span>
                <span className="text-2xl">{score.incorrect}</span>
            </div>
        </div>
    );
};

export default Scoreboard;