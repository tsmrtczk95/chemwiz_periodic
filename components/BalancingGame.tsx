import React, { useState, useEffect, useCallback } from 'react';
import { BalancingEquation, Score } from '../types';
import { generateBalancingEquations } from '../services/geminiService';
import Scoreboard from './Scoreboard';
import LoadingSpinner from './LoadingSpinner';
import BackButton from './BackButton';

interface BalancingGameProps {
    backToMenu: () => void;
}

const FormulaPart: React.FC<{ part: string }> = ({ part }) => {
    return (
        <span className="text-2xl md:text-3xl font-mono" dangerouslySetInnerHTML={{ __html: part.replace(/(\d+)/g, '<sub>$1</sub>') }} />
    );
};

const BalancingGame: React.FC<BalancingGameProps> = ({ backToMenu }) => {
    const [equations, setEquations] = useState<BalancingEquation[]>([]);
    const [currentEquationIndex, setCurrentEquationIndex] = useState(0);
    const [score, setScore] = useState<Score>({ correct: 0, incorrect: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [userCoefficients, setUserCoefficients] = useState<string[]>([]);
    const [isAnswered, setIsAnswered] = useState(false);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

    const fetchEquations = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const fetchedEquations = await generateBalancingEquations();
            setEquations(fetchedEquations);
            if (fetchedEquations.length > 0) {
                const totalCoeffs = fetchedEquations[0].reactants.length + fetchedEquations[0].products.length;
                setUserCoefficients(Array(totalCoeffs).fill(''));
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEquations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const currentEquation = equations[currentEquationIndex];

    const handleInputChange = (index: number, value: string) => {
        if (/^\d*$/.test(value) && value.length <= 2) {
            const newCoefficients = [...userCoefficients];
            newCoefficients[index] = value;
            setUserCoefficients(newCoefficients);
        }
    };

    const checkAnswer = () => {
        if (isAnswered) return;
        const userNumbers = userCoefficients.map(c => parseInt(c || "1", 10));
        const correctNumbers = currentEquation.balancedCoefficients;

        const isAnswerCorrect = JSON.stringify(userNumbers) === JSON.stringify(correctNumbers);
        
        setIsAnswered(true);
        setIsCorrect(isAnswerCorrect);
        if (isAnswerCorrect) {
            setScore(prev => ({...prev, correct: prev.correct + 1}));
        } else {
            setScore(prev => ({...prev, incorrect: prev.incorrect + 1}));
        }
    };

    const goToNextQuestion = () => {
        const nextIndex = currentEquationIndex + 1;
        if(nextIndex < equations.length) {
            const nextEq = equations[nextIndex];
            const totalCoeffs = nextEq.reactants.length + nextEq.products.length;
            setUserCoefficients(Array(totalCoeffs).fill(''));
            setCurrentEquationIndex(nextIndex);
            setIsAnswered(false);
            setIsCorrect(null);
        } else {
            setCurrentEquationIndex(nextIndex); // End game
        }
    };

    const resetGame = () => {
        setCurrentEquationIndex(0);
        setScore({ correct: 0, incorrect: 0 });
        setEquations([]);
        fetchEquations();
    };

    if (isLoading) return <LoadingSpinner message="Crafting chemical equations..." />;
    if (error) return <div className="text-center text-red-500"><p>Error: {error}</p><button onClick={fetchEquations} className="mt-4 px-4 py-2 bg-slate-600 text-white rounded hover:bg-slate-500">Try Again</button></div>;
    
    if (currentEquationIndex >= equations.length && equations.length > 0) {
         return (
            <div className="text-center animate-fade-in">
                <h2 className="text-4xl font-bold mb-4 text-secondary">Challenge Complete!</h2>
                <Scoreboard score={score} total={equations.length} />
                <div className="mt-8 flex justify-center gap-4">
                    <button onClick={resetGame} className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-hover transition-all font-bold">Play Again</button>
                    <BackButton onClick={backToMenu} isSecondary={true}/>
                </div>
            </div>
        );
    }
    if (!currentEquation) return <div className="text-center text-text-muted-light dark:text-text-muted-dark">Could not load equation.</div>;

    const numReactants = currentEquation.reactants.length;

    return (
        <div className="animate-fade-in text-center">
            <BackButton onClick={backToMenu} className="absolute top-4 left-4" />
            <Scoreboard score={score} total={equations.length} current={currentEquationIndex + 1}/>
            <h2 className="text-2xl font-semibold mb-8 text-secondary mt-4">Balance the Equation</h2>

            <div className="flex items-center justify-center flex-wrap gap-2 md:gap-4 p-6 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
                {currentEquation.reactants.map((reactant, i) => (
                    <React.Fragment key={`r-${i}`}>
                        <div className="flex items-center gap-2">
                            <input type="text" value={userCoefficients[i]} onChange={(e) => handleInputChange(i, e.target.value)} disabled={isAnswered} className="w-12 h-12 text-2xl text-center bg-slate-200 dark:bg-slate-700 rounded border-2 border-slate-300 dark:border-slate-600 focus:border-primary focus:outline-none"/>
                            <FormulaPart part={reactant} />
                        </div>
                        {i < currentEquation.reactants.length - 1 && <span className="text-2xl font-bold mx-2">+</span>}
                    </React.Fragment>
                ))}
                
                <span className="text-3xl font-bold mx-4 text-secondary">→</span>

                {currentEquation.products.map((product, i) => (
                    <React.Fragment key={`p-${i}`}>
                        <div className="flex items-center gap-2">
                           <input type="text" value={userCoefficients[numReactants + i]} onChange={(e) => handleInputChange(numReactants + i, e.target.value)} disabled={isAnswered} className="w-12 h-12 text-2xl text-center bg-slate-200 dark:bg-slate-700 rounded border-2 border-slate-300 dark:border-slate-600 focus:border-primary focus:outline-none"/>
                            <FormulaPart part={product} />
                        </div>
                        {i < currentEquation.products.length - 1 && <span className="text-2xl font-bold mx-2">+</span>}
                    </React.Fragment>
                ))}
            </div>

            {isAnswered && (
                 <div className={`mt-4 text-xl font-bold ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {isCorrect ? 'Correct!' : 'Not quite. Correct answer: ' + currentEquation.balancedCoefficients.join(', ')}
                 </div>
            )}

            <div className="mt-8">
                {!isAnswered ? (
                    <button onClick={checkAnswer} className="px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary-hover transition-all font-bold text-xl">Check Answer</button>
                ) : (
                    <button onClick={goToNextQuestion} className="px-8 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-500 transition-all font-bold text-xl">Next</button>
                )}
            </div>
        </div>
    );
};

export default BalancingGame;