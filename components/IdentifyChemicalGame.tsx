import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { IdentifyChemicalQuestion, Score } from '../types';
import { generateIdentificationQuestions } from '../services/geminiService';
import Scoreboard from './Scoreboard';
import LoadingSpinner from './LoadingSpinner';
import BackButton from './BackButton';

interface IdentifyChemicalGameProps {
    backToMenu: () => void;
}

const FormulaDisplay: React.FC<{ formula: string }> = ({ formula }) => {
    return (
        <h2 className="text-5xl md:text-7xl font-mono p-6 bg-slate-100 dark:bg-slate-900 rounded-lg border-2 border-slate-200 dark:border-slate-700 text-center text-secondary"
            dangerouslySetInnerHTML={{ __html: formula.replace(/(\d+)/g, '<sub>$1</sub>') }} />
    );
};

const IdentifyChemicalGame: React.FC<IdentifyChemicalGameProps> = ({ backToMenu }) => {
    const [questions, setQuestions] = useState<IdentifyChemicalQuestion[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState<Score>({ correct: 0, incorrect: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    const fetchQuestions = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const fetchedQuestions = await generateIdentificationQuestions();
            setQuestions(fetchedQuestions);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const currentQuestion = questions[currentQuestionIndex];

    const shuffledAnswers = useMemo(() => {
        if (!currentQuestion) return [];
        return [...currentQuestion.incorrectNames, currentQuestion.correctName].sort(() => Math.random() - 0.5);
    }, [currentQuestion]);

    const handleAnswer = (answer: string) => {
        if (isAnswered) return;

        setSelectedAnswer(answer);
        setIsAnswered(true);
        if (answer === currentQuestion.correctName) {
            setScore(prev => ({ ...prev, correct: prev.correct + 1 }));
        } else {
            setScore(prev => ({ ...prev, incorrect: prev.incorrect + 1 }));
        }

        setTimeout(() => {
            goToNextQuestion();
        }, 1500);
    };

    const goToNextQuestion = () => {
        setSelectedAnswer(null);
        setIsAnswered(false);
        setCurrentQuestionIndex(prev => prev + 1);
    };

    const resetGame = () => {
        setCurrentQuestionIndex(0);
        setScore({ correct: 0, incorrect: 0 });
        setQuestions([]);
        fetchQuestions();
    };

    if (isLoading) return <LoadingSpinner message="Synthesizing chemical questions..." />;
    if (error) return <div className="text-center text-red-500"><p>Error: {error}</p><button onClick={fetchQuestions} className="mt-4 px-4 py-2 bg-slate-600 text-white rounded hover:bg-slate-500">Try Again</button></div>;

    if (currentQuestionIndex >= questions.length && questions.length > 0) {
        return (
            <div className="text-center animate-fade-in">
                <h2 className="text-4xl font-bold mb-4 text-secondary">Challenge Complete!</h2>
                <Scoreboard score={score} total={questions.length} />
                <div className="mt-8 flex justify-center gap-4">
                    <button onClick={resetGame} className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-hover transition-all font-bold">Play Again</button>
                    <BackButton onClick={backToMenu} isSecondary={true} />
                </div>
            </div>
        );
    }
    
    if (!currentQuestion) return <div className="text-center text-text-muted-light dark:text-text-muted-dark">Could not load question.</div>;

    return (
        <div className="animate-fade-in">
            <BackButton onClick={backToMenu} className="mb-4"/>
            <Scoreboard score={score} total={questions.length} current={currentQuestionIndex + 1}/>
            <div className="mt-6 text-center">
                <p className="text-xl md:text-2xl font-medium text-text-light dark:text-text-dark mb-6">What is the name of this chemical?</p>
                <FormulaDisplay formula={currentQuestion.formula} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                    {shuffledAnswers.map(answer => {
                        const isCorrect = answer === currentQuestion.correctName;
                        let buttonClass = 'p-4 rounded-lg text-lg font-medium transition-all duration-300 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600';

                        if(isAnswered && isCorrect) {
                             buttonClass = 'p-4 rounded-lg text-lg font-medium text-white bg-green-500 animate-pulse-correct';
                        } else if (isAnswered && selectedAnswer === answer && !isCorrect) {
                             buttonClass = 'p-4 rounded-lg text-lg font-medium text-white bg-red-500 animate-shake-wrong';
                        }
                        return (
                            <button key={answer} onClick={() => handleAnswer(answer)} disabled={isAnswered} className={buttonClass}>
                                {answer}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default IdentifyChemicalGame;