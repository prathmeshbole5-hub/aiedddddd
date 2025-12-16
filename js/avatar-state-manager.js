// Simple Avatar State Management System
class AvatarStateManager {
  constructor() {
    this.currentState = {
      gender: 'female',
      ageGroup: 'middle',
      attire: 'saree',
      skinTone: 'medium',
    };

    this.pendingChanges = {};
    this.listeners = [];
    this.loadFromLocalStorage();
  }

  // Subscribe to state changes
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  // Notify all listeners of state change
  notifyListeners() {
    this.listeners.forEach(callback => callback(this.currentState, this.pendingChanges));
  }

  // Set a pending change
  setPending(key, value) {
    this.pendingChanges[key] = value;
    this.notifyListeners();
  }

  // Apply pending changes
  apply() {
    const validation = this.validate();
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    Object.assign(this.currentState, this.pendingChanges);
    this.pendingChanges = {};
    this.saveToLocalStorage();
    this.notifyListeners();
  }

  // Reset to default
  reset() {
    this.currentState = {
      gender: 'female',
      ageGroup: 'middle',
      attire: 'saree',
      skinTone: 'medium',
    };
    this.pendingChanges = {};
    this.saveToLocalStorage();
    this.notifyListeners();
  }

  // Randomize avatar
  randomize() {
    const genders = ['male', 'female'];
    const ageGroups = ['young', 'middle', 'senior'];
    const attires = ['saree', 'kurta', 'western', 'traditional'];
    const skinTones = ['light', 'medium', 'dark'];

    this.currentState = {
      gender: genders[Math.floor(Math.random() * genders.length)],
      ageGroup: ageGroups[Math.floor(Math.random() * ageGroups.length)],
      attire: attires[Math.floor(Math.random() * attires.length)],
      skinTone: skinTones[Math.floor(Math.random() * skinTones.length)],
    };
    this.pendingChanges = {};
    this.saveToLocalStorage();
    this.notifyListeners();
  }

  // Validate current state
  validate() {
    const state = { ...this.currentState, ...this.pendingChanges };

    // Validation rules
    if (state.attire === 'saree' && state.gender === 'male') {
      return { valid: false, error: 'Saree is not compatible with male gender' };
    }
    if (state.attire === 'kurta' && state.ageGroup === 'senior' && state.gender === 'female') {
      return { valid: false, error: 'Kurta may not suit senior females' };
    }

    return { valid: true };
  }

  // Get current state
  getState() {
    return this.currentState;
  }

  // Get current state (alias for compatibility)
  getCurrentState() {
    return this.currentState;
  }

  // Get pending changes
  getPendingChanges() {
    return this.pendingChanges;
  }

  // Check if there are pending changes
  hasPendingChanges() {
    return Object.keys(this.pendingChanges).length > 0;
  }

  // Save to localStorage
  saveToLocalStorage() {
    try {
      localStorage.setItem('avatarState', JSON.stringify(this.currentState));
    } catch (e) {
      console.warn('Failed to save avatar state to localStorage', e);
    }
  }

  // Load from localStorage
  loadFromLocalStorage() {
    try {
      const saved = localStorage.getItem('avatarState');
      if (saved) {
        this.currentState = JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load avatar state from localStorage', e);
    }
  }
}

// Export global instance
window.avatarStateManager = new AvatarStateManager();
