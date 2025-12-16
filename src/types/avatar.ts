// Avatar type definitions
export type Gender = 'male' | 'female';
export type AgeGroup = 'young' | 'middle' | 'senior';
export type Attire = 'saree' | 'kurta' | 'western' | 'traditional';
export type SkinTone = 'light' | 'medium' | 'dark';

export interface AvatarSelection {
  gender: Gender;
  ageGroup: AgeGroup;
  attire: Attire;
  skinTone: SkinTone;
}

export interface AvatarPreset {
  label: string;
  compatible: (gender: Gender, ageGroup: AgeGroup) => boolean;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}
