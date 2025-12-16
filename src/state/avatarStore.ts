import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { AvatarSelection, ValidationResult } from '@/types/avatar';

interface AvatarStore extends AvatarSelection {
  pendingChanges: Partial<AvatarSelection>;
  lastApplied: AvatarSelection;
  setPending: (key: keyof AvatarSelection, value: any) => void;
  apply: () => void;
  reset: () => void;
  randomize: () => void;
  validate: () => ValidationResult;
}

const DEFAULT_AVATAR: AvatarSelection = {
  gender: 'female',
  ageGroup: 'middle',
  attire: 'saree',
  skinTone: 'medium',
};

export const useAvatarStore = create<AvatarStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...DEFAULT_AVATAR,
        pendingChanges: {},
        lastApplied: DEFAULT_AVATAR,

        setPending: (key, value) => {
          set((state) => ({
            pendingChanges: {
              ...state.pendingChanges,
              [key]: value,
            },
          }));
        },

        apply: () => {
          const { pendingChanges, gender, ageGroup, attire, skinTone, validate } = get();
          
          if (Object.keys(pendingChanges).length === 0) return;

          const newState = {
            gender: pendingChanges.gender ?? gender,
            ageGroup: pendingChanges.ageGroup ?? ageGroup,
            attire: pendingChanges.attire ?? attire,
            skinTone: pendingChanges.skinTone ?? skinTone,
          };

          const validation = validate();
          if (!validation.valid) {
            throw new Error(validation.error);
          }

          set({
            gender: newState.gender,
            ageGroup: newState.ageGroup,
            attire: newState.attire,
            skinTone: newState.skinTone,
            lastApplied: newState,
            pendingChanges: {},
          });
        },

        reset: () => {
          set({
            ...DEFAULT_AVATAR,
            pendingChanges: {},
            lastApplied: DEFAULT_AVATAR,
          });
        },

        randomize: () => {
          const genders: ('male' | 'female')[] = ['male', 'female'];
          const ageGroups: ('young' | 'middle' | 'senior')[] = ['young', 'middle', 'senior'];
          const attires: ('saree' | 'kurta' | 'western' | 'traditional')[] = ['saree', 'kurta', 'western', 'traditional'];
          const skinTones: ('light' | 'medium' | 'dark')[] = ['light', 'medium', 'dark'];

          const newState = {
            gender: genders[Math.floor(Math.random() * genders.length)],
            ageGroup: ageGroups[Math.floor(Math.random() * ageGroups.length)],
            attire: attires[Math.floor(Math.random() * attires.length)],
            skinTone: skinTones[Math.floor(Math.random() * skinTones.length)],
          };

          set({
            ...newState,
            pendingChanges: {},
            lastApplied: newState,
          });
        },

        validate: () => {
          const { gender, ageGroup, attire } = get();
          
          // Validation rules
          if (attire === 'saree' && gender === 'male') {
            return { valid: false, error: 'Saree is not compatible with male gender' };
          }
          if (attire === 'kurta' && ageGroup === 'senior' && gender === 'female') {
            return { valid: false, error: 'Kurta with senior female may not suit' };
          }
          
          return { valid: true };
        },
      }),
      {
        name: 'avatar-store',
      }
    )
  )
);
