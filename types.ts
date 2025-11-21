
export enum GameMode {
    TRIVIA = 'Trivia',
    BALANCE_EQUATION = 'Balance Equation',
    IDENTIFY_CHEMICAL = 'Identify Chemical',
    FILL_IN_THE_BLANKS = 'Fill in the Blanks'
}

export enum TriviaDifficulty {
    EASY = 'Easy',
    MEDIUM = 'Medium',
    HARD = 'Hard',
    RANDOM = 'Random'
}

export interface TriviaQuestion {
    question: string;
    correctAnswer: string;
    incorrectAnswers: string[];
}

export interface BalancingEquation {
    reactants: string[];
    products: string[];
    balancedCoefficients: number[];
}

export interface IdentifyChemicalQuestion {
    formula: string;
    correctName: string;
    incorrectNames: string[];
}

export interface Score {
    correct: number;
    incorrect: number;
}

export interface PeriodicElement {
    name: string;
    atomicNumber: number;
    symbol: string;
    atomicMass: number;
    category: string;
    group: number;
    period: number;
}
