// Interactive Avatar Component
// Wires UI controls to the 3D avatar, provides TTS (Google optional) and smooth skin-tone transitions

(function () {
  class InteractiveAvatarComponent {
    constructor() {
      this.state = {
        gender: 'female',
        ageGroup: 'middle',
        attire: 'saree',
        skinTone: 'medium',
        language: 'en-US',
        googleTTSKey: ''
      };

      // Map simple skin tone keys to colors
      this.skinToneMap = {
        light: 0xffe0c9,
        medium: 0xdeb887,
        dark: 0x8d5524
      };

      this.toneTransition = {
        active: false,
        currentColor: new THREE.Color(0xdeb887),
        targetColor: new THREE.Color(0xdeb887),
        duration: 600,
        startTime: 0
      };

      this.speaking = false;

      this.init();
    }

    init() {
      document.addEventListener('DOMContentLoaded', () => {
        this.cacheElements();
        this.attachListeners();
        this.ensureThreeJSReady();
        this.setupAccessibility();
        this.startAnimationTick();
      });
    }

    cacheElements() {
      this.el = {};
      this.el.avatarPreviewCanvas = document.getElementById('avatar-preview-canvas');
      this.el.avatarCanvas = document.getElementById('avatar-canvas');
      this.el.googleKeyInput = document.getElementById('google-tts-api-key');
      this.el.avatarSpeakGreet = document.getElementById('avatar-speak-greet-btn');
      this.el.avatarSpeakDesc = document.getElementById('avatar-speak-desc-btn');
      this.el.avatarUpdateBtn = document.getElementById('avatar-update-btn');
      this.el.avatarRandomizeBtn = document.getElementById('avatar-randomize-btn');
      this.el.avatarSavePng = document.getElementById('avatar-save-png-btn');
      this.el.avatarExportPdf = document.getElementById('avatar-export-pdf-btn');
      this.el.avatarLanguage = document.getElementById('avatar-language');
      this.el.avatarControlBtns = document.querySelectorAll('.avatar-control-btn[data-control]');
      this.el.skinToneBtns = document.querySelectorAll('[data-control="skinTone"]');

      // ARIA live region for status
      this.liveRegion = document.getElementById('avatar-live-region');
      if (!this.liveRegion) {
        this.liveRegion = document.createElement('div');
        this.liveRegion.id = 'avatar-live-region';
        this.liveRegion.setAttribute('aria-live', 'polite');
        this.liveRegion.style.position = 'absolute';
        this.liveRegion.style.left = '-9999px';
        this.liveRegion.style.width = '1px';
        this.liveRegion.style.height = '1px';
        this.liveRegion.style.overflow = 'hidden';
        document.body.appendChild(this.liveRegion);
      }
    }

    attachListeners() {
      // Control buttons (gender, age, attire, skinTone)
      this.el.avatarControlBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const control = btn.dataset.control;
          const value = btn.dataset.value;
          this.setControl(control, value, btn);
        });
      });

      // Skin tone specific
      this.el.skinToneBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const value = btn.dataset.value;
          this.setSkinTone(value);
        });
      });

      // Language change
      if (this.el.avatarLanguage) {
        this.el.avatarLanguage.addEventListener('change', (e) => {
          this.setLanguage(e.target.value);
        });
      }

      // Google key input
      if (this.el.googleKeyInput) {
        this.el.googleKeyInput.addEventListener('change', (e) => {
          this.state.googleTTSKey = e.target.value.trim();
        });
      }

      // Speak greet
      if (this.el.avatarSpeakGreet) {
        this.el.avatarSpeakGreet.addEventListener('click', async () => {
          await this.speakGreeting();
        });
      }

      // Speak description
      if (this.el.avatarSpeakDesc) {
        this.el.avatarSpeakDesc.addEventListener('click', async () => {
          await this.speakDescription();
        });
      }

      // Update avatar
      if (this.el.avatarUpdateBtn) {
        this.el.avatarUpdateBtn.addEventListener('click', () => {
          this.applyAvatarUpdate();
        });
      }

      // Randomize
      if (this.el.avatarRandomizeBtn) {
        this.el.avatarRandomizeBtn.addEventListener('click', () => {
          this.randomizeAvatar();
        });
      }

      // Save PNG
      if (this.el.avatarSavePng) {
        this.el.avatarSavePng.addEventListener('click', () => {
          this.savePreviewAsPNG();
        });
      }

      // Export PDF
      if (this.el.avatarExportPdf) {
        this.el.avatarExportPdf.addEventListener('click', () => {
          this.exportPreviewAsPDF();
        });
      }

      // Keyboard accessibility for control buttons
      document.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.classList.contains('avatar-control-btn')) {
          document.activeElement.click();
          e.preventDefault();
        }
      });
    }

    ensureThreeJSReady() {
      // Prefer to control existing threeJSManager; if not present, attempt to create a small preview scene
      const waitFor = () => {
        if (window.threeJSManager) {
          this.three = window.threeJSManager;
          // Initialize current color to avatar material color if available
          this.initCurrentToneFromAvatar();
        } else if (window.ParametricAvatarBuilder && this.el.avatarPreviewCanvas) {
          // create a small local scene for preview
          this.createLocalPreview();
        } else {
          setTimeout(waitFor, 100);
        }
      };

      waitFor();
    }

    initCurrentToneFromAvatar() {
      try {
        const avatar = this.three.avatar;
        if (!avatar) return;
        // find first mesh with material color
        let mesh = null;
        avatar.traverse((child) => {
          if (child.isMesh && child.material && child.material.color) {
            mesh = child;
          }
        });
        if (mesh) {
          this.toneTransition.currentColor.copy(mesh.material.color);
          this.toneTransition.targetColor.copy(mesh.material.color);
        }
      } catch (e) {
        // ignore
      }
    }

    createLocalPreview() {
      // Create a small Three.js scene bound to avatar-preview-canvas
      const canvas = this.el.avatarPreviewCanvas;
      if (!canvas) return;

      this.localScene = new THREE.Scene();
      this.localCamera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
      this.localCamera.position.set(0, 1.6, 2.5);
      this.localRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      this.localRenderer.setSize(canvas.clientWidth, canvas.clientHeight);

      const ambient = new THREE.AmbientLight(0xffffff, 0.6);
      this.localScene.add(ambient);
      const dir = new THREE.DirectionalLight(0xffffff, 0.8);
      dir.position.set(3, 5, 3);
      this.localScene.add(dir);

      // Build a fallback avatar using ParametricAvatarBuilder or simple geometry
      let avatarObj = null;
      try {
        if (window.ParametricAvatarBuilder) {
          avatarObj = window.ParametricAvatarBuilder.buildComplete(this.state.gender, this.state.ageGroup, this.state.attire, this.state.skinTone);
        }
      } catch (e) {
        console.warn('Fallback Parametric builder failed, creating simple avatar');
      }

      if (!avatarObj) {
        const group = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.0, 8), new THREE.MeshStandardMaterial({ color: this.skinToneMap[this.state.skinTone] }));
        body.position.y = 0.5;
        group.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), new THREE.MeshStandardMaterial({ color: this.skinToneMap[this.state.skinTone] }));
        head.position.y = 1.2;
        head.name = 'head';
        group.add(head);
        // simple eyes
        const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0x000000 }));
        leftEye.position.set(-0.06, 1.25, 0.18);
        group.add(leftEye);
        const rightEye = leftEye.clone(); rightEye.position.set(0.06, 1.25, 0.18); group.add(rightEye);
        avatarObj = group;
      }

      this.localAvatar = avatarObj;
      this.localScene.add(this.localAvatar);

      // store currentColor
      this.toneTransition.currentColor = new THREE.Color(this.skinToneMap[this.state.skinTone]);
      this.toneTransition.targetColor = this.toneTransition.currentColor.clone();

      // Ensure resize
      window.addEventListener('resize', () => this.handleLocalResize());
    }

    handleLocalResize() {
      if (!this.localRenderer || !this.localCamera || !this.el.avatarPreviewCanvas) return;
      const canvas = this.el.avatarPreviewCanvas;
      this.localCamera.aspect = canvas.clientWidth / canvas.clientHeight;
      this.localCamera.updateProjectionMatrix();
      this.localRenderer.setSize(canvas.clientWidth, canvas.clientHeight);
    }

    setupAccessibility() {
      // Make controls focusable and add aria labels
      this.el.avatarControlBtns.forEach(btn => {
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
        if (!btn.getAttribute('aria-label')) {
          const control = btn.dataset.control || 'control';
          const value = btn.dataset.value || '';
          btn.setAttribute('aria-label', `Set ${control} to ${value}`);
        }
      });
    }

    setControl(control, value, btn) {
      this.state[control] = value;
      // visual active
      this.el.avatarControlBtns.forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');

      // Apply immediately for skin tone
      if (control === 'skinTone') {
        this.setSkinTone(value);
      }
    }

    setSkinTone(value) {
      if (!this.skinToneMap[value]) return;
      this.state.skinTone = value;
      const targetHex = this.skinToneMap[value];
      this.toneTransition.targetColor.setHex(targetHex);
      this.toneTransition.startTime = performance.now();
      this.toneTransition.active = true;
      this.announce(`Skin tone changed to ${value}`);

      // If threeJS manager is present, also request avatar update
      if (this.three && typeof this.three.updateAvatar === 'function') {
        this.three.updateAvatar({ skinTone: value });
      }
    }

    setLanguage(lang) {
      this.state.language = lang;
      this.announce(`Language set to ${lang}`);
    }

    applyAvatarUpdate() {
      // Build params and send to threeJS manager if available
      const params = {
        gender: this.state.gender,
        ageGroup: this.state.ageGroup,
        attire: this.state.attire,
        skinTone: this.state.skinTone
      };

      if (this.three && typeof this.three.updateAvatar === 'function') {
        this.three.updateAvatar(params);
        this.announce('Avatar updated');
      } else if (this.localAvatar) {
        // simple update locally: change material colors
        this.toneTransition.targetColor.setHex(this.skinToneMap[this.state.skinTone]);
        this.toneTransition.active = true;
        this.announce('Avatar updated (preview)');
      }
    }

    randomizeAvatar() {
      const genders = ['male', 'female'];
      const ages = ['young', 'middle', 'senior'];
      const attires = ['saree', 'kurta', 'western', 'traditional'];
      const tones = Object.keys(this.skinToneMap);

      this.state.gender = genders[Math.floor(Math.random() * genders.length)];
      this.state.ageGroup = ages[Math.floor(Math.random() * ages.length)];
      this.state.attire = attires[Math.floor(Math.random() * attires.length)];
      this.setSkinTone(tones[Math.floor(Math.random() * tones.length)]);

      // update UI active states
      this.el.avatarControlBtns.forEach(b => {
        if (b.dataset.control && this.state[b.dataset.control] === b.dataset.value) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });

      this.applyAvatarUpdate();
      this.announce('Avatar randomized');
    }

    announce(text) {
      if (this.liveRegion) {
        this.liveRegion.textContent = text;
      }
    }

    async speakGreeting() {
      const greetingMap = {
        'en-US': 'Hello! I am your AI teacher. Let me help you learn!',
        'hi-IN': 'नमस्ते! मैं आपका AI शिक्षक हूँ। मुझे आपको सीखने में मदद करने दीजिए!',
        'ta-IN': 'வணக்கம்! நான் உங்கள் AI ஆசிரியர். உங்களுக்கு கற்க உதவ விடுங்கள்!'
      };

      const text = greetingMap[this.state.language] || greetingMap['en-US'];
      await this.speak(text);
    }
      async speakGreeting() {
        const greetingMap = {
          'en-US': 'Hello! I am your AI teacher. Let me help you learn!',
          'hi-IN': 'नमस्ते! मैं आपका AI शिक्षक हूँ। मुझे आपको सीखने में मदद करने दीजिए!',
          'ta-IN': 'வணக்கம்! நான் உங்கள் AI ஆசிரியர். உங்களுக்கு கற்க உதவ விடுங்கள்!'
        };

        const text = greetingMap[this.state.language] || greetingMap['en-US'];
      
        // Start lip-sync animation
        if (window.smoothLipSync) {
          window.smoothLipSync.extractMouthFromAvatar(this.three?.avatar || this.localAvatar);
          window.smoothLipSync.startSpeech(text, 3000);
        }
      
        await this.speak(text);
      
        // Stop lip-sync
        if (window.smoothLipSync) {
          window.smoothLipSync.stopSpeech();
        }
      }
    async speakDescription() {
      const desc = `I am a ${this.state.ageGroup} ${this.state.gender} wearing ${this.state.attire} with ${this.state.skinTone} skin tone.`;
      await this.speak(desc);
    }
      async speakDescription() {
        const desc = `I am a ${this.state.ageGroup} ${this.state.gender} wearing ${this.state.attire} with ${this.state.skinTone} skin tone.`;
      
        // Start lip-sync animation
        if (window.smoothLipSync) {
          window.smoothLipSync.extractMouthFromAvatar(this.three?.avatar || this.localAvatar);
          window.smoothLipSync.startSpeech(desc, 4000);
        }
      
        await this.speak(desc);
      
        // Stop lip-sync
        if (window.smoothLipSync) {
          window.smoothLipSync.stopSpeech();
        }
      }
    async speak(text) {
      if (this.speaking) return;
      this.speaking = true;
      this.animateSpeakingStart();

      try {
        if (this.state.googleTTSKey && this.state.googleTTSKey.length > 10) {
          await this.speakWithGoogleTTS(text, this.state.language, this.state.googleTTSKey);
        } else {
          await this.speakWithWebSpeech(text, this.state.language);
        }
      } catch (e) {
        console.warn('TTS failed, falling back to Web Speech API', e);
        await this.speakWithWebSpeech(text, this.state.language);
      } finally {
        this.animateSpeakingEnd();
        this.speaking = false;
      }
    }

    speakWithWebSpeech(text, language) {
      return new Promise((resolve, reject) => {
        if (!('speechSynthesis' in window)) {
          reject(new Error('Web Speech API not supported'));
          return;
        }

        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = language;
        utter.rate = 1.0;
        utter.pitch = 1.0;

        utter.onstart = () => {
          this.announce('Speaking');
        };
        utter.onerror = (e) => {
          reject(e);
        };
        utter.onend = () => {
          resolve();
        };

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      });
    }

    async speakWithGoogleTTS(text, language, apiKey) {
      const voiceLanguage = language.split('-')[0];
      const requestBody = {
        input: { text },
        voice: { languageCode: voiceLanguage },
        audioConfig: { audioEncoding: 'MP3' }
      };

      const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (!res.ok) {
        const textResp = await res.text();
        throw new Error(`Google TTS error: ${res.status} ${textResp}`);
      }

      const data = await res.json();
      const audioContent = data.audioContent;
      const audioData = Uint8Array.from(atob(audioContent), c => c.charCodeAt(0));
      const blob = new Blob([audioData], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);

      await this.playAudioUrl(url);
      URL.revokeObjectURL(url);
    }

    playAudioUrl(url) {
      return new Promise((resolve, reject) => {
        const audio = new Audio(url);
        audio.onended = () => resolve();
        audio.onerror = (e) => reject(e);
        audio.play().catch(reject);
      });
    }

    animateSpeakingStart() {
      // give a brief lively animation during speech: nod and mouth movement
      this.speakingStartTime = performance.now();
      this.speakingAnimating = true;
    }

    animateSpeakingEnd() {
      this.speakingAnimating = false;
    }

    updateToneTransition(now) {
      if (!this.toneTransition.active) return;
      const t = Math.min(1, (now - this.toneTransition.startTime) / this.toneTransition.duration);
      const c = this.toneTransition.currentColor.clone().lerp(this.toneTransition.targetColor, t);

      // Apply color to avatar materials
      const applyColor = (color) => {
        try {
          if (this.three && this.three.avatar) {
            this.three.avatar.traverse((child) => {
              if (child.isMesh && child.material && child.material.color) {
                child.material.color.copy(color);
                if (child.material.needsUpdate !== undefined) child.material.needsUpdate = true;
              }
            });
          }

          if (this.localAvatar) {
            this.localAvatar.traverse((child) => {
              if (child.isMesh && child.material && child.material.color) {
                child.material.color.copy(color);
                if (child.material.needsUpdate !== undefined) child.material.needsUpdate = true;
              }
            });
          }
        } catch (e) {
          // ignore
        }
      };

      applyColor(c);

      if (t >= 1) {
        this.toneTransition.currentColor.copy(this.toneTransition.targetColor);
        this.toneTransition.active = false;
      }
    }

    updateSpeakingAnimation(now) {
      if (!this.speakingAnimating) return;
      const elapsed = now - this.speakingStartTime;
      const mouthOpen = 0.08 + Math.abs(Math.sin(elapsed * 0.02)) * 0.06;

      // If localAvatar exists, scale head or mouth
      const applyMouth = () => {
        try {
          const avatar = this.three ? this.three.avatar : this.localAvatar;
          if (!avatar) return;
          // try find 'head' or first sphere
          let head = null;
          avatar.traverse(child => {
            if (!head && child.isMesh && child.geometry && child.geometry.type && child.geometry.type.includes('Sphere')) {
              head = child;
            }
          });

          if (head) {
            head.scale.y = 1 + mouthOpen * 0.5;
          }
        } catch (e) {
          // ignore
        }
      };

      applyMouth();
    }

    startAnimationTick() {
      const tick = (now) => {
        // Tone transition
        this.updateToneTransition(now);

        // Speaking animation
        this.updateSpeakingAnimation(now);

        // Render local scene if present
        if (this.localRenderer && this.localScene && this.localCamera) {
          this.localRenderer.render(this.localScene, this.localCamera);
        }

        // Ask global three manager to handle resize occasionally
        if (this.three && typeof this.three.handleResize === 'function') {
          // no-op here; three manager has its own loop
        }

        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    }

    savePreviewAsPNG() {
      // Prefer preview canvas then avatar canvas
      const canvas = this.el.avatarPreviewCanvas || this.el.avatarCanvas;
      if (!canvas) return;

      try {
        const dataUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `avatar-preview-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        this.announce('Avatar PNG saved');
      } catch (e) {
        console.error('Save PNG failed', e);
        this.announce('Failed to save PNG');
      }
    }

    exportPreviewAsPDF() {
      // Use html2pdf if available, capture the preview container
      const container = document.getElementById('avatar-preview-container') || document.getElementById('avatar-container');
      if (!container) {
        this.announce('No preview container found');
        return;
      }

      if (window.html2pdf) {
        const opt = { margin: 0.2, filename: `avatar-${Date.now()}.pdf`, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 } };
        html2pdf().set(opt).from(container).save();
        this.announce('Avatar exported as PDF');
      } else {
        this.announce('PDF export not available');
      }
    }
  }

  // Create a global instance so other modules can interact if needed
  window.InteractiveAvatarComponent = new InteractiveAvatarComponent();
})();
