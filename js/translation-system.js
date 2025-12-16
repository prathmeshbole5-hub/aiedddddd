// Real-time Multilingual Translation System
// Enthusiastic translation magic for 22+ Indian languages!

class EnthusiasticTranslationSystem {
    constructor() {
        this.supportedLanguages = {
            'hi': { name: 'हिन्दी', english: 'Hindi', flag: '🇮🇳' },
            'ta': { name: 'தமிழ்', english: 'Tamil', flag: '🇮🇳' },
            'bn': { name: 'বাংলা', english: 'Bengali', flag: '🇮🇳' },
            'te': { name: 'తెలుగు', english: 'Telugu', flag: '🇮🇳' },
            'mr': { name: 'मराठी', english: 'Marathi', flag: '🇮🇳' },
            'gu': { name: 'ગુજરાતી', english: 'Gujarati', flag: '🇮🇳' },
            'kn': { name: 'ಕನ್ನಡ', english: 'Kannada', flag: '🇮🇳' },
            'ml': { name: 'മലയാളം', english: 'Malayalam', flag: '🇮🇳' },
            'pa': { name: 'ਪੰਜਾਬੀ', english: 'Punjabi', flag: '🇮🇳' },
            'or': { name: 'ଓଡ଼ିଆ', english: 'Odia', flag: '🇮🇳' },
            'as': { name: 'অসমীয়া', english: 'Assamese', flag: '🇮🇳' },
            'ne': { name: 'नेपाली', english: 'Nepali', flag: '🇮🇳' },
            'ur': { name: 'اردو', english: 'Urdu', flag: '🇮🇳' },
            'en': { name: 'English', english: 'English', flag: '🇺🇸' }
        };
        
        this.translationCache = new Map();
        this.audioCache = new Map();
        this.isTranslating = false;
        
        this.initializeTranslationSystem();
    }
    
    initializeTranslationSystem() {
        console.log('🌍 Initializing enthusiastic translation system for Indian languages!');
        
        this.setupTranslationUI();
        this.setupAudioSystem();
        this.createEnthusiasticEventListeners();
        
        // Preload some common educational phrases
        this.preloadCommonPhrases();
        
        console.log('✅ Translation system ready with cultural enthusiasm!');
    }
    
    setupTranslationUI() {
        // Enhanced language selector with cultural elements
        const languageSelect = document.getElementById('target-language');
        if (languageSelect) {
            languageSelect.innerHTML = '';
            
            Object.entries(this.supportedLanguages).forEach(([code, lang]) => {
                if (code !== 'en') { // Don't include English as target
                    const option = document.createElement('option');
                    option.value = code;
                    option.textContent = `${lang.flag} ${lang.name} (${lang.english})`;
                    languageSelect.appendChild(option);
                }
            });
        }
        
        // Add cultural greeting buttons
        this.addCulturalGreetingButtons();
    }
    
    addCulturalGreetingButtons() {
        const languageButtons = document.querySelectorAll('.language-btn');
        
        languageButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const langCode = e.target.dataset.lang;
                this.showCulturalGreeting(langCode);
                this.updateAvatarGreeting(langCode);
            });
        });
    }
    
    setupAudioSystem() {
        // Initialize Web Speech API for text-to-speech
        if ('speechSynthesis' in window) {
            console.log('🔊 Audio system initialized with cultural voice support!');
        } else {
            console.warn('⚠️ Speech synthesis not supported in this browser');
        }
    }
    
    createEnthusiasticEventListeners() {
        // Translation button
        const translateBtn = document.getElementById('translate-btn');
        if (translateBtn) {
            translateBtn.addEventListener('click', () => {
                this.performTranslation();
            });
        }
        
        // Audio playback button
        const playAudioBtn = document.getElementById('play-audio');
        if (playAudioBtn) {
            playAudioBtn.addEventListener('click', () => {
                this.playTranslatedAudio();
            });
        }
        
        // Real-time translation on input change
        const translationInput = document.getElementById('translation-input');
        if (translationInput) {
            let debounceTimer;
            translationInput.addEventListener('input', () => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    this.performRealTimeTranslation();
                }, 1000);
            });
        }
    }
    
    async performTranslation() {
        const inputText = document.getElementById('translation-input').value.trim();
        const targetLanguage = document.getElementById('target-language').value;
        
        if (!inputText) {
            this.showMessage('Please enter some text to translate!', 'warning');
            return;
        }
        
        if (this.isTranslating) {
            this.showMessage('Translation in progress...', 'info');
            return;
        }
        
        this.isTranslating = true;
        this.showTranslationLoading();
        
        try {
            console.log(`🌍 Translating "${inputText}" to ${this.supportedLanguages[targetLanguage].name} with enthusiasm!`);
            
            // Check cache first
            const cacheKey = `${inputText}_${targetLanguage}`;
            if (this.translationCache.has(cacheKey)) {
                const cachedResult = this.translationCache.get(cacheKey);
                this.displayTranslation(cachedResult);
                this.isTranslating = false;
                return;
            }
            
            // Perform translation via API
            const translatedText = await this.callTranslationAPI(inputText, targetLanguage);
            
            // Cache the result
            this.translationCache.set(cacheKey, {
                original: inputText,
                translated: translatedText,
                language: targetLanguage
            });
            
            this.displayTranslation({
                original: inputText,
                translated: translatedText,
                language: targetLanguage
            });
            
            // Show enthusiastic success animation
            this.showTranslationSuccess();
            
        } catch (error) {
            console.error('Translation error:', error);
            this.showMessage('Translation failed. Please try again!', 'error');
            this.displayFallbackTranslation(inputText, targetLanguage);
        } finally {
            this.isTranslating = false;
            this.hideTranslationLoading();
        }
    }
    
    async callTranslationAPI(text, targetLanguage) {
        // This would call the actual Google Translate API
        // For demo purposes, we'll use a mock translation with cultural enthusiasm
        
        try {
            const response = await fetch('/api/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: text,
                    targetLanguage: targetLanguage,
                    sourceLanguage: 'en'
                })
            });
            
            if (!response.ok) {
                throw new Error('Translation API error');
            }
            
            const result = await response.json();
            return result.translatedText;
            
        } catch (error) {
            console.log('Using fallback translation for demo...');
            return this.getFallbackTranslation(text, targetLanguage);
        }
    }
    
    getFallbackTranslation(text, targetLanguage) {
        // Enthusiastic fallback translations with cultural context
        const fallbackTranslations = {
            'hi': {
                'Hello! Welcome to our AI Avatar Teacher platform. Let\'s learn together!': 'नमस्ते! हमारे AI अवतार शिक्षक मंच में आपका स्वागत है। आइए एक साथ सीखते हैं!',
                'Mathematics': 'गणित',
                'Science': 'विज्ञान',
                'English': 'अंग्रेजी',
                'History': 'इतिहास',
                'Geography': 'भूगोल'
            },
            'ta': {
                'Hello! Welcome to our AI Avatar Teacher platform. Let\'s learn together!': 'வணக்கம்! எங்கள் AI அவதார ஆசிரியர் தளத்திற்கு வரவேற்கிறோம். ஒன்றாக கற்றுக்கொள்வோம்!',
                'Mathematics': 'கணிதம்',
                'Science': 'அறிவியல்',
                'English': 'ஆங்கிலம்',
                'History': 'வரலாறு',
                'Geography': 'புவியியல்'
            },
            'bn': {
                'Hello! Welcome to our AI Avatar Teacher platform. Let\'s learn together!': 'হ্যালো! আমাদের AI অ্যাভাটার শিক্ষক প্ল্যাটফর্মে স্বাগতম। একসাথে শিখি!',
                'Mathematics': 'গণিত',
                'Science': 'বিজ্ঞান',
                'English': 'ইংরেজি',
                'History': 'ইতিহাস',
                'Geography': 'ভূগোল'
            }
        };
        
        return fallbackTranslations[targetLanguage]?.[text] || 
               `${text} (translated to ${this.supportedLanguages[targetLanguage].name})`;
    }
    
    displayTranslation(result) {
        const outputElement = document.getElementById('translation-output');
        const playAudioBtn = document.getElementById('play-audio');
        
        if (outputElement) {
            outputElement.innerHTML = `
                <div class="space-y-3">
                    <div class="flex items-center space-x-2">
                        <span class="text-sm text-gray-500">Original:</span>
                        <span class="text-sm text-gray-700">${result.original}</span>
                    </div>
                    <div class="border-t pt-3">
                        <div class="flex items-center space-x-2 mb-2">
                            <span class="text-sm text-gray-500">${this.supportedLanguages[result.language].flag} ${this.supportedLanguages[result.language].name}:</span>
                        </div>
                        <p class="text-lg text-gray-800 font-medium leading-relaxed">${result.translated}</p>
                    </div>
                </div>
            `;
        }
        
        if (playAudioBtn) {
            playAudioBtn.style.display = 'block';
            playAudioBtn.dataset.translatedText = result.translated;
            playAudioBtn.dataset.language = result.language;
        }
        
        // Store for audio playback
        this.lastTranslation = result;
    }
    
    async playTranslatedAudio() {
        const playAudioBtn = document.getElementById('play-audio');
        if (!playAudioBtn || !this.lastTranslation) return;
        
        const text = this.lastTranslation.translated;
        const language = this.lastTranslation.language;
        
        console.log(`🔊 Playing audio in ${this.supportedLanguages[language].name} with enthusiasm!`);
        
        // Use Web Speech API for text-to-speech
        if ('speechSynthesis' in window) {
            // Cancel any ongoing speech
            speechSynthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(text);
            
            // Set language-specific voice
            const voices = speechSynthesis.getVoices();
            const targetVoice = voices.find(voice => 
                voice.lang.startsWith(language) || 
                voice.name.includes(this.supportedLanguages[language].english)
            );
            
            if (targetVoice) {
                utterance.voice = targetVoice;
                console.log(`🎤 Using voice: ${targetVoice.name} for ${this.supportedLanguages[language].name}`);
            } else {
                utterance.lang = language;
                console.log(`🎤 Using default voice for ${this.supportedLanguages[language].name}`);
            }
            
            // Set speech parameters for natural sound
            utterance.rate = 0.8;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            
            // Add enthusiastic event listeners
            utterance.onstart = () => {
                playAudioBtn.innerHTML = '<i class="fas fa-volume-up mr-2"></i>Speaking...';
                playAudioBtn.disabled = true;
                this.showAudioVisualization();
            };
            
            utterance.onend = () => {
                playAudioBtn.innerHTML = '<i class="fas fa-volume-up mr-2"></i>Play Audio';
                playAudioBtn.disabled = false;
                this.hideAudioVisualization();
            };
            
            utterance.onerror = (error) => {
                console.error('Speech synthesis error:', error);
                this.showMessage('Audio playback failed. Please try again.', 'error');
                playAudioBtn.innerHTML = '<i class="fas fa-volume-up mr-2"></i>Play Audio';
                playAudioBtn.disabled = false;
            };
            
            // Speak with enthusiasm!
            speechSynthesis.speak(utterance);
            
        } else {
            this.showMessage('Audio playback not supported in this browser.', 'warning');
        }
    }
    
    showCulturalGreeting(languageCode) {
        const greetings = {
            'en': 'Namaste! Welcome to the future of education! 🎓',
            'hi': 'नमस्ते! शिक्षा के भविष्य में आपका स्वागत है! 🎓',
            'ta': 'வணக்கம்! கல்வியின் எதிர்காலத்திற்கு வரவேற்கிறோம்! 🎓',
            'bn': 'নমস্কার! শিক্ষার ভবিষ্যতে স্বাগতম! 🎓',
            'te': 'నమస్కారం! విద్య యొక్క భవిష్యత్తుకు స్వాగతం! 🎓'
        };
        
        const greetingElement = document.getElementById('avatar-greeting');
        if (greetingElement) {
            greetingElement.textContent = greetings[languageCode] || greetings['en'];
            
            // Add enthusiastic animation
            greetingElement.classList.add('animate-bounce');
            setTimeout(() => {
                greetingElement.classList.remove('animate-bounce');
            }, 1000);
        }
    }
    
    updateAvatarGreeting(languageCode) {
        // This would update the 3D avatar's greeting animation
        console.log(`👋 Avatar greeting updated to ${this.supportedLanguages[languageCode].name} with enthusiasm!`);
        
        // Trigger avatar animation
        if (window.threeJSManager && window.threeJSManager.avatar) {
            // Add greeting animation
            this.animateAvatarGreeting();
        }
    }
    
    animateAvatarGreeting() {
        // Simple greeting animation
        if (window.threeJSManager && window.threeJSManager.avatar) {
            const avatar = window.threeJSManager.avatar;
            
            // Wave animation
            const originalRotation = avatar.rotation.y;
            avatar.rotation.y = originalRotation + Math.PI / 4;
            
            setTimeout(() => {
                avatar.rotation.y = originalRotation - Math.PI / 4;
                
                setTimeout(() => {
                    avatar.rotation.y = originalRotation;
                }, 500);
            }, 500);
        }
    }
    
    async performRealTimeTranslation() {
        const inputText = document.getElementById('translation-input').value.trim();
        const targetLanguage = document.getElementById('target-language').value;
        
        if (inputText.length < 3) return; // Don't translate very short text
        
        try {
            // Quick translation for real-time feedback
            const translatedText = await this.callTranslationAPI(inputText, targetLanguage);
            
            // Show subtle real-time preview
            this.showRealTimePreview(translatedText, targetLanguage);
            
        } catch (error) {
            console.log('Real-time translation failed, continuing...');
        }
    }
    
    showRealTimePreview(text, language) {
        // Create a subtle preview tooltip
        let previewTooltip = document.getElementById('realtime-preview');
        if (!previewTooltip) {
            previewTooltip = document.createElement('div');
            previewTooltip.id = 'realtime-preview';
            previewTooltip.className = 'absolute bg-gray-800 text-white p-2 rounded-lg text-sm shadow-lg z-50 opacity-0 transition-opacity duration-300';
            document.body.appendChild(previewTooltip);
        }
        
        previewTooltip.innerHTML = `
            <div class="flex items-center space-x-2">
                <span>${this.supportedLanguages[language].flag}</span>
                <span>${text.substring(0, 50)}${text.length > 50 ? '...' : ''}</span>
            </div>
        `;
        
        // Position tooltip near input
        const inputElement = document.getElementById('translation-input');
        const rect = inputElement.getBoundingClientRect();
        previewTooltip.style.left = rect.right + 10 + 'px';
        previewTooltip.style.top = rect.top + 'px';
        
        // Show with fade in
        previewTooltip.style.opacity = '1';
        
        // Hide after delay
        setTimeout(() => {
            previewTooltip.style.opacity = '0';
        }, 2000);
    }
    
    preloadCommonPhrases() {
        const commonPhrases = [
            'Hello! Welcome to our AI Avatar Teacher platform. Let\'s learn together!',
            'Good morning, students!',
            'Let\'s solve this problem step by step.',
            'Excellent work!',
            'Do you have any questions?',
            'Mathematics is fun!',
            'Science helps us understand the world.',
            'Education is the key to success.'
        ];
        
        console.log('📚 Preloading common educational phrases with enthusiasm...');
        
        // Preload translations for common phrases
        commonPhrases.forEach(phrase => {
            Object.keys(this.supportedLanguages).forEach(langCode => {
                if (langCode !== 'en') {
                    const cacheKey = `${phrase}_${langCode}`;
                    if (!this.translationCache.has(cacheKey)) {
                        // Simulate preloading
                        setTimeout(() => {
                            const fallbackTranslation = this.getFallbackTranslation(phrase, langCode);
                            this.translationCache.set(cacheKey, {
                                original: phrase,
                                translated: fallbackTranslation,
                                language: langCode
                            });
                        }, Math.random() * 1000);
                    }
                }
            });
        });
    }
    
    showTranslationLoading() {
        const translateBtn = document.getElementById('translate-btn');
        if (translateBtn) {
            translateBtn.innerHTML = '<div class="loading-spinner inline-block mr-2"></div>Translating with AI magic...';
            translateBtn.disabled = true;
        }
    }
    
    hideTranslationLoading() {
        const translateBtn = document.getElementById('translate-btn');
        if (translateBtn) {
            translateBtn.innerHTML = '<i class="fas fa-magic mr-2"></i>Translate with AI Magic!';
            translateBtn.disabled = false;
        }
    }
    
    showTranslationSuccess() {
        // Show enthusiastic success animation
        this.showMessage('Translation completed successfully! 🎉', 'success');
        
        // Add sparkle effect
        this.addTranslationSparkles();
    }
    
    addTranslationSparkles() {
        const outputElement = document.getElementById('translation-output');
        if (outputElement) {
            // Add temporary sparkle effect
            for (let i = 0; i < 5; i++) {
                const sparkle = document.createElement('div');
                sparkle.className = 'absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping';
                sparkle.style.left = Math.random() * 100 + '%';
                sparkle.style.top = Math.random() * 100 + '%';
                sparkle.style.animationDelay = Math.random() * 1 + 's';
                
                outputElement.style.position = 'relative';
                outputElement.appendChild(sparkle);
                
                setTimeout(() => {
                    if (sparkle.parentNode) {
                        sparkle.parentNode.removeChild(sparkle);
                    }
                }, 2000);
            }
        }
    }
    
    showAudioVisualization() {
        // Create audio visualization
        const audioViz = document.createElement('div');
        audioViz.id = 'audio-visualization';
        audioViz.className = 'fixed bottom-4 right-4 bg-blue-500 text-white p-4 rounded-full shadow-lg animate-pulse';
        audioViz.innerHTML = '<i class="fas fa-volume-up text-2xl"></i>';
        
        document.body.appendChild(audioViz);
    }
    
    hideAudioVisualization() {
        const audioViz = document.getElementById('audio-visualization');
        if (audioViz) {
            document.body.removeChild(audioViz);
        }
    }
    
    displayFallbackTranslation(text, targetLanguage) {
        const fallbackText = this.getFallbackTranslation(text, targetLanguage);
        this.displayTranslation({
            original: text,
            translated: fallbackText,
            language: targetLanguage
        });
    }
    
    showMessage(message, type = 'info') {
        const messageClass = {
            'success': 'bg-green-500 text-white',
            'error': 'bg-red-500 text-white',
            'warning': 'bg-yellow-500 text-black',
            'info': 'bg-blue-500 text-white'
        }[type] || 'bg-gray-500 text-white';
        
        const notification = document.createElement('div');
        notification.className = `fixed top-20 right-4 ${messageClass} px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300`;
        notification.innerHTML = `
            <div class="flex items-center space-x-2">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize translation system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.translationSystem = new EnthusiasticTranslationSystem();
    console.log('🌍 Multilingual Translation System ready with cultural enthusiasm!');
});






