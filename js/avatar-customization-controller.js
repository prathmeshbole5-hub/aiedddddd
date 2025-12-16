// Avatar Customization UI Controller
class AvatarCustomizationController {
  constructor() {
    this.stateManager = window.avatarStateManager;
    this.toastTimeout = null;
    this.isUpdating = false;

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.subscribeToStateChanges();
    this.render();
  }

  setupEventListeners() {
    // Gender buttons
    document.querySelectorAll('[data-control="gender"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.stateManager.setPending('gender', e.target.dataset.value);
        this.updateControlStates();
      });
    });

    // Age Group buttons
    document.querySelectorAll('[data-control="ageGroup"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.stateManager.setPending('ageGroup', e.target.dataset.value);
        this.updateControlStates();
      });
    });

    // Attire buttons
    document.querySelectorAll('[data-control="attire"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.stateManager.setPending('attire', e.target.dataset.value);
        this.updateControlStates();
      });
    });

    // Skin Tone buttons
    document.querySelectorAll('[data-control="skinTone"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.stateManager.setPending('skinTone', e.target.dataset.value);
        this.updateControlStates();
      });
    });

    // Update Avatar button
    const updateBtn = document.getElementById('avatar-update-btn');
    if (updateBtn) {
      updateBtn.addEventListener('click', () => this.handleUpdate());
    }

    // Reset button
    const resetBtn = document.getElementById('avatar-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.handleReset());
    }

    // Randomize button
    const randomBtn = document.getElementById('avatar-randomize-btn');
    if (randomBtn) {
      randomBtn.addEventListener('click', () => this.handleRandomize());
    }

    // Export buttons
    const savePngBtn = document.getElementById('avatar-save-png-btn');
    if (savePngBtn) {
      savePngBtn.addEventListener('click', () => this.handleExportPNG());
    }

    const exportPdfBtn = document.getElementById('avatar-export-pdf-btn');
    if (exportPdfBtn) {
      exportPdfBtn.addEventListener('click', () => this.handleExportPDF());
    }

    // Language selector
    const languageSelect = document.getElementById('avatar-language');
    if (languageSelect) {
      languageSelect.addEventListener('change', (e) => {
        if (window.avatarSpeechSystem) {
          window.avatarSpeechSystem.setLanguage(e.target.value);
        }
      });
    }

    // Google TTS API key input
    const apiKeyInput = document.getElementById('google-tts-api-key');
    if (apiKeyInput) {
      apiKeyInput.addEventListener('input', (e) => {
        if (window.avatarSpeechSystem) {
          window.avatarSpeechSystem.setGoogleTTSAPIKey(e.target.value);
        }
      });

      // Load saved API key from localStorage
      const savedApiKey = localStorage.getItem('googleTTSAPIKey');
      if (savedApiKey) {
        apiKeyInput.value = savedApiKey;
        if (window.avatarSpeechSystem) {
          window.avatarSpeechSystem.setGoogleTTSAPIKey(savedApiKey);
        }
      }
    }

    // Speech buttons
    const speakGreetBtn = document.getElementById('avatar-speak-greet-btn');
    if (speakGreetBtn) {
      speakGreetBtn.addEventListener('click', () => this.handleSpeakGreeting());
    }

    const speakDescBtn = document.getElementById('avatar-speak-desc-btn');
    if (speakDescBtn) {
      speakDescBtn.addEventListener('click', () => this.handleSpeakDescription());
    }

    // Keyboard accessibility
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.hasAttribute('data-value')) {
        e.target.click();
      }
    });
  }

  handleSpeakGreeting() {
    if (window.avatarSpeechSystem) {
      const language = document.getElementById('avatar-language')?.value || 'en-US';
      window.avatarSpeechSystem.greetInLanguage(language);
      this.showSuccess('🗣️ Avatar speaking in ' + language);
    }
  }

  handleSpeakDescription() {
    if (window.avatarSpeechSystem) {
      const state = this.stateManager.getState();
      const language = document.getElementById('avatar-language')?.value || 'en-US';
      window.avatarSpeechSystem.describeAvatar(state, language);
      this.showSuccess('🗣️ Avatar describing itself in ' + language);
    }
  }

  subscribeToStateChanges() {
    this.stateManager.subscribe((state, pending) => {
      this.render();
    });
  }

  updateControlStates() {
    const state = this.stateManager.getState();
    const pending = this.stateManager.getPendingChanges();

    // Update active states for all controls
    ['gender', 'ageGroup', 'attire', 'skinTone'].forEach(control => {
      const value = pending[control] ?? state[control];
      document.querySelectorAll(`[data-control="${control}"]`).forEach(btn => {
        if (btn.dataset.value === value) {
          btn.classList.add('ring-2', 'ring-blue-500', 'scale-105');
          btn.setAttribute('aria-pressed', 'true');
        } else {
          btn.classList.remove('ring-2', 'ring-blue-500', 'scale-105');
          btn.setAttribute('aria-pressed', 'false');
        }
      });
    });

    this.updateButtonStates();
  }

  updateButtonStates() {
    const updateBtn = document.getElementById('avatar-update-btn');
    if (updateBtn) {
      const hasPending = this.stateManager.hasPendingChanges();
      updateBtn.disabled = !hasPending;
      updateBtn.classList.toggle('opacity-50', !hasPending);
      updateBtn.classList.toggle('cursor-not-allowed', !hasPending);
    }
  }

  async handleUpdate() {
    if (this.isUpdating) return;

    try {
      this.isUpdating = true;
      const updateBtn = document.getElementById('avatar-update-btn');
      if (updateBtn) {
        updateBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Updating...';
      }

      // Validate before applying
      const validation = this.stateManager.validate();
      if (!validation.valid) {
        this.showError(validation.error);
        return;
      }

      // Apply changes
      this.stateManager.apply();

      // Trigger avatar update in Three.js
      if (window.threeJSManager) {
        const state = this.stateManager.getState();
        console.log('🎨 Controller triggering avatar update with state:', state);
        window.threeJSManager.updateAvatar(state);
      } else {
        console.error('❌ Three.js manager not available');
        this.showError('3D rendering system not ready');
        return;
      }

      this.showSuccess('Avatar updated successfully! 🎉');
    } catch (error) {
      console.error('❌ Error in handleUpdate:', error);
      this.showError(error.message || 'Failed to update avatar');
    } finally {
      this.isUpdating = false;
      const updateBtn = document.getElementById('avatar-update-btn');
      if (updateBtn) {
        updateBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Update Avatar';
      }
    }
  }

  handleReset() {
    this.stateManager.reset();
    this.showSuccess('Avatar reset to default');
    this.updateControlStates();
  }

  handleRandomize() {
    this.stateManager.randomize();
    this.showSuccess('Avatar randomized! 🎲');
    this.updateControlStates();
    
    // Update Three.js avatar
    if (window.threeJSManager) {
      const state = this.stateManager.getState();
      window.threeJSManager.updateAvatar(state);
    }
  }

  async handleExportPNG() {
    try {
      const canvas = document.getElementById('avatar-canvas');
      if (!canvas) {
        this.showError('Avatar canvas not found');
        return;
      }

      // Create a copy of the canvas at 2x resolution
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `avatar-${Date.now()}.png`;
      link.click();

      this.showSuccess('Avatar saved as PNG! 📸');
    } catch (error) {
      this.showError('Failed to export PNG');
    }
  }

  async handleExportPDF() {
    try {
      const state = this.stateManager.getState();
      
      // Check if jsPDF is available
      if (!window.jsPDF) {
        this.showError('PDF export requires jsPDF library');
        return;
      }

      const canvas = document.getElementById('avatar-canvas');
      if (!canvas) {
        this.showError('Avatar canvas not found');
        return;
      }

      const { jsPDF } = window;
      const pdf = new jsPDF('p', 'mm', 'a4');

      // Add avatar image
      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 20, 20, 170, 170);

      // Add caption with selected options
      const caption = `
Avatar Customization Details:
Gender: ${state.gender}
Age Group: ${state.ageGroup}
Attire: ${state.attire}
Skin Tone: ${state.skinTone}
Generated: ${new Date().toLocaleString()}
      `.trim();

      pdf.setFontSize(10);
      pdf.text(caption, 20, 210);

      // Save PDF
      pdf.save(`avatar-${Date.now()}.pdf`);
      this.showSuccess('Avatar exported as PDF! 📄');
    } catch (error) {
      this.showError('Failed to export PDF: ' + error.message);
    }
  }

  showSuccess(message) {
    this.showToast(message, 'success');
  }

  showError(message) {
    this.showToast(message, 'error');
  }

  showToast(message, type = 'info') {
    // Clear previous toast
    if (this.toastTimeout) clearTimeout(this.toastTimeout);

    const toast = document.createElement('div');
    toast.className = `fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300 ${
      type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
    }`;

    toast.innerHTML = `
      <div class="flex items-center space-x-2">
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
      </div>
    `;

    document.body.appendChild(toast);

    // Auto-remove after 3 seconds
    this.toastTimeout = setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-4');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  render() {
    this.updateControlStates();
  }
}

// Initialize when DOM is ready and dependencies are available
function initializeAvatarController() {
  if (!window.avatarStateManager) {
    console.error('❌ Avatar State Manager not found');
    return;
  }

  // Wait for threeJSManager if it's not ready
  if (!window.threeJSManager) {
    setTimeout(initializeAvatarController, 100);
    return;
  }

  window.avatarCustomizationController = new AvatarCustomizationController();
  console.log('✅ Avatar Customization Controller initialized');
}

// Start initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeAvatarController);
} else {
  setTimeout(initializeAvatarController, 100);
}
