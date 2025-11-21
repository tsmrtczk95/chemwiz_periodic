
import { GoogleGenAI, Type } from "@google/genai";
import { TriviaQuestion, BalancingEquation, IdentifyChemicalQuestion, TriviaDifficulty } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const triviaSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            question: {
                type: Type.STRING,
                description: "The trivia question text.",
            },
            correctAnswer: {
                type: Type.STRING,
                description: "The single correct answer.",
            },
            incorrectAnswers: {
                type: Type.ARRAY,
                description: "An array of three incorrect answers.",
                items: { type: Type.STRING },
            },
        },
        required: ["question", "correctAnswer", "incorrectAnswers"],
    },
};

const balancingSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            reactants: {
                type: Type.ARRAY,
                description: "An array of chemical formulas for the reactants.",
                items: { type: Type.STRING }
            },
            products: {
                type: Type.ARRAY,
                description: "An array of chemical formulas for the products.",
                items: { type: Type.STRING }
            },
            balancedCoefficients: {
                type: Type.ARRAY,
                description: "An array of integers representing the stoichiometric coefficients for the balanced equation, in order of reactants then products.",
                items: { type: Type.INTEGER }
            }
        },
        required: ["reactants", "products", "balancedCoefficients"],
    }
};

const identificationSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            formula: {
                type: Type.STRING,
                description: "The chemical formula to be identified."
            },
            correctName: {
                type: Type.STRING,
                description: "The correct common or IUPAC name for the chemical."
            },
            incorrectNames: {
                type: Type.ARRAY,
                description: "An array of three plausible but incorrect names.",
                items: { type: Type.STRING }
            }
        },
        required: ["formula", "correctName", "incorrectNames"],
    }
};

export const generateTriviaQuestions = async (difficulty: TriviaDifficulty): Promise<TriviaQuestion[]> => {
    try {
        const prompt = `Generate 10 chemistry trivia questions about the periodic table for a ${difficulty} level. For each question, provide one correct answer and three plausible but incorrect answers. The difficulty should be reflected in the complexity and obscurity of the topics. For random difficulty, pick from any topic.`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: triviaSchema,
                temperature: 0.8,
            },
        });

        const jsonStr = response.text.trim();
        const questions = JSON.parse(jsonStr);
        
        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error("API returned an empty or invalid set of questions.");
        }

        return questions.slice(0, 10);
    } catch (error) {
        console.error("Error generating trivia questions:", error);
        throw new Error("Failed to fetch trivia questions. Please try again.");
    }
};

export const generateBalancingEquations = async (): Promise<BalancingEquation[]> => {
    try {
        const prompt = "Generate 10 unbalanced chemical equations for a high school chemistry student to practice balancing. Provide the reactants, products, and the correct coefficients for the balanced equation. Ensure the total number of coefficients matches the total number of reactants and products.";

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: balancingSchema,
            },
        });

        const jsonStr = response.text.trim();
        const equations = JSON.parse(jsonStr);
        if (!Array.isArray(equations) || equations.length === 0) {
            throw new Error("API returned an empty or invalid set of equations.");
        }
        
        return equations.slice(0, 10);
    } catch (error) {
        console.error("Error generating balancing equations:", error);
        throw new Error("Failed to fetch balancing equations. Please try again.");
    }
};

export const generateIdentificationQuestions = async (): Promise<IdentifyChemicalQuestion[]> => {
    try {
        const prompt = "Generate 10 chemical identification questions. For each, provide a common chemical formula, its correct name (common or IUPAC), and three plausible incorrect names.";

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: identificationSchema,
            },
        });
        
        const jsonStr = response.text.trim();
        const questions = JSON.parse(jsonStr);

        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error("API returned an empty or invalid set of questions.");
        }

        return questions.slice(0, 10);
    } catch (error) {
        console.error("Error generating identification questions:", error);
        throw new Error("Failed to fetch identification questions. Please try again.");
    }
};
