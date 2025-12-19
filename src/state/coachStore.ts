import { create } from 'zustand';

interface CoachStore {
    targetLanguage: string;
    inputText: string;
    feedback: any | null;

    setTargetLanguage: (lang: string) => void;
    setInputText: (text: string) => void;
    setFeedback: (feedback: any) => void;
    resetCoach: () => void;
}

export const useCoachStore = create<CoachStore>((set) => ({
    targetLanguage: 'hi',
    inputText: '',
    feedback: null,

    setTargetLanguage: (targetLanguage) => set({ targetLanguage }),
    setInputText: (inputText) => set({ inputText }),
    setFeedback: (feedback) => set({ feedback }),

    resetCoach: () => set({
        targetLanguage: 'hi',
        inputText: '',
        feedback: null
    })
}));
