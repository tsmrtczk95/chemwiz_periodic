import React, { useState, useMemo, useEffect } from 'react';
import { PERIODIC_TABLE_ELEMENTS } from '../constants';
import Scoreboard from './Scoreboard';
import { Score, PeriodicElement } from '../types';
import BackButton from './BackButton';

interface PeriodicTableGameProps {
    backToMenu: () => void;
}

interface ElementTileProps {
    element: PeriodicElement;
    isBlank: boolean;
    isSubmitted: boolean;
    isCorrect: boolean | null;
    draggable: boolean;
    onDragStart: (e: React.DragEvent<HTMLDivElement>, symbol: string) => void;
}

const DraggableElement: React.FC<Omit<ElementTileProps, 'isBlank' | 'isSubmitted' | 'isCorrect'>> = ({ element, draggable, onDragStart }) => {
    const tileColor = `bg-${element.category}`;
    return (
        <div 
            draggable={draggable}
            onDragStart={(e) => onDragStart(e, element.symbol)}
            className={`p-2 w-24 h-24 flex flex-col justify-center items-center text-center rounded-md text-slate-900 ${tileColor} cursor-grab active:cursor-grabbing`}
        >
            <div className="font-bold text-2xl">{element.symbol}</div>
            <div className="text-sm truncate">{element.name}</div>
        </div>
    );
}


const TableCell: React.FC<{ 
    element: PeriodicElement,
    isBlank: boolean,
    isSubmitted: boolean,
    droppedSymbol: string | null,
    onDrop: (e: React.DragEvent<HTMLDivElement>, atomicNumber: number) => void,
    onDragOver: (e: React.DragEvent<HTMLDivElement>) => void,
}> = ({ element, isBlank, isSubmitted, droppedSymbol, onDrop, onDragOver }) => {
    
    const isCorrect = element.symbol === droppedSymbol;
    let borderColor = 'border-slate-300 dark:border-slate-800';
    let bgColor = 'bg-transparent';

    if(isSubmitted) {
        borderColor = isCorrect ? 'border-green-500' : 'border-red-500';
    }

    if (isBlank) {
        if(droppedSymbol) {
             const droppedElement = PERIODIC_TABLE_ELEMENTS.find(el => el.symbol === droppedSymbol);
             if(!droppedElement) return null;
             bgColor = `bg-${droppedElement.category}`;
        } else {
             bgColor = 'bg-slate-200 dark:bg-slate-700';
        }

        return (
            <div 
                onDrop={(e) => onDrop(e, element.atomicNumber)}
                onDragOver={onDragOver}
                className={`p-1 text-center border-2 ${borderColor} rounded-md flex flex-col justify-center items-center ${bgColor} min-h-[4rem]`}
            >
               {droppedSymbol && (
                 <>
                    <div className="text-xs text-left w-full text-slate-900">{element.atomicNumber}</div>
                    <div className="font-bold text-lg text-slate-900">{droppedSymbol}</div>
                 </>
               )}
            </div>
        );
    }

    return (
        <div className={`p-1 text-center border-2 ${borderColor} rounded-md text-slate-900 bg-${element.category} min-h-[4rem]`}>
            <div className="text-xs text-left">{element.atomicNumber}</div>
            <div className="font-bold text-lg">{element.symbol}</div>
            <div className="text-xs truncate">{element.name}</div>
        </div>
    );
};


const PeriodicTableGame: React.FC<PeriodicTableGameProps> = ({ backToMenu }) => {
    const [blankElements, setBlankElements] = useState<PeriodicElement[]>([]);
    const [userAnswers, setUserAnswers] = useState<{[key: number]: string | null}>({});
    const [availableElements, setAvailableElements] = useState<PeriodicElement[]>([]);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [score, setScore] = useState<Score>({ correct: 0, incorrect: 0 });

    const NUMBER_OF_BLANKS = 10;

    const setupGame = () => {
        const shuffled = [...PERIODIC_TABLE_ELEMENTS].filter(el => el.atomicNumber > 0).sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, NUMBER_OF_BLANKS);
        setBlankElements(selected);
        setAvailableElements([...selected].sort(() => 0.5 - Math.random()));
        
        const initialAnswers = selected.reduce((acc, curr) => {
            acc[curr.atomicNumber] = null;
            return acc;
        }, {} as {[key: number]: string | null});
        setUserAnswers(initialAnswers);

        setIsSubmitted(false);
        setScore({ correct: 0, incorrect: 0 });
    };

    useEffect(() => {
        setupGame();
    }, []);

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, symbol: string) => {
        e.dataTransfer.setData("elementSymbol", symbol);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, atomicNumber: number) => {
        e.preventDefault();
        const symbol = e.dataTransfer.getData("elementSymbol");
        if(!symbol) return;

        // If the spot is already filled, move the existing element back to the available pool
        const existingSymbolInSlot = userAnswers[atomicNumber];
        if (existingSymbolInSlot) {
            const existingElement = PERIODIC_TABLE_ELEMENTS.find(el => el.symbol === existingSymbolInSlot);
            if (existingElement) {
                setAvailableElements(prev => [...prev, existingElement]);
            }
        }
        
        // Check if another slot has the dropped element and clear it
        const updatedAnswers = { ...userAnswers };
        for(const key in updatedAnswers) {
            if(updatedAnswers[key] === symbol) {
                updatedAnswers[key] = null;
            }
        }
        
        setUserAnswers({ ...updatedAnswers, [atomicNumber]: symbol });
        setAvailableElements(prev => prev.filter(el => el.symbol !== symbol));
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const checkAnswers = () => {
        let correctCount = 0;
        blankElements.forEach(element => {
            if(userAnswers[element.atomicNumber] === element.symbol) {
                correctCount++;
            }
        });
        setScore({ correct: correctCount, incorrect: NUMBER_OF_BLANKS - correctCount });
        setIsSubmitted(true);
    };
    
    const resetGame = () => {
        setupGame();
    }

    const allElements = useMemo(() => {
        const grid: (PeriodicElement | null)[][] = Array(10).fill(null).map(() => Array(18).fill(null));
        PERIODIC_TABLE_ELEMENTS.forEach(el => {
            if (el.period > 0 && el.group > 0) {
                 grid[el.period - 1][el.group - 1] = el;
            }
        });
        return grid;
    }, []);

    return (
        <div className="w-full flex flex-col items-center">
            <div className="w-full flex justify-between items-start mb-4">
                <BackButton onClick={backToMenu} />
                <div className="text-center">
                    <h2 className="text-3xl font-semibold text-secondary">Fill in the Blanks</h2>
                    <p className="text-text-muted-light dark:text-text-muted-dark">Drag and drop the elements into their correct spots.</p>
                </div>
                <div className="w-28"></div>
            </div>

            {isSubmitted && <Scoreboard score={score} total={NUMBER_OF_BLANKS} />}
            
            <div className="overflow-x-auto p-2 w-full">
                <div className="grid gap-1 mx-auto" style={{ width: 'fit-content', gridTemplateColumns: 'repeat(18, minmax(4rem, 1fr))', gridTemplateRows: 'repeat(7, 1fr)' }}>
                    {allElements.flat().map((el, i) => {
                         if (!el) return <div key={`empty-${i}`} className="hidden sm:block"></div>;
                         
                         const isBlank = blankElements.some(blankEl => blankEl.atomicNumber === el.atomicNumber);
                         return (
                            <div key={el.atomicNumber} style={{ gridColumn: el.group, gridRow: el.period }}>
                                <TableCell 
                                    element={el} 
                                    isBlank={isBlank}
                                    droppedSymbol={userAnswers[el.atomicNumber] || null}
                                    isSubmitted={isSubmitted}
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                />
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mt-6 p-4 rounded-lg bg-slate-100 dark:bg-slate-800 w-full max-w-4xl">
                <h3 className="text-xl font-bold mb-4 text-center">Available Elements</h3>
                <div className="flex flex-wrap gap-2 justify-center min-h-[6rem]">
                    {availableElements.map(el => (
                        <DraggableElement 
                            key={el.symbol} 
                            element={el}
                            draggable={!isSubmitted}
                            onDragStart={handleDragStart}
                        />
                    ))}
                </div>
            </div>

            <div className="mt-6">
                {!isSubmitted ? (
                    <button onClick={checkAnswers} disabled={availableElements.length > 0} className="px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary-hover transition-all font-bold text-xl disabled:bg-slate-400 disabled:cursor-not-allowed">Check Answers</button>
                ) : (
                    <button onClick={resetGame} className="px-8 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-500 transition-all font-bold text-xl">Play Again</button>
                )}
            </div>
        </div>
    );
};

export default PeriodicTableGame;