// avatar-speech-system.js
// Multilingual avatar speech system with Google TTS + Web Speech fallback
// and lip-sync hooks for the Three.js avatar.

class AvatarSpeechSystem {
  constructor() {
    this.currentLanguage = "en-US";
    this.googleTTSAPIKey = null;
    this.useGoogleTTS = false;

    // Minimal but extendable language map
    this.supportedLanguages = {
      "en-US": { name: "English (US)", code: "en-US", googleVoice: "en-US-Neural2-D" },
      "en-GB": { name: "English (UK)", code: "en-GB", googleVoice: "en-GB-Neural2-D" },
      "hi-IN": { name: "Hindi", code: "hi-IN", googleVoice: "hi-IN-Neural2-D" },
      "ta-IN": { name: "Tamil", code: "ta-IN", googleVoice: "ta-IN-Neural2-C" },
      "te-IN": { name: "Telugu", code: "te-IN", googleVoice: "te-IN-Neural2-D" },
      "bn-IN": { name: "Bengali", code: "bn-IN", googleVoice: "bn-IN-Neural2-C" },
      "gu-IN": { name: "Gujarati", code: "gu-IN", googleVoice: "gu-IN-Neural2-D" },
      "kn-IN": { name: "Kannada", code: "kn-IN", googleVoice: "kn-IN-Neural2-D" },
      "ml-IN": { name: "Malayalam", code: "ml-IN", googleVoice: "ml-IN-Neural2-D" },
      "mr-IN": { name: "Marathi", code: "mr-IN", googleVoice: "mr-IN-Neural2-C" },
      "pa-IN": { name: "Punjabi", code: "pa-IN", googleVoice: "pa-IN-Neural2-D" },
      "ur-IN": { name: "Urdu", code: "ur-IN", googleVoice: "ur-IN-Neural2-D" }
    };

    this.synth = window.speechSynthesis || null;
    this.isSpeaking = false;

    this.recognition = null;
    this.initSpeechRecognition();
  }

  // Optional speech recognition (browser dependent)
  initSpeechRecognition() {
    var SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition || null;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
    }
  }

  // Enable or disable Google TTS
  setGoogleTTSAPIKey(apiKey) {
    if (typeof apiKey === "string" && apiKey.trim().length > 0) {
      this.googleTTSAPIKey = apiKey.trim();
      this.useGoogleTTS = true;
    } else {
      this.googleTTSAPIKey = null;
      this.useGoogleTTS = false;
    }
  }

  // Public method to speak some text
  async speak(text, language, rate, pitch) {
    if (!text || typeof text !== "string") return;

    var lang = language || this.currentLanguage || "en-US";
    var speakingRate = typeof rate === "number" ? rate : 1.0;
    var speakingPitch = typeof pitch === "number" ? pitch : 1.0;

    if (this.useGoogleTTS && this.googleTTSAPIKey) {
      try {
        await this.speakWithGoogleTTS(text, lang, speakingRate, speakingPitch);
        return;
      } catch (e) {
        console.warn("Google TTS failed, falling back to Web Speech:", e);
      }
    }

    this.speakWithWebSpeech(text, lang, speakingRate, speakingPitch);
  }

  // Google Cloud Text-to-Speech
  async speakWithGoogleTTS(text, language, rate, pitch) {
    if (!this.googleTTSAPIKey) {
      throw new Error("Google TTS API key is not set");
    }

    var langConfig = this.supportedLanguages[language];
    if (!langConfig) {
      throw new Error("Language not supported for Google TTS: " + language);
    }

    var requestBody = {
      input: { text: text },
      voice: {
        languageCode: language.split("-")[0],
        name: langConfig.googleVoice
      },
      audioConfig: {
        audioEncoding: "MP3",
        speakingRate: rate,
        pitch: pitch
      }
    };

    var response = await fetch(
      "https://texttospeech.googleapis.com/v1/text:synthesize?key=" +
        this.googleTTSAPIKey,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      }
    );

    if (!response.ok) {
      var errorData = null;
      try {
        errorData = await response.json();
      } catch (e) {
        // ignore JSON parse error
      }
      var message =
        errorData && errorData.error && errorData.error.message
          ? errorData.error.message
          : "Google TTS request failed with status " + response.status;
      throw new Error(message);
    }

    var data = await response.json();
    var audioContent = data.audioContent; // base64 string

    // Convert base64 to binary and play
    var byteArray = Uint8Array.from(atob(audioContent), function (c) {
      return c.charCodeAt(0);
    });
    var audioBlob = new Blob([byteArray], { type: "audio/mp3" });
    var audioUrl = URL.createObjectURL(audioBlob);
    var audio = new Audio(audioUrl);

    var self = this;

    audio.onloadedmetadata = function () {
      var durationMs = (audio.duration || 2.5) * 1000;
      self.triggerLipSync(text, language, durationMs);
    };

    audio.onended = function () {
      self.isSpeaking = false;
      URL.revokeObjectURL(audioUrl);
    };

    this.isSpeaking = true;
    await audio.play();
  }

  // Browser Web Speech API (fallback)
  speakWithWebSpeech(text, language, rate, pitch) {
    if (!this.synth) {
      console.error("SpeechSynthesis not supported in this browser");
      return;
    }

    this.synth.cancel();

    var utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = 1.0;

    var self = this;

    utterance.onstart = function () {
      self.isSpeaking = true;

      // Rough duration estimate based on word count
      var words = text.split(/\s+/).filter(function (w) {
        return w.length > 0;
      }).length;
      var durationMs = Math.max(1200, words * 180);

      self.triggerLipSync(text, language, durationMs);
    };

    utterance.onend = function () {
      self.isSpeaking = false;
    };

    utterance.onerror = function (event) {
      console.error("Web Speech error:", event.error);
      self.isSpeaking = false;
    };

    this.synth.speak(utterance);
  }

  // Call into Three.js + lip-sync system
  triggerLipSync(text, language, durationMs) {
    if (
      window &&
      window.threeJSManager &&
      typeof window.threeJSManager.updateMouthFromText === "function" &&
      window.lipSyncSystem
    ) {
      try {
        window.threeJSManager.updateMouthFromText(
          text,
          language,
          durationMs
        );
      } catch (e) {
        console.error("Error triggering lip-sync:", e);
      }
    }
  }

  // Optional helper: describe the current avatar
  describeAvatar(avatarParams, language) {
    if (!avatarParams) return;
    var lang = language || this.currentLanguage;
    var text =
      "I am a " +
      avatarParams.ageGroup +
      " " +
      avatarParams.gender +
      " wearing " +
      avatarParams.attire +
      " with " +
      avatarParams.skinTone +
      " skin tone.";
    this.speak(text, lang);
  }

  // Change language if supported
  setLanguage(language) {
    if (this.supportedLanguages[language]) {
      this.currentLanguage = language;
      return true;
    }
    console.error("Language not supported:", language);
    return false;
  }

  getSupportedLanguages() {
    return this.supportedLanguages;
  }

  // Stop any ongoing speech
  stopSpeaking() {
    if (this.synth) {
      this.synth.cancel();
    }
    this.isSpeaking = false;
  }

  isCurrentlySpeaking() {
    return this.isSpeaking;
  }

  // Optional: start listening with Web Speech recognition
  startListening(language, callback) {
    if (!this.recognition) {
      console.error("SpeechRecognition not supported in this browser");
      return;
    }
    var lang = language || this.currentLanguage;
    this.recognition.lang = lang;

    this.recognition.onresult = function (event) {
      var transcript = "";
      for (var i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      if (typeof callback === "function") {
        callback(transcript);
      }
    };

    this.recognition.onerror = function (event) {
      console.error("Recognition error:", event.error);
    };

    this.recognition.start();
  }

  stopListening() {
    if (this.recognition) {
      this.recognition.stop();
    }
  }
}

// Global instance
window.avatarSpeechSystem = new AvatarSpeechSystem();