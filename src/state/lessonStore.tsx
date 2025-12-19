import { create } from 'zustand';

interface LessonStore {
    currentLesson: any;
    teachingStatus: 'idle' | 'teaching' | 'paused' | 'completed';
    currentStepIndex: number;
    subject: string;
    topic: string;
    gradeLevel: string;
    lessonLanguage: string;
    feynmanTopic: string;
    feynmanTranscript: string;
    feynmanFeedback: any;
    setInputs: (inputs: any) => void;
    resetInputs: () => void;
    setLesson: (lesson: any) => void;
    startTeaching: () => void;
    stopTeaching: () => void;
    pauseTeaching: () => void;
    resumeTeaching: () => void;
    nextStep: () => void;
    setFeynmanState: (updates: any) => void;
    resetFeynman: () => void;
    getCurrentContent: () => any;
    debateState: {
        isActive: boolean;
        topic: string;
        history: any[];
        scores: { logic: number; grammar: number };
    };
    startDebate: (topic: string) => void;
    addDebateTurn: (turn: any) => void;
    updateDebateScores: (logic: number, grammar: number) => void;
    endDebate: () => void;
}

export const useLessonStore = create<LessonStore>((set, get) => ({
    currentLesson: null,
    teachingStatus: 'idle', // 'idle' | 'teaching' | 'paused' | 'completed'
    currentStepIndex: 0,

    // Persistent Input State
    subject: 'mathematics',
    topic: '',
    gradeLevel: '5',
    lessonLanguage: 'English',

    // Feynman Board Persistent State
    feynmanTopic: '',
    feynmanTranscript: '',
    feynmanFeedback: null,

    // Actions
    setInputs: (inputs) => set((state) => ({ ...state, ...inputs })),
    resetInputs: () => set({
        subject: 'mathematics',
        topic: '',
        gradeLevel: '5',
        lessonLanguage: 'English',
        currentLesson: null,
        teachingStatus: 'idle',
        currentStepIndex: 0
    }),
    setLesson: (lesson) => set({ currentLesson: lesson }),

    startTeaching: () => {
        const { currentLesson } = get();
        if (currentLesson) {
            set({
                teachingStatus: 'teaching',
                currentStepIndex: 0,
            });
        }
    },

    stopTeaching: () => set({
        teachingStatus: 'idle',
        currentStepIndex: 0
    }),

    pauseTeaching: () => set({ teachingStatus: 'paused' }),

    resumeTeaching: () => set({ teachingStatus: 'teaching' }),

    nextStep: () => {
        const { currentLesson, currentStepIndex } = get();
        if (!currentLesson) return;

        // Calculate total steps: Introduction + content sections + conclusion(optional)
        // For simplicity, let's say step 0 is intro, and subsequent steps are content items
        const totalSteps = 1 + (currentLesson.content?.length || 0);

        if (currentStepIndex < totalSteps - 1) {
            set({ currentStepIndex: currentStepIndex + 1 });
        } else {
            set({ teachingStatus: 'completed' });
        }
    },

    // Feynman Actions
    setFeynmanState: (updates) => set((state) => ({ ...state, ...updates })),
    resetFeynman: () => set({
        feynmanTopic: '',
        feynmanTranscript: '',
        feynmanFeedback: null
    }),

    // Helper to get current content to display/speak
    getCurrentContent: () => {
        const { currentLesson, currentStepIndex } = get();
        if (!currentLesson) return null;

        if (currentStepIndex === 0) {
            return {
                type: 'introduction',
                title: currentLesson.title,
                text: currentLesson.introduction,
                boardContent: [currentLesson.title, "Lesson Objectives:", ...(currentLesson.objectives?.slice(0, 3) || ["Understanding the topic", "Key concepts", "Practical application"])]
            };
        }

        const contentIndex = currentStepIndex - 1;
        if (currentLesson.content && currentLesson.content[contentIndex]) {
            const section = currentLesson.content[contentIndex];
            return {
                type: 'section',
                title: section.title,
                text: section.content,
                boardContent: [section.title, ...(section.points || [section.content ? (section.content.substring(0, 50) + "...") : "Loading..."])]
            };
        }

        return null;
    },

    // Debate Mode State
    debateState: {
        isActive: false,
        topic: '',
        history: [], // { speaker: 'user'|'ai', text: string, score?: any }
        scores: { logic: 50, grammar: 50 } // Start at neutral
    },

    startDebate: (topic) => set((state) => ({
        debateState: {
            isActive: true,
            topic,
            history: [],
            scores: { logic: 50, grammar: 50 }
        }
    })),

    addDebateTurn: (turn) => set((state) => ({
        debateState: {
            ...state.debateState,
            history: [...state.debateState.history, turn]
        }
    })),

    updateDebateScores: (logic, grammar) => set((state) => ({
        debateState: {
            ...state.debateState,
            scores: { logic, grammar }
        }
    })),

    endDebate: () => set((state) => ({
        debateState: { ...state.debateState, isActive: false }
    }))
}));

