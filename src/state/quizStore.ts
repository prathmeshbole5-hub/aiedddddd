import { create } from 'zustand';

interface QuizStore {
    // Persistent Input State
    quizClass: string;
    quizLanguage: string;
    subject: string;
    topic: string;
    numberOfQuestions: number;

    // Persistent Result State
    quizData: any | null;
    revealedAnswers: { [key: number]: string | null };
    correctAnswers: { [key: number]: boolean };

    // Actions
    setQuizClass: (quizClass: string) => void;
    setQuizLanguage: (quizLanguage: string) => void;
    setSubject: (subject: string) => void;
    setTopic: (topic: string) => void;
    setNumberOfQuestions: (numberOfQuestions: number) => void;
    setQuizData: (data: any) => void;
    setRevealedAnswer: (index: number, answer: string, isCorrect: boolean) => void;

    // Reset
    resetQuiz: () => void;
}

export const useQuizStore = create<QuizStore>((set) => ({
    // Initial State
    quizClass: '',
    quizLanguage: 'English',
    subject: 'mathematics',
    topic: '',
    numberOfQuestions: 5,
    quizData: null,
    revealedAnswers: {},
    correctAnswers: {},

    // Actions
    setQuizClass: (quizClass) => set({ quizClass }),
    setQuizLanguage: (quizLanguage) => set({ quizLanguage }),
    setSubject: (subject) => set({ subject }),
    setTopic: (topic) => set({ topic }),
    setNumberOfQuestions: (numberOfQuestions) => set({ numberOfQuestions }),
    setQuizData: (data) => set({ quizData: data }),
    setRevealedAnswer: (index, answer, isCorrect) => set((state) => ({
        revealedAnswers: { ...state.revealedAnswers, [index]: answer },
        correctAnswers: { ...state.correctAnswers, [index]: isCorrect }
    })),

    // Reset Action
    resetQuiz: () => set({
        quizClass: '',
        quizLanguage: 'English',
        subject: 'mathematics',
        topic: '',
        numberOfQuestions: 5,
        quizData: null,
        revealedAnswers: {},
        correctAnswers: {}
    })
}));
