// Lip-Sync and Mouth Animation System
// Viseme mapping for natural mouth movements during speech

class LipSyncSystem {
  constructor() {
    // Phoneme to Viseme mapping (basic English/Hindi)
    this.phonemeVisemeMap = {
      // Consonants
      'p': 'Plosive', 'b': 'Plosive',
      'f': 'Labiodental', 'v': 'Labiodental',
      't': 'Alveolar', 'd': 'Alveolar',
      'n': 'Alveolar', 'l': 'Alveolar',
      's': 'Sibilant', 'z': 'Sibilant',
      'sh': 'Sibilant', 'zh': 'Sibilant',
      'ch': 'Palatal', 'j': 'Palatal',
      'k': 'Velar', 'g': 'Velar',
      'ng': 'Velar',
      'r': 'Approximant', 'w': 'Approximant', 'y': 'Approximant',
      'h': 'Glottal',
      'm': 'Nasal',

      // Vowels
      'a': 'OpenFront',
      'e': 'MidFront',
      'i': 'CloseFront',
      'o': 'MidBack',
      'u': 'CloseBack',
      'ə': 'Schwa'
    };

    // Viseme definitions with mouth shape parameters
    this.visemeShapes = {
      'Plosive': { jawOpen: 0.3, lipRound: 0.1, lipWidth: 0.2 },
      'Labiodental': { jawOpen: 0.2, lipRound: 0.5, lipWidth: 0.3 },
      'Alveolar': { jawOpen: 0.4, lipRound: 0, lipWidth: 0.1 },
      'Sibilant': { jawOpen: 0.2, lipRound: 0, lipWidth: 0.5 },
      'Palatal': { jawOpen: 0.3, lipRound: 0.2, lipWidth: 0.4 },
      'Velar': { jawOpen: 0.4, lipRound: 0, lipWidth: 0.1 },
      'Approximant': { jawOpen: 0.3, lipRound: 0.3, lipWidth: 0.3 },
      'Glottal': { jawOpen: 0.5, lipRound: 0, lipWidth: 0 },
      'Nasal': { jawOpen: 0, lipRound: 0.8, lipWidth: 0.4 },
      'OpenFront': { jawOpen: 0.8, lipRound: 0, lipWidth: 0.7 },
      'MidFront': { jawOpen: 0.5, lipRound: 0.2, lipWidth: 0.6 },
      'CloseFront': { jawOpen: 0.2, lipRound: 0.3, lipWidth: 0.4 },
      'MidBack': { jawOpen: 0.5, lipRound: 0.6, lipWidth: 0.5 },
      'CloseBack': { jawOpen: 0.3, lipRound: 0.8, lipWidth: 0.3 },
      'Schwa': { jawOpen: 0.3, lipRound: 0.2, lipWidth: 0.2 },
      'Neutral': { jawOpen: 0, lipRound: 0, lipWidth: 0 }
    };

    this.currentViseme = 'Neutral';
    this.animationQueue = [];
    this.isAnimating = false;
  }

  // Convert text to approximate phonemes
  textToPhonemes(text, language = 'en') {
    // Simplified phoneme extraction (production would use proper TTS metadata)
    const phonemes = [];
    const words = text.toLowerCase().split(' ');

    for (const word of words) {
      for (let i = 0; i < word.length; i++) {
        const char = word[i];
        const pair = word.substring(i, i + 2);

        // Check digraphs first
        if (this.phonemeVisemeMap[pair]) {
          phonemes.push({ phoneme: pair, viseme: this.phonemeVisemeMap[pair] });
          i++; // Skip next character
        } else if (this.phonemeVisemeMap[char]) {
          phonemes.push({ phoneme: char, viseme: this.phonemeVisemeMap[char] });
        }
      }
      phonemes.push({ phoneme: ' ', viseme: 'Neutral', duration: 100 });
    }

    return phonemes;
  }

  // Create animation frame for a viseme
  createVisemeFrame(viseme, duration = 50) {
    const shape = this.visemeShapes[viseme] || this.visemeShapes['Neutral'];
    return {
      viseme,
      shape,
      duration
    };
  }

  // Generate mouth animation keyframes from text
  generateAnimationKeyframes(text, language = 'en', totalDuration = 3000) {
    const phonemes = this.textToPhonemes(text, language);
    const keyframes = [];
    const timePerPhoneme = totalDuration / phonemes.length;

    let currentTime = 0;

    for (const { phoneme, viseme } of phonemes) {
      if (phoneme === ' ') {
        keyframes.push({
          time: currentTime,
          viseme: 'Neutral',
          shape: this.visemeShapes['Neutral']
        });
      } else {
        keyframes.push({
          time: currentTime,
          viseme,
          shape: this.visemeShapes[viseme]
        });
      }
      currentTime += timePerPhoneme;
    }

    return keyframes;
  }

  // Apply mouth animation to avatar
  applyMouthShape(avatarMouth, shape) {
    if (!avatarMouth) return;

    // Update morph targets if available
    if (avatarMouth.morphTargetInfluences) {
      avatarMouth.morphTargetInfluences[0] = shape.jawOpen; // Jaw
      avatarMouth.morphTargetInfluences[1] = shape.lipRound; // Lip rounding
      avatarMouth.morphTargetInfluences[2] = shape.lipWidth; // Lip width
    }

    // Fallback: Update scale/position
    if (avatarMouth.position) {
      avatarMouth.scale.y = 0.5 + shape.jawOpen * 0.5;
      avatarMouth.scale.x = 0.3 + shape.lipWidth * 0.7;
    }
  }

  // Animate mouth movement
  async animateMouth(avatarMouth, keyframes, onComplete) {
    if (this.isAnimating) return;
    this.isAnimating = true;

    const startTime = Date.now();
    const totalDuration = keyframes[keyframes.length - 1]?.time || 3000;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);

      // Find current keyframe
      let currentFrame = keyframes[0];
      for (const frame of keyframes) {
        if (frame.time <= elapsed) {
          currentFrame = frame;
        }
      }

      this.applyMouthShape(avatarMouth, currentFrame.shape);
      this.currentViseme = currentFrame.viseme;

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.isAnimating = false;
        this.applyMouthShape(avatarMouth, this.visemeShapes['Neutral']);
        if (onComplete) onComplete();
      }
    };

    animate();
  }

  // Idle mouth animation (breathing effect)
  createIdleAnimation() {
    const idle = [];
    for (let i = 0; i < 60; i++) {
      const breathAmount = Math.sin((i / 60) * Math.PI * 2) * 0.05;
      idle.push({
        time: i * 50,
        viseme: 'Neutral',
        shape: {
          jawOpen: breathAmount,
          lipRound: 0,
          lipWidth: 0
        }
      });
    }
    return idle;
  }

  // Generate SSML with viseme hints (for future use)
  generateSSMLWithVisemes(text) {
    // This would integrate with SSML-aware TTS providers
    return `<speak>
      <s>
        <amazon:effect viseme="pP" duration="100">${text}</amazon:effect>
      </s>
    </speak>`;
  }

  // Get viseme statistics for audio analysis
  analyzeAudio(audioBuffer) {
    // Simplified audio analysis for lip-sync timing
    // Production would use WebAudio API and FFT analysis
    const timestamps = [];
    const data = audioBuffer.getChannelData(0);
    
    let silence = true;
    for (let i = 0; i < data.length; i++) {
      const isSilent = Math.abs(data[i]) < 0.01;
      
      if (!isSilent && silence) {
        timestamps.push(i / audioBuffer.sampleRate);
        silence = false;
      } else if (isSilent && !silence) {
        silence = true;
      }
    }

    return timestamps;
  }
}

// Initialize global instance
window.lipSyncSystem = new LipSyncSystem();
console.log('👄 Lip-Sync System initialized');
