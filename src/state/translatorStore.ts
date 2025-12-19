import { create } from 'zustand';

interface TranslatorStore {
    // Mode
    mode: 'text' | 'video';

    // Text Mode State
    inputText: string;
    targetLanguage: string;
    translatedText: string;

    // Video Mode State
    videoUrl: string;
    videoId: string;
    transcript: any | null;
    isDubbing: boolean;

    // Actions
    setMode: (mode: 'text' | 'video') => void;
    setInputText: (text: string) => void;
    setTargetLanguage: (lang: string) => void;
    setTranslatedText: (text: string) => void;
    setVideoUrl: (url: string) => void;
    setVideoId: (id: string) => void;
    setTranscript: (transcript: any) => void;
    setIsDubbing: (isDubbing: boolean) => void;

    // Reset
    resetTranslator: () => void;
}

export const useTranslatorStore = create<TranslatorStore>((set) => ({
    // Initial State
    mode: 'text',
    inputText: '',
    targetLanguage: 'hi', // Default Hindi
    translatedText: '',
    videoUrl: '',
    videoId: '',
    transcript: null,
    isDubbing: false,

    // Actions
    setMode: (mode) => set({ mode }),
    setInputText: (inputText) => set({ inputText }),
    setTargetLanguage: (targetLanguage) => set({ targetLanguage }),
    setTranslatedText: (translatedText) => set({ translatedText }),
    setVideoUrl: (videoUrl) => set({ videoUrl }),
    setVideoId: (videoId) => set({ videoId }),
    setTranscript: (transcript) => set({ transcript }),
    setIsDubbing: (isDubbing) => set({ isDubbing }),

    // Reset Action
    resetTranslator: () => set({
        mode: 'text',
        inputText: '',
        targetLanguage: 'hi',
        translatedText: '',
        videoUrl: '',
        videoId: '',
        transcript: null,
        isDubbing: false
    })
}));
