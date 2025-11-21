import React, { useState, useEffect, useMemo } from 'react';
import { TriviaDifficulty, TriviaQuestion, Score } from '../types';
import { generateTriviaQuestions } from '../services/geminiService';
import Scoreboard from './Scoreboard';
import LoadingSpinner from './LoadingSpinner';
import BackButton from './BackButton';

interface TriviaGameProps {
    backToMenu: () => void;
}

const TriviaGame: React.FC<TriviaGameProps> = ({ backToMenu }) => {
    const [difficulty, setDifficulty] = useState<TriviaDifficulty | null>(null);
    const [questions, setQuestions] = useState<TriviaQuestion[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState<Score>({ correct: 0, incorrect: 0 });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    const handleSelectDifficulty = async (level: TriviaDifficulty) => {
        setDifficulty(level);
        setIsLoading(true);
        setError(null);
        try {
            const fetchedQuestions = await generateTriviaQuestions(level);
            setQuestions(fetchedQuestions);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    const currentQuestion = questions[currentQuestionIndex];
    
    const shuffledAnswers = useMemo(() => {
        if (!currentQuestion) return [];
        return [...currentQuestion.incorrectAnswers, currentQuestion.correctAnswer].sort(() => Math.random() - 0.5);
    }, [currentQuestion]);

    const handleAnswer = (answer: string) => {
        if (isAnswered) return;

        setSelectedAnswer(answer);
        setIsAnswered(true);
        if (answer === currentQuestion.correctAnswer) {
            setScore(prev => ({ ...prev, correct: prev.correct + 1 }));
        } else {
            setScore(prev => ({ ...prev, incorrect: prev.incorrect + 1 }));
        }

        setTimeout(() => {
            goToNextQuestion();
        }, 1500);
    };

    const handleSkip = () => {
         if (isAnswered) return;
        setScore(prev => ({ ...prev, incorrect: prev.incorrect + 1 }));
        goToNextQuestion();
    }

    const goToNextQuestion = () => {
        setSelectedAnswer(null);
        setIsAnswered(false);
        setCurrentQuestionIndex(prev => prev + 1);
    };

    const resetGame = () => {
        setDifficulty(null);
        setQuestions([]);
        setCurrentQuestionIndex(0);
        setScore({ correct: 0, incorrect: 0 });
        setError(null);
        setIsAnswered(false);
        setSelectedAnswer(null);
    };

    if (!difficulty) {
        return (
            <div className="text-center animate-fade-in">
                 <BackButton onClick={backToMenu} />
                <h2 className="text-3xl font-semibold mb-6 text-secondary">Choose Your Challenge</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Object.values(TriviaDifficulty).map(level => (
                        <button key={level} onClick={() => handleSelectDifficulty(level)} className="p-4 bg-slate-200 dark:bg-slate-700 rounded-lg hover:bg-primary hover:text-white dark:hover:bg-primary transition-all duration-300 font-bold text-xl">
                            {level}
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    if (isLoading) {
        return <LoadingSpinner message="Generating your custom trivia quiz..." />;
    }

    if (error) {
        return <div className="text-center text-red-500">
            <p>Error: {error}</p>
            <button onClick={resetGame} className="mt-4 px-4 py-2 bg-slate-600 text-white rounded hover:bg-slate-500">Try Again</button>
        </div>;
    }

    if (currentQuestionIndex >= questions.length && questions.length > 0) {
        return (
            <div className="text-center animate-fade-in">
                <h2 className="text-4xl font-bold mb-4 text-secondary">Quiz Complete!</h2>
                <Scoreboard score={score} total={questions.length} />
                <div className="mt-8 flex justify-center gap-4">
                    <button onClick={resetGame} className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-hover transition-all font-bold">Play Again</button>
                    <BackButton onClick={backToMenu} isSecondary={true} />
                </div>
            </div>
        );
    }
    
    if (!currentQuestion) {
         return <div className="text-center text-text-muted-light dark:text-text-muted-dark">Could not load question.</div>
    }

    return (
        <div className="animate-fade-in">
            <Scoreboard score={score} total={questions.length} current={currentQuestionIndex + 1}/>
            <div className="mt-6 p-6 bg-slate-100 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
                <p className="text-xl md:text-2xl font-medium text-text-light dark:text-text-dark mb-6">{currentQuestion.question}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {shuffledAnswers.map(answer => {
                        const isCorrect = answer === currentQuestion.correctAnswer;
                        let buttonClass = 'p-4 rounded-lg text-left text-lg font-medium transition-all duration-300 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600';

                        if(isAnswered && isCorrect) {
                            buttonClass = 'p-4 rounded-lg text-left text-lg font-medium text-white bg-green-500 animate-pulse-correct';
                        } else if (isAnswered && selectedAnswer === answer && !isCorrect) {
                            buttonClass = 'p-4 rounded-lg text-left text-lg font-medium text-white bg-red-500 animate-shake-wrong';
                        }
                        return (
                            <button key={answer} onClick={() => handleAnswer(answer)} disabled={isAnswered} className={buttonClass}>
                                {answer}
                            </button>
                        );
                    })}
                </div>
            </div>
            <div className="mt-6 flex justify-between items-center">
                 <BackButton onClick={backToMenu} />
                <button onClick={handleSkip} disabled={isAnswered} className="px-6 py-2 bg-slate-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 transition-all font-semibold">Skip</button>
            </div>
        </div>
    );
};

export default TriviaGame;