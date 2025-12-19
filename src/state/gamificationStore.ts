import { create } from 'zustand';
import axios from 'axios';

interface UserScore {
    name: string;
    totalXP: number;
    level: number;
    badge?: string;
}

interface GamificationStore {
    // State
    totalXP: number;
    level: number;
    rank: number;
    leaderboard: UserScore[];
    loading: boolean;

    // Actions
    fetchLeaderboard: () => Promise<void>;
    fetchUserScore: () => Promise<void>;
    addXP: (amount: number, reason: 'quiz' | 'debate') => Promise<void>;
}

export const useGamificationStore = create<GamificationStore>((set, get) => ({
    totalXP: 0,
    level: 1,
    rank: 0,
    leaderboard: [],
    loading: false,

    fetchLeaderboard: async () => {
        set({ loading: true });
        try {
            const res = await axios.get('/api/leaderboard');
            set({ leaderboard: res.data });
        } catch (error) {
            console.error(error);
        } finally {
            set({ loading: false });
        }
    },

    fetchUserScore: async () => {
        try {
            const res = await axios.get('/api/user/score');
            set({
                totalXP: res.data.totalXP,
                level: res.data.level
            });
        } catch (error) {
            console.error(error);
        }
    },

    addXP: async (amount, reason) => {
        console.log(`GamificationStore: addXP called with ${amount} for ${reason}`);
        try {
            const res = await axios.post('/api/score/update', { xp: amount, activityType: reason });
            console.log("GamificationStore: API Response", res.data);
            if (res.data.success) {
                set({
                    totalXP: res.data.newXP,
                    level: res.data.level
                });
                // Refresh leaderboard to see if rank changed
                get().fetchLeaderboard();
            }
        } catch (error) {
            console.error("GamificationStore: Failed to add XP", error);
        }
    }
}));
