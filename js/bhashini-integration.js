// Bhashini ULCA Integration for 22 Indian Languages
// TTS, ASR, NMT pipelines with fallback providers

class BhashiniULCAIntegration {
  constructor() {
    this.apiKey = localStorage.getItem('bhashini_api_key') || '';
    this.baseUrl = 'https://api.bhashini.gov.in';
    this.serviceEndpoint = 'https://meity-auth.ulcacontrib.org'; // Auth endpoint
    this.pipelineCache = {};
    this.voiceCache = {};
    this.accessToken = null;
    this.tokenExpiry = 0;

    // 22 Indian Languages with ISO-639 codes
    this.languages = {
      'as': { name: 'Assamese', nativeName: 'অসমীয়া', gender: ['Male', 'Female'] },
      'bn': { name: 'Bengali', nativeName: 'বাংলা', gender: ['Male', 'Female'] },
      'brx': { name: 'Bodo', nativeName: 'बोडो', gender: ['Male', 'Female'] },
      'doi': { name: 'Dogri', nativeName: 'डोगरी', gender: ['Male', 'Female'] },
      'gu': { name: 'Gujarati', nativeName: 'ગુજરાતી', gender: ['Male', 'Female'] },
      'hi': { name: 'Hindi', nativeName: 'हिंदी', gender: ['Male', 'Female'] },
      'kn': { name: 'Kannada', nativeName: 'ಕನ್ನಡ', gender: ['Male', 'Female'] },
      'ks': { name: 'Kashmiri', nativeName: 'کٲشُر', gender: ['Male', 'Female'] },
      'gom': { name: 'Konkani', nativeName: 'कोंकणी', gender: ['Male', 'Female'] },
      'mai': { name: 'Maithili', nativeName: 'मैथिली', gender: ['Male', 'Female'] },
      'ml': { name: 'Malayalam', nativeName: 'മലയാളം', gender: ['Male', 'Female'] },
      'mr': { name: 'Marathi', nativeName: 'मराठी', gender: ['Male', 'Female'] },
      'mni': { name: 'Meitei/Manipuri', nativeName: 'ꯃꯤꯇꯩ', gender: ['Male', 'Female'] },
      'ne': { name: 'Nepali', nativeName: 'नेपाली', gender: ['Male', 'Female'] },
      'or': { name: 'Odia', nativeName: 'ଓଡ଼ିଆ', gender: ['Male', 'Female'] },
      'pa': { name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', gender: ['Male', 'Female'] },
      'sa': { name: 'Sanskrit', nativeName: 'संस्कृतम्', gender: ['Male', 'Female'] },
      'sat': { name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', gender: ['Male', 'Female'] },
      'sd': { name: 'Sindhi', nativeName: 'سنڌي', gender: ['Male', 'Female'] },
      'ta': { name: 'Tamil', nativeName: 'தமிழ்', gender: ['Male', 'Female'] },
      'te': { name: 'Telugu', nativeName: 'తెలుగు', gender: ['Male', 'Female'] },
      'ur': { name: 'Urdu', nativeName: 'اردو', gender: ['Male', 'Female'] }
    };

    // Fallback TTS Providers
    this.providers = {
      'bhashini': { name: 'Bhashini ULCA', priority: 1, enabled: !!this.apiKey },
      'google': { name: 'Google Cloud TTS', priority: 2, enabled: false, apiKey: '' },
      'elevenlabs': { name: 'ElevenLabs (Experimental)', priority: 3, enabled: false, apiKey: '' }
    };

    // Google TTS supported Indian voices
    this.googleIndianVoices = {
      'hi': ['hi-IN-Neural2-A', 'hi-IN-Neural2-B', 'hi-IN-Standard-A', 'hi-IN-Standard-B'],
      'ta': ['ta-IN-Standard-A', 'ta-IN-Standard-B'],
      'te': ['te-IN-Standard-A', 'te-IN-Standard-B'],
      'ml': ['ml-IN-Standard-A', 'ml-IN-Standard-B'],
      'kn': ['kn-IN-Standard-A', 'kn-IN-Standard-B'],
      'gu': ['gu-IN-Standard-A', 'gu-IN-Standard-B'],
      'mr': ['mr-IN-Standard-A', 'mr-IN-Standard-B'],
      'bn': ['bn-IN-Standard-A', 'bn-IN-Standard-B'],
      'pa': ['pa-IN-Standard-A', 'pa-IN-Standard-B'],
    };

    // ElevenLabs Indic voices
    this.elevenLabsIndicVoices = {
      'hi': ['हिंदी-नर', 'हिंदी-नारी'],
      'ta': ['தமிழ்-ஆண்', 'தமிழ்-பெண்'],
      'te': ['తెలుగు-పురుష', 'తెలుగు-స్త్రీ'],
      'ml': ['മലയാളം-പുരുഷന്', 'മലയാളം-സ്ത്രീ'],
      'kn': ['ಕನ್ನಡ-ಗಂಡು', 'ಕನ್ನಡ-ಹೆಣ್ಣು'],
      'gu': ['ગુજરાતી-પુરુષ', 'ગુજરાતી-મહિલા'],
      'mr': ['मराठी-पुरुष', 'मराठी-महिला'],
      'bn': ['বাঙ্গালি-পুরুষ', 'বাঙ্গালি-মহিলা'],
      'as': ['অসমীয়া-পুরুষ', 'অসমীয়া-মহিলা'],
      'ne': ['नेपाली-पुरुष', 'नेपाली-महिला'],
      'pa': ['ਪੰਜਾਬੀ-ਪੁਰਖ', 'ਪੰਜਾਬੀ-ਔਰਤ'],
      'sd': ['سندھی-مرد', 'سندھی-عورت']
    };

    this.initAuthentication();
  }

  // Initialize Bhashini authentication
  async initAuthentication() {
    if (!this.apiKey) {
      console.warn('⚠️ Bhashini API key not configured');
      return;
    }

    try {
      const response = await fetch(`${this.serviceEndpoint}/auth/v1/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: this.apiKey.split(':')[0],
          api_key: this.apiKey
        })
      });

      if (response.ok) {
        const data = await response.json();
        this.accessToken = data.authToken;
        this.tokenExpiry = Date.now() + (data.expiresIn || 3600) * 1000;
        console.log('✅ Bhashini authentication successful');
      }
    } catch (error) {
      console.error('❌ Bhashini auth error:', error);
    }
  }

  // Ensure token is fresh
  async ensureValidToken() {
    if (Date.now() > this.tokenExpiry) {
      await this.initAuthentication();
    }
  }

  // Discover available TTS pipelines from Bhashini
  async discoverTTSPipelines() {
    if (!this.apiKey) {
      console.warn('⚠️ Skipping Bhashini discovery - no API key');
      return {};
    }

    try {
      await this.ensureValidToken();

      const response = await fetch(`${this.baseUrl}/ulca/apis/v0/model?task=tts&in=any&out=any`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        this.pipelineCache = data.models || {};
        console.log('✅ TTS Pipelines discovered:', this.pipelineCache);
        return this.pipelineCache;
      }
    } catch (error) {
      console.error('❌ Pipeline discovery error:', error);
    }

    return {};
  }

  // Get available voices for a language
  async getVoicesForLanguage(language) {
    if (this.voiceCache[language]) {
      return this.voiceCache[language];
    }

    let voices = [];

    // Try Bhashini first
    if (this.apiKey && this.pipelineCache[language]) {
      voices = this.pipelineCache[language].voices || [];
    }

    // Fallback to Google TTS
    if (voices.length === 0 && this.googleIndianVoices[language]) {
      voices = this.googleIndianVoices[language].map(voice => ({
        name: voice,
        provider: 'google',
        gender: voice.includes('A') ? 'Male' : 'Female'
      }));
    }

    // Fallback to ElevenLabs
    if (voices.length === 0 && this.elevenLabsIndicVoices[language]) {
      voices = this.elevenLabsIndicVoices[language].map(voice => ({
        name: voice,
        provider: 'elevenlabs',
        experimental: true,
        gender: voice.includes('ਲੋ') || voice.includes('ന്') ? 'Male' : 'Female'
      }));
    }

    this.voiceCache[language] = voices;
    return voices;
  }

  // Text-to-Speech via Bhashini
  async bhashiniTTS(text, language, gender = 'Female') {
    if (!this.apiKey) {
      throw new Error('Bhashini API key not configured');
    }

    try {
      await this.ensureValidToken();

      const response = await fetch(`${this.baseUrl}/ulca/apis/v0/tts:synthesize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          input: { text },
          language: { sourceLanguage: language },
          config: {
            gender: gender,
            samplingRate: 16000
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Bhashini TTS success');
        return {
          provider: 'bhashini',
          audio: data.audio?.audioContent,
          format: 'wav'
        };
      }
    } catch (error) {
      console.error('❌ Bhashini TTS error:', error);
      throw error;
    }
  }

  // Text-to-Speech via Google Cloud
  async googleTTS(text, language, voice) {
    if (!this.providers.google.apiKey) {
      throw new Error('Google TTS API key not configured');
    }

    try {
      const response = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          input: { text },
          voice: {
            languageCode: language,
            name: voice
          },
          audioConfig: {
            audioEncoding: 'MP3',
            pitch: 0,
            speakingRate: 1.0
          }
        }),
        params: {
          key: this.providers.google.apiKey
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Google TTS success');
        return {
          provider: 'google',
          audio: data.audioContent,
          format: 'mp3'
        };
      }
    } catch (error) {
      console.error('❌ Google TTS error:', error);
      throw error;
    }
  }

  // Text-to-Speech via ElevenLabs
  async elevenLabsTTS(text, language, voiceId) {
    if (!this.providers.elevenlabs.apiKey) {
      throw new Error('ElevenLabs API key not configured');
    }

    try {
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          'xi-api-key': this.providers.elevenlabs.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multimodal_v2', // Latest ElevenLabs model
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75
          }
        })
      });

      if (response.ok) {
        const audio = await response.blob();
        console.log('✅ ElevenLabs TTS success');
        return {
          provider: 'elevenlabs',
          audio: audio,
          format: 'mp3'
        };
      }
    } catch (error) {
      console.error('❌ ElevenLabs TTS error:', error);
      throw error;
    }
  }

  // Smart TTS with provider fallback
  async smartTTS(text, language, voice, gender = 'Female') {
    const providers = [
      { name: 'bhashini', fn: () => this.bhashiniTTS(text, language, gender) },
      { name: 'google', fn: () => this.googleTTS(text, language, voice) },
      { name: 'elevenlabs', fn: () => this.elevenLabsTTS(text, language, voice) }
    ];

    for (const provider of providers) {
      if (!this.providers[provider.name].enabled) continue;

      try {
        const result = await provider.fn();
        console.log(`✅ TTS successful via ${provider.name}`);
        return result;
      } catch (error) {
        console.warn(`⚠️ ${provider.name} failed, trying next provider...`);
        continue;
      }
    }

    throw new Error('All TTS providers failed');
  }

  // Generate teaching script
  generateTeachingScript(topic, difficulty, language) {
    const scripts = {
      'easy': `आइए ${topic} के बारे में सीखते हैं। यह बहुत सरल है। ${topic} का मतलब है...`,
      'medium': `आज हम ${topic} पर गहन चर्चा करेंगे। इसमें कई महत्वपूर्ण बातें हैं।`,
      'advanced': `${topic} एक जटिल विषय है। इसे समझने के लिए हमें कई अवधारणाओं का अध्ययन करना होगा।`
    };

    return scripts[difficulty] || scripts['easy'];
  }

  // Get all supported languages
  getLanguages() {
    return this.languages;
  }

  // Set API keys
  setAPIKey(provider, key) {
    if (provider === 'bhashini') {
      this.apiKey = key;
      localStorage.setItem('bhashini_api_key', key);
      this.providers.bhashini.enabled = !!key;
      this.initAuthentication();
    } else if (provider === 'google') {
      this.providers.google.apiKey = key;
      this.providers.google.enabled = !!key;
      localStorage.setItem('google_tts_key', key);
    } else if (provider === 'elevenlabs') {
      this.providers.elevenlabs.apiKey = key;
      this.providers.elevenlabs.enabled = !!key;
      localStorage.setItem('elevenlabs_key', key);
    }
  }
}

// Initialize global instance
window.bhashiniULCA = new BhashiniULCAIntegration();
console.log('🌐 Bhashini ULCA Integration initialized with 22 Indian languages');
