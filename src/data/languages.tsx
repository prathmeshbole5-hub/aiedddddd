
export const INDIAN_LANGUAGES = [
    { code: 'as', name: 'Assamese (অসমীয়া)', voiceCode: 'hi-IN' }, // Fallback voice
    { code: 'bn', name: 'Bengali (বাংলা)', voiceCode: 'bn-IN' },
    { code: 'brx', name: 'Bodo (बड़ो)', voiceCode: 'hi-IN' },
    { code: 'doi', name: 'Dogri (डोगरी)', voiceCode: 'hi-IN' },
    { code: 'gu', name: 'Gujarati (ગુજરાતી)', voiceCode: 'gu-IN' },
    { code: 'hi', name: 'Hindi (हिन्दी)', voiceCode: 'hi-IN' },
    { code: 'kn', name: 'Kannada (ಕನ್ನಡ)', voiceCode: 'kn-IN' },
    { code: 'ks', name: 'Kashmiri (कश्मीरी)', voiceCode: 'hi-IN' },
    { code: 'kok', name: 'Konkani (कोंकणी)', voiceCode: 'hi-IN' },
    { code: 'mai', name: 'Maithili (मैथिली)', voiceCode: 'hi-IN' },
    { code: 'ml', name: 'Malayalam (മലയാളം)', voiceCode: 'ml-IN' },
    { code: 'mni', name: 'Manipuri (মৈতৈলোন্)', voiceCode: 'hi-IN' },
    { code: 'mr', name: 'Marathi (मराठी)', voiceCode: 'mr-IN' },
    { code: 'ne', name: 'Nepali (नेपाली)', voiceCode: 'ne-NP' },
    { code: 'or', name: 'Odia (ଓଡ଼ିଆ)', voiceCode: 'hi-IN' },
    { code: 'pa', name: 'Punjabi (ਪੰਜਾਬੀ)', voiceCode: 'pa-IN' },
    { code: 'sa', name: 'Sanskrit (संस्कृतम्)', voiceCode: 'hi-IN' },
    { code: 'sat', name: 'Santali (संताली)', voiceCode: 'hi-IN' },
    { code: 'sd', name: 'Sindhi (सिन्धी)', voiceCode: 'hi-IN' },
    { code: 'ta', name: 'Tamil (தமிழ்)', voiceCode: 'ta-IN' },
    { code: 'te', name: 'Telugu (తెలుగు)', voiceCode: 'te-IN' },
    { code: 'ur', name: 'Urdu (اردو)', voiceCode: 'ur-IN' },
    { code: 'en', name: 'English', voiceCode: 'en-IN' } // Added English as base
];

export const getGreeting = (code) => {
    const greetings = {
        'hi': 'नमस्ते! शिक्षा के भविष्य में आपका स्वागत है! 🎓',
        'bn': 'নমস্কার! শিক্ষার ভবিষ্যতে স্বাগতম! 🎓',
        'mr': 'नमस्कार! शिक्षणाच्या भविष्यात आपले स्वागत आहे! 🎓',
        'gu': 'નમસ્તે! શિક્ષણના ભવિષ્યમાં આપનું સ્વાગત છે! 🎓',
        'ta': 'வணக்கம்! கல்வியின் எதிர்காலத்திற்கு வரவேற்கிறோம்! 🎓',
        'te': 'నమస్కారం! విద్య యొక్క భవిష్యత్తుకు స్వాగతం! 🎓',
        'kn': 'ನಮಸ್ಕಾರ! ಶಿಕ್ಷಣದ ಭವಿಷ್ಯಕ್ಕೆ ಸ್ವಾಗತ! 🎓',
        'ml': 'നമസ്കാരം! വിദ്യാഭ്യാസത്തിന്റെ ഭാവിയിലേക്ക് സ്വാഗതം! 🎓',
        'pa': 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਸਿੱਖਿਆ ਦੇ ਭਵਿੱਖ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ! 🎓',
        'ur': 'آداب! تعلیم کے مستقبل میں خوش آمدید! 🎓',
        'en': 'Welcome to the future of education! 🎓'
    };
    return greetings[code] || 'Namaste! Welcome! 🎓';
};
