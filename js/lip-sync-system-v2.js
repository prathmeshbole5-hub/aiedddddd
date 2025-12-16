// Enhanced Lip-Sync and Avatar Animation System
// Integrates with Three.js render loop for smooth mouth animations and facial expressions

class SmoothLipSyncAnimator {
  constructor() {
    this.isActive = false;
    this.mouthParts = {
      jaw: null,
      upperLip: null,
      lowerLip: null,
      tongue: null
    };

    // Viseme shapes with smooth transitions
    this.visemes = {
      'A': { jawOpen: 0.6, mouthWidth: 0.8, lipRound: 0.1 },
      'E': { jawOpen: 0.4, mouthWidth: 0.6, lipRound: 0.2 },
      'I': { jawOpen: 0.2, mouthWidth: 0.3, lipRound: 0.5 },
      'O': { jawOpen: 0.5, mouthWidth: 0.2, lipRound: 0.8 },
      'U': { jawOpen: 0.3, mouthWidth: 0.1, lipRound: 0.9 },
      'M': { jawOpen: 0.0, mouthWidth: 0.0, lipRound: 1.0 },
      'B': { jawOpen: 0.1, mouthWidth: 0.0, lipRound: 0.9 },
      'P': { jawOpen: 0.1, mouthWidth: 0.0, lipRound: 0.9 },
      'F': { jawOpen: 0.2, mouthWidth: 0.5, lipRound: 0.3 },
      'T': { jawOpen: 0.3, mouthWidth: 0.1, lipRound: 0.0 },
      'S': { jawOpen: 0.2, mouthWidth: 0.7, lipRound: 0.1 },
      'D': { jawOpen: 0.3, mouthWidth: 0.1, lipRound: 0.0 },
      'N': { jawOpen: 0.0, mouthWidth: 0.1, lipRound: 0.3 },
      'Rest': { jawOpen: 0.0, mouthWidth: 0.0, lipRound: 0.0 }
    };

    // Animation state
    this.animState = {
      currentViseme: 'Rest',
      targetViseme: 'Rest',
      blendFactor: 0,
      keyframes: [],
      startTime: 0,
      duration: 0,
      animating: false
    };

    // Breathing animation parameters
    this.breathingState = {
      active: false,
      phase: 0,
      speed: 0.02
    };
  }

  // Extract avatar mouth mesh from Three.js scene
  extractMouthFromAvatar(avatar) {
    if (!avatar) return;

    avatar.traverse((child) => {
      if (child.isMesh) {
        const name = child.name?.toLowerCase() || '';
        if (name.includes('mouth') || name.includes('jaw')) {
          this.mouthParts.jaw = child;
        } else if (name.includes('lip') && name.includes('upper')) {
          this.mouthParts.upperLip = child;
        } else if (name.includes('lip') && name.includes('lower')) {
          this.mouthParts.lowerLip = child;
        } else if (name.includes('tongue')) {
          this.mouthParts.tongue = child;
        }
      }
    });

    // If no named mouth parts found, create them from head
    if (!this.mouthParts.jaw) {
      this.createSimpleMouthMesh(avatar);
    }
  }

  // Create simple procedural mouth mesh if not found
  createSimpleMouthMesh(avatar) {
    if (!avatar) return;

    // Find head mesh
    let head = null;
    avatar.traverse((child) => {
      if (child.isMesh && child.geometry.type === 'SphereGeometry') {
        head = child;
      }
    });

    if (head) {
      // Create mouth mesh as child of head
      const mouthGeometry = new THREE.BoxGeometry(0.15, 0.05, 0.02);
      const mouthMaterial = new THREE.MeshStandardMaterial({
        color: 0x8B3A3A,
        roughness: 0.8,
        metalness: 0.0
      });
      this.mouthParts.jaw = new THREE.Mesh(mouthGeometry, mouthMaterial);
      this.mouthParts.jaw.name = 'mouth_jaw';
      this.mouthParts.jaw.position.set(0, -0.06, 0.18);
      head.add(this.mouthParts.jaw);

      // Store original scale for animations
      this.mouthParts.jaw.userData.originalScale = this.mouthParts.jaw.scale.clone();
    }
  }

  // Text to phoneme sequence (simplified)
  textToPhonemes(text) {
    const vowels = /[aeiou]/gi;
    const phonemes = [];

    for (let i = 0; i < text.length; i++) {
      const char = text[i].toUpperCase();
      let viseme = 'Rest';

      if (/[AEIOU]/.test(char)) {
        viseme = char;
      } else if (/[MBP]/.test(char)) {
        viseme = char;
      } else if (/[FV]/.test(char)) {
        viseme = 'F';
      } else if (/[TDN]/.test(char)) {
        viseme = 'T';
      } else if (/[SZ]/.test(char)) {
        viseme = 'S';
      } else if (char === ' ') {
        viseme = 'Rest';
      }

      phonemes.push({
        viseme,
        duration: 80 + Math.random() * 40 // vary slightly
      });
    }

    return phonemes;
  }

  // Generate animation keyframes from text
  generateKeyframes(text, totalDuration = 3000) {
    const phonemes = this.textToPhonemes(text);
    const keyframes = [];
    let time = 0;

    phonemes.forEach((phoneme, index) => {
      keyframes.push({
        time: time,
        viseme: phoneme.viseme,
        duration: phoneme.duration
      });

      time += phoneme.duration;
    });

    // Ensure we fill the total duration
    const scale = totalDuration / time;
    keyframes.forEach((kf) => {
      kf.time *= scale;
      kf.duration *= scale;
    });

    return keyframes;
  }

  // Start mouth animation for text
  startSpeech(text, duration = 3000) {
    const keyframes = this.generateKeyframes(text, duration);

    this.animState.keyframes = keyframes;
    this.animState.startTime = performance.now();
    this.animState.duration = duration;
    this.animState.animating = true;
    this.breathingState.active = false;

    return keyframes;
  }

  // Stop animation and return to rest
  stopSpeech() {
    this.animState.animating = false;
    this.animState.currentViseme = 'Rest';
    this.animState.targetViseme = 'Rest';
    this.breathingState.active = true;
  }

  // Main animation update (call from Three.js render loop)
  update(deltaTime) {
    if (this.animState.animating) {
      this.updateSpeechAnimation(deltaTime);
    } else if (this.breathingState.active) {
      this.updateBreathing(deltaTime);
    }

    // Apply current viseme blend
    this.applyVisemeBlend();
  }

  // Update during speech
  updateSpeechAnimation(deltaTime) {
    const elapsed = performance.now() - this.animState.startTime;
    const progress = Math.min(elapsed / this.animState.duration, 1.0);

    if (progress >= 1.0) {
      this.animState.animating = false;
      this.animState.currentViseme = 'Rest';
      this.animState.blendFactor = 0;
      this.breathingState.active = true;
      return;
    }

    // Find current and next keyframe
    let current = this.animState.keyframes[0];
    let next = this.animState.keyframes[0];

    for (let i = 0; i < this.animState.keyframes.length; i++) {
      const kf = this.animState.keyframes[i];
      if (kf.time <= elapsed) {
        current = kf;
        next = this.animState.keyframes[i + 1] || kf;
      }
    }

    // Smooth blend between visemes
    const nextTime = next.time || this.animState.duration;
    const segmentProgress = nextTime === current.time
      ? 0
      : (elapsed - current.time) / (nextTime - current.time);

    this.animState.currentViseme = current.viseme;
    this.animState.targetViseme = next.viseme;
    this.animState.blendFactor = Math.sin(segmentProgress * Math.PI) * 0.5 + 0.5; // smooth easing
  }

  // Breathing animation (idle)
  updateBreathing(deltaTime) {
    this.breathingState.phase += this.breathingState.speed;

    const breathAmount = Math.sin(this.breathingState.phase) * 0.05;
    this.animState.currentViseme = 'Rest';
    this.animState.targetViseme = 'Rest';

    if (this.mouthParts.jaw) {
      this.mouthParts.jaw.scale.y = (this.mouthParts.jaw.userData.originalScale?.y || 1) + breathAmount;
    }
  }

  // Blend and apply viseme to mouth geometry
  applyVisemeBlend() {
    const current = this.visemes[this.animState.currentViseme] || this.visemes['Rest'];
    const target = this.visemes[this.animState.targetViseme] || this.visemes['Rest'];
    const blend = this.animState.blendFactor;

    // Lerp between current and target
    const blended = {
      jawOpen: current.jawOpen * (1 - blend) + target.jawOpen * blend,
      mouthWidth: current.mouthWidth * (1 - blend) + target.mouthWidth * blend,
      lipRound: current.lipRound * (1 - blend) + target.lipRound * blend
    };

    this.applyMouthShape(blended);
  }

  // Apply mouth deformation
  applyMouthShape(shape) {
    if (this.mouthParts.jaw) {
      const original = this.mouthParts.jaw.userData.originalScale || new THREE.Vector3(1, 1, 1);

      // Jaw opens/closes
      this.mouthParts.jaw.scale.y = original.y * (0.5 + shape.jawOpen);

      // Mouth width
      this.mouthParts.jaw.scale.x = original.x * (0.5 + shape.mouthWidth);

      // Slight Z scale for lip rounding
      this.mouthParts.jaw.scale.z = original.z * (0.8 + shape.lipRound * 0.5);
    }
  }

  // Create idle/breathing animation
  startIdleAnimation() {
    this.animState.animating = false;
    this.breathingState.active = true;
    this.breathingState.phase = 0;
  }
}

// Global instance
window.smoothLipSync = new SmoothLipSyncAnimator();
console.log('👄 Smooth Lip-Sync with Three.js animation initialized');
