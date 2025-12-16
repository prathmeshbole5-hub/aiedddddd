import { create } from 'zustand';

export const useLessonStore = create((set, get) => ({
    currentLesson: null,
    teachingStatus: 'idle', // 'idle' | 'teaching' | 'paused' | 'completed'
    currentStepIndex: 0,

    // Actions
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

    // Helper to get current content to display/speak
    getCurrentContent: () => {
        const { currentLesson, currentStepIndex } = get();
        if (!currentLesson) return null;

        if (currentStepIndex === 0) {
            return {
                type: 'introduction',
                title: currentLesson.title,
                text: currentLesson.introduction,
                boardContent: [currentLesson.title, "Lesson Objectives:", ...currentLesson.objectives.slice(0, 3)]
            };
        }

        const contentIndex = currentStepIndex - 1;
        if (currentLesson.content && currentLesson.content[contentIndex]) {
            const section = currentLesson.content[contentIndex];
            return {
                type: 'section',
                title: section.title,
                text: section.content,
                boardContent: [section.title, ...(section.points || [section.content.substring(0, 50) + "..."])]
                // Assuming points might not exist, fallback to truncated content for board
            };
        }

        return null;
    }
}));
