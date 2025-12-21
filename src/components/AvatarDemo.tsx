import React, { useState, useEffect } from 'react'
import { INDIAN_LANGUAGES } from '../data/languages.js'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { getTopicsForGradeAndSubject } from '../data/ncertIndex.js'
import QuizGenerator from './QuizGenerator.js'
import EngagementTracker from './EngagementTracker.js'
import RealisticAvatar from './Avatar3D.js'
import Blackboard from './Blackboard.js'
import { useLessonStore } from '../state/lessonStore.js'
import VoiceInputButton from './ui/VoiceInputButton'

const AvatarDemo = () => {
    // Get store values to initialize defaults if available
    const storeSubject = useLessonStore((state: any) => state.subject);
    const storeGrade = useLessonStore((state: any) => state.gradeLevel);

    const [selectedLanguage, setSelectedLanguage] = useState('en')
    const [grade, setGrade] = useState(storeGrade || '6')
    const [subject, setSubject] = useState(storeSubject || 'science')
    const [topic, setTopic] = useState('')
    const [avatarGender, setAvatarGender] = useState('female')
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [loading, setLoading] = useState(false)
    const [topicContent, setTopicContent] = useState<any>(null)
    const [translatedLessonContent, setTranslatedLessonContent] = useState<any>(null)
    const [currentTranslatedStep, setCurrentTranslatedStep] = useState<number>(-1)
    
    // Debug: Log when topicContent changes
    useEffect(() => {
        console.log('[AvatarDemo] topicContent changed:', topicContent);
    }, [topicContent]);
    
    // Debug: Log when translatedLessonContent changes
    useEffect(() => {
        console.log('[AvatarDemo] 🔄 translatedLessonContent changed:', {
            hasContent: !!translatedLessonContent,
            title: translatedLessonContent?.title,
            textLength: translatedLessonContent?.text?.length,
            currentStep: currentTranslatedStep
        });
    }, [translatedLessonContent]);

    // Get available topics based on grade and subject
    const availableTopics = getTopicsForGradeAndSubject(grade, subject)

    // Clear topic when grade or subject changes
    useEffect(() => {
        setTopic('')
    }, [grade, subject])

    // Store state (not using lesson store for topic content)
    const teachingStatus = useLessonStore((state: any) => state.teachingStatus)
    const currentStepIndex = useLessonStore((state: any) => state.currentStepIndex)
    const getCurrentContent = useLessonStore((state: any) => state.getCurrentContent)
    const nextStep = useLessonStore((state: any) => state.nextStep)
    const stopTeaching = useLessonStore((state: any) => state.stopTeaching)


    // Speak content when topic content is loaded
    useEffect(() => {
        if (topicContent && topicContent.definition && teachingStatus === 'idle') {
            // Create a comprehensive speech text
            const speechText = `Let me explain ${topicContent.title}. ${topicContent.definition}. ${topicContent.funFact || ''}`;
            speakText(speechText);
        }
    }, [topicContent, teachingStatus]);

    // Handle Teaching Mode from Lesson Planner - Translate and speak in selected language
    useEffect(() => {
        console.log('[AvatarDemo] Teaching useEffect triggered:', { 
            teachingStatus, 
            currentStepIndex, 
            hasContent: !!getCurrentContent(),
            currentTranslatedStep
        });
        
        if (teachingStatus === 'teaching') {
            const content = getCurrentContent();
            if (content) {
                // Check if we need to translate new content for this step
                if (currentStepIndex !== currentTranslatedStep) {
                    console.log('[AvatarDemo] 🔄 Loading NEW step content:', {
                        step: currentStepIndex,
                        previousStep: currentTranslatedStep,
                        title: content.title,
                        textLength: content.text?.length
                    });
                    
                    // Clear old content first to force update
                    setTranslatedLessonContent(null);
                    
                    // Small delay to ensure state update, then load new content
                    setTimeout(() => {
                        translateLessonContent(content, currentStepIndex);
                    }, 50);
                } else {
                    console.log('[AvatarDemo] ⏭️  Content already translated for step', currentStepIndex);
                }
            } else {
                console.warn('[AvatarDemo] No content available for current step');
            }
        }
    }, [teachingStatus, currentStepIndex, getCurrentContent, selectedLanguage]);

    // Translate and speak lesson content
    const translateLessonContent = async (content: any, stepIndex: number) => {
        const languageName = INDIAN_LANGUAGES.find(l => l.code === selectedLanguage)?.name || 'English';
        
        console.log(`[AvatarDemo] 📝 Translating lesson content for step ${stepIndex} to ${languageName}`);
        console.log(`[AvatarDemo] Original content:`, { title: content.title, text: content.text?.substring(0, 100) });
        
        try {
            const response = await fetch('/api/translate-lesson', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: content.title,
                    text: content.text,
                    language: languageName,
                    languageCode: selectedLanguage,
                    type: content.type
                })
            });

            if (response.ok) {
                const data = await response.json();
                const translatedTitle = data.title || content.title;
                const translatedText = data.text || content.text;
                // Get transliteration for TTS (Roman script that English voice can pronounce)
                const translitTitle = data.titleTranslit || translatedTitle;
                const translitText = data.textTranslit || translatedText;
                
                console.log(`[AvatarDemo] ✅ Translation complete for step ${stepIndex}:`, { 
                    title: translatedTitle.substring(0, 50), 
                    textLength: translatedText.length 
                });
                console.log(`[AvatarDemo] Transliteration:`, { 
                    titleTranslit: translitTitle.substring(0, 50), 
                    textTranslitLength: translitText.length 
                });
                
                // Store translated content for board display (native script)
                // Also store transliteration for speech fallback
                const newTranslatedContent = {
                    ...content,
                    title: translatedTitle,
                    text: translatedText,
                    titleTranslit: translitTitle,
                    textTranslit: translitText,
                    boardContent: content.boardContent, // Keep original structure
                    stepIndex: stepIndex // Track which step this is for
                };
                
                console.log(`[AvatarDemo] 🎨 Setting translated content for step ${stepIndex} - BOARD WILL UPDATE`);
                setCurrentTranslatedStep(stepIndex);
                setTranslatedLessonContent(newTranslatedContent);
                
                // Speak using transliteration for TTS compatibility
                // Pass both native text and transliteration to speakText
                const nativeText = `${translatedTitle}. ${translatedText}`;
                const translitText2 = `${translitTitle}. ${translitText}`;
                console.log(`[AvatarDemo] 🔊 Will speak ${translitText2.length} characters`);
                speakText(nativeText, translitText2);
            } else {
                console.error('[AvatarDemo] Translation API failed, using original');
                setCurrentTranslatedStep(stepIndex);
                setTranslatedLessonContent({...content, stepIndex});
                const textToSpeak = `${content.title}. ${content.text}`;
                speakText(textToSpeak);
            }
        } catch (error) {
            console.error('[AvatarDemo] Lesson translation error:', error);
            setCurrentTranslatedStep(stepIndex);
            setTranslatedLessonContent({...content, stepIndex});
            const textToSpeak = `${content.title}. ${content.text}`;
            speakText(textToSpeak);
        }
    };

    const getSpeechLocale = (code: string) => {
        const langInfo = INDIAN_LANGUAGES.find(l => l.code === code);
        return langInfo?.voiceCode || 'en-US';
    };

    // speakText now accepts optional transliteration for fallback when native voice not available
    const speakText = (text: string, transliteration?: string | (() => void), onEnd?: () => void) => {
        // Handle backward compatibility - if transliteration is a function, it's actually onEnd
        let translitText: string | undefined;
        let endCallback: (() => void) | undefined;
        
        if (typeof transliteration === 'function') {
            endCallback = transliteration;
            translitText = undefined;
        } else {
            translitText = transliteration;
            endCallback = onEnd;
        }
        
        setIsSpeaking(true)
        if ('speechSynthesis' in window) {
            // Cancel any current speech
            window.speechSynthesis.cancel();

            // Split long text into smaller chunks to prevent "interrupted" error
            const chunkText = (fullText: string, maxLength = 200) => {
                const sentences = fullText.match(/[^।.!?]+[।.!?]+/g) || [fullText];
                const chunks: string[] = [];
                let currentChunk = '';
                
                sentences.forEach(sentence => {
                    if ((currentChunk + sentence).length > maxLength && currentChunk) {
                        chunks.push(currentChunk.trim());
                        currentChunk = sentence;
                    } else {
                        currentChunk += ' ' + sentence;
                    }
                });
                
                if (currentChunk.trim()) {
                    chunks.push(currentChunk.trim());
                }
                
                return chunks;
            };

            const speakChunks = (chunks: string[], translitChunks: string[] | null, index = 0) => {
                if (index >= chunks.length) {
                    setIsSpeaking(false);
                    if (endCallback) endCallback();
                    return;
                }

                const locale = getSpeechLocale(selectedLanguage);
                const voices = window.speechSynthesis.getVoices();
                
                if (index === 0) {
                    console.log(`[AvatarDemo] 🎙️ Voice Selection Debug:`);
                    console.log(`  - Total chunks: ${chunks.length}`);
                    console.log(`  - Total voices available: ${voices.length}`);
                    console.log(`  - Looking for locale: ${locale}`);
                    console.log(`  - Has transliteration: ${!!translitChunks}`);
                }
                
                // Find voice (same logic as before)
                let preferredVoice = voices.find(v => v.lang === locale);
                if (!preferredVoice) {
                    const langBase = locale.split('-')[0];
                    preferredVoice = voices.find(v => v.lang.startsWith(langBase));
                }
                if (!preferredVoice) {
                    const langName = INDIAN_LANGUAGES.find(l => l.code === selectedLanguage)?.name.split('(')[0].trim();
                    if (langName) {
                        preferredVoice = voices.find(v => v.name.toLowerCase().includes(langName.toLowerCase()));
                    }
                }

                let textToSpeak = chunks[index];
                let langToUse = locale;
                
                if (preferredVoice) {
                    if (index === 0) {
                        console.log(`  🎤 SELECTED VOICE: ${preferredVoice.name} (${preferredVoice.lang})`);
                    }
                    langToUse = preferredVoice.lang;
                } else {
                    if (index === 0) {
                        console.warn(`  ❌ NO NATIVE VOICE FOUND for ${locale}`);
                        console.log(`  ⚠️  Using English fallback with TRANSLITERATION`);
                    }
                    
                    const fallbackVoice = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en')) 
                                       || voices.find(v => v.lang.startsWith('en'));
                    
                    if (fallbackVoice) {
                        preferredVoice = fallbackVoice;
                        langToUse = fallbackVoice.lang;
                        
                        // USE TRANSLITERATION (Roman script) for English voice!
                        if (translitChunks && translitChunks[index]) {
                            textToSpeak = translitChunks[index];
                            console.log(`  📝 Using TRANSLITERATION for TTS: "${textToSpeak.substring(0, 80)}..."`);
                        } else {
                            // Fallback to original text if no transliteration available
                            textToSpeak = textToSpeak.replace(/\s+/g, ' ').trim();
                            console.log(`  📝 No transliteration, using original: "${textToSpeak.substring(0, 80)}..."`);
                        }
                    } else {
                        langToUse = 'en-US';
                    }
                }

                console.log(`  📢 Speaking chunk ${index + 1}/${chunks.length}: "${textToSpeak.substring(0, 50)}..."`);

                const utterance = new SpeechSynthesisUtterance(textToSpeak);
                utterance.lang = langToUse;
                if (preferredVoice) {
                    utterance.voice = preferredVoice;
                }
                
                // Optimize speech parameters for natural accent
                if (translitChunks && translitChunks[index]) {
                    // Using transliteration - slower and clearer for better pronunciation
                    utterance.rate = 0.85;  // Slower for phonetic clarity
                    utterance.pitch = 1.1;  // Slightly higher pitch for Indian accent
                } else {
                    // Using native voice - normal speed
                    utterance.rate = 0.9;
                    utterance.pitch = 1.0;
                }
                utterance.volume = 1.0;

                utterance.onend = () => {
                    console.log(`  ✓ Chunk ${index + 1} completed`);
                    // Add small delay between chunks
                    setTimeout(() => speakChunks(chunks, translitChunks, index + 1), 100);
                };
                
                utterance.onerror = (e) => {
                    console.error(`[AvatarDemo] Speech error on chunk ${index + 1}:`, e.error);
                    // Try next chunk even if current one fails
                    setTimeout(() => speakChunks(chunks, translitChunks, index + 1), 100);
                };
                
                window.speechSynthesis.speak(utterance);
            };

            // Wait for voices to load, then split and speak
            const startSpeaking = () => {
                const chunks = chunkText(text);
                const translitChunks = translitText ? chunkText(translitText) : null;
                console.log(`[AvatarDemo] Text split into ${chunks.length} chunks`);
                if (translitChunks) {
                    console.log(`[AvatarDemo] Transliteration split into ${translitChunks.length} chunks`);
                }
                speakChunks(chunks, translitChunks);
            };

            const voices = window.speechSynthesis.getVoices();
            if (voices.length > 0) {
                startSpeaking();
            } else {
                window.speechSynthesis.onvoiceschanged = () => {
                    startSpeaking();
                };
            }
        } else {
            // Fallback if no TTS
            console.warn('Text-to-speech not supported');
            setIsSpeaking(false)
            if (onEnd) onEnd();
        }
    }

    const handleTeachTopic = async () => {
        console.log('[AvatarDemo] handleTeachTopic called. Topic:', topic);
        if (!topic.trim()) {
            console.warn('[AvatarDemo] Topic is empty, aborting.');
            speakText('Please enter a topic for me to teach.')
            return
        }

        stopTeaching(); // Reset global teaching state to avoid conflicts
        setLoading(true)
        setTopicContent(null)

        try {
            // Get full language name for translation
            const selectedLangObj = INDIAN_LANGUAGES.find(l => l.code === selectedLanguage);
            const languageName = selectedLangObj?.name || 'English';
            
            console.log('[AvatarDemo] Requesting topic in language:', languageName);
            
            const response = await fetch('/api/generate-topic-content', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    topic: topic,
                    gradeLevel: grade,
                    language: languageName,
                    languageCode: selectedLanguage
                })
            })

            if (!response.ok) {
                if (response.status === 404) {
                    // Fallback to local content if backend endpoint is missing (server not restarted)
                    console.warn('Backend endpoint not found, using local fallback');
                    const fallbackData = getLocalTopicContent(topic, selectedLanguage);
                    setTopicContent(fallbackData);
                    return;
                }
                throw new Error('Failed to generate content')
            }


            const data = await response.json();
            console.log('[AvatarDemo] API Response:', data);
            if (data.content) {
                console.log('[AvatarDemo] Setting topic content:', data.content);
                setTopicContent(data.content);
                // Construct COMPLETE speech with ALL content from board
                const keyPointsText = data.content.keyPoints?.join('. ') || '';
                const speechText = `${data.content.title}. ${data.content.definition}. ${keyPointsText}. ${data.content.funFact || ''}`;
                console.log('[AvatarDemo] Speaking FULL content in', selectedLanguage, '- Length:', speechText.length, 'chars');
                speakText(speechText);
            } else {
                console.error('[AvatarDemo] No content in response, using fallback');
                const fallbackData = getLocalTopicContent(topic, selectedLanguage);
                setTopicContent(fallbackData);
                const keyPointsText = fallbackData.keyPoints?.join('. ') || '';
                const speechText = `${fallbackData.title}. ${fallbackData.definition}. ${keyPointsText}. ${fallbackData.funFact || ''}`;
                speakText(speechText);
            }

        } catch (error) {
            console.error('Topic content generation error:', error)
            // Even on network error, try fallback
            const fallbackData = getLocalTopicContent(topic, selectedLanguage);
            setTopicContent(fallbackData);

            // Speak the COMPLETE fallback content
            const keyPointsText = fallbackData.keyPoints?.join('. ') || '';
            const speechText = `${fallbackData.title}. ${fallbackData.definition}. ${keyPointsText}. ${fallbackData.funFact || ''}`;
            speakText(speechText);
        } finally {
            setLoading(false)
        }
    }

    // Local fallback generator ensures content displays even if server is stale
    const getLocalTopicContent = (topicName, langCode) => {
        const lowerTopic = topicName.toLowerCase();

        // Simple dictionary for basic UI terms to show we tried
        const messages = {
            'hi': {
                def: 'यह एक महत्वपूर्ण अवधारणा है। (ऑफ़लाइन मोड)',
                kp: ['समझना ज़रूरी है', 'असली दुनिया में प्रयोग', 'अभ्यास से निपुणता आती है'],
                fun: 'क्या आप जानते हैं? सीखना मज़ेदार है!'
            },
            'bn': {
                def: 'এটি একটি গুরুত্বপূর্ণ ধারণা। (অফলাইন মোড)',
                kp: ['বোঝা জরুরি', 'বাস্তব জীবনে প্রয়োগ', 'অনুশীলন করলে দক্ষতা বাড়ে'],
                fun: 'আপনি কি জানেন? শেখা খুব মজার!'
            },
            'as': { // Assamese
                def: 'এইটো এটা গুৰুত্বপূৰ্ণ ধাৰণা। (অফলাইন মোড)',
                kp: ['বুজি পোৱাটো প্ৰয়োজনীয়', 'বাস্তৱ জগতৰ প্ৰয়োগ', 'অনুশীলনে পাৰদৰ্শিতা আনে'],
                fun: 'আপুনি জানেনে? শিকাটো আনন্দদায়ক!'
            },
            'mr': {
                def: 'ही एक महत्त्वाची संकल्पना आहे. (ऑफलाइन मोड)',
                kp: ['समजणे आवश्यक आहे', 'प्रत्यक्ष जगात उपयोग', 'सरावाने नैपुण्य येते'],
                fun: 'तुम्हाला माहित आहे का? शिकणे आनंददायी आहे!'
            },
            'ta': {
                def: 'இது ஒரு முக்கியமான கருத்து. (ஆஃப்லைன் பயன்முறை)',
                kp: ['புரிந்துகொள்வது அவசியம்', 'உண்மையான உலக பயன்பாடுகள்', 'பயிற்சி சிறக்க உதவும்'],
                fun: 'உங்களுக்குத் தெரியுமா? கற்றல் மகிழ்ச்சியானது!'
            },
            'te': {
                def: 'ఇది ఒక ముఖ్యమైన భావన. (ఆఫ్‌లైన్ మోడ్)',
                kp: ['అర్థం చేసుకోవడం ముఖ్యం', 'వాస్తవ ప్రపంచ అనువర్తనాలు', 'సాధనతో నైపుణ్యం వస్తుంది'],
                fun: 'మీకు తెలుసా? నేర్చుకోవడం సరదాగా ఉంటుంది!'
            },
            'default': {
                def: `${topicName} is an important concept. (Offline/Fallback Mode)`,
                kp: [`Understanding ${topicName} is fundamental`, `Practice helps master ${topicName}`],
                fun: 'Learning is fun!'
            }
        };

        const localized = messages[langCode] || messages['default'];

        if (lowerTopic.includes('photosynthesis')) {
            return {
                title: langCode === 'en' ? "Photosynthesis" : `${topicName} (${langCode})`,
                definition: localized.def, // Use generic localized if we can't fully translate specific topics without an API
                keyPoints: localized.kp,
                formula: "6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ + 6O₂",
                funFact: localized.fun
            };
        }

        return {
            title: topicName,
            definition: localized.def,
            keyPoints: localized.kp,
            formula: "Concept = Theory + Practice",
            funFact: localized.fun
        };
    }

    // Determine content for Blackboard
    const getBoardData = () => {
        // Check teaching status first - use translated content if available
        if (teachingStatus === 'teaching') {
            const content = translatedLessonContent || getCurrentContent();
            console.log('[AvatarDemo] 🎨 getBoardData called in teaching mode:', {
                hasTranslated: !!translatedLessonContent,
                contentTitle: content?.title,
                contentTextLength: content?.text?.length,
                currentStepIndex
            });
            
            if (content) {
                const boardLines = [];
                
                // Add decorative top border
                boardLines.push("┌─────────────────────────┐");
                boardLines.push(""); // Spacing
                
                // Add main text with proper word wrapping
                if (content.text) {
                    const words = content.text.split(' ');
                    let currentLine = '';
                    const maxCharsPerLine = 50; // Reduced for better fit
                    
                    words.forEach(word => {
                        if ((currentLine + word).length > maxCharsPerLine) {
                            if (currentLine) boardLines.push('  ' + currentLine.trim()); // Indent content
                            currentLine = word + ' ';
                        } else {
                            currentLine += word + ' ';
                        }
                    });
                    if (currentLine.trim()) boardLines.push('  ' + currentLine.trim());
                    boardLines.push(""); // Spacing
                }
                
                // Add board content items (objectives/points) if available
                if (content.boardContent && Array.isArray(content.boardContent)) {
                    const itemsToShow = content.boardContent.slice(1); // Skip title as it's already shown
                    if (itemsToShow.length > 0) {
                        boardLines.push("─────────────────────────");
                        boardLines.push("📚 कुंजी बिंदु | Key Points");
                        boardLines.push(""); // Spacing
                        
                        itemsToShow.forEach((item, idx) => {
                            const words = item.split(' ');
                            let currentLine = `  • `; // Bullet point
                            const maxCharsPerLine = 48;
                            
                            words.forEach(word => {
                                if ((currentLine + word).length > maxCharsPerLine) {
                                    boardLines.push(currentLine.trim());
                                    currentLine = '    ' + word + ' '; // 4-space indent for continuation
                                } else {
                                    currentLine += word + ' ';
                                }
                            });
                            if (currentLine.trim()) boardLines.push(currentLine.trim());
                        });
                    }
                }
                
                // Add decorative bottom border
                boardLines.push("");
                boardLines.push("└─────────────────────────┘");
                
                console.log('[AvatarDemo] 📋 Board data generated for lesson:', { 
                    title: content.title, 
                    linesCount: boardLines.length,
                    isTranslated: !!translatedLessonContent,
                    firstLine: boardLines[2]?.substring(0, 50)
                });
                
                return {
                    title: content.title || "Lesson",
                    content: boardLines
                };
            }
        }

        if (topicContent) {
            const boardLines = [];

            // Add definition with word wrapping - clean and organized
            if (topicContent.definition) {
                // Add a subtle separator before definition
                boardLines.push("─────────────────────────");
                
                const defWords = topicContent.definition.split(' ');
                let currentLine = '';
                const maxCharsPerLine = 55; // Optimized for readability
                
                defWords.forEach(word => {
                    if ((currentLine + word).length > maxCharsPerLine) {
                        if (currentLine) boardLines.push(currentLine.trim());
                        currentLine = word + ' ';
                    } else {
                        currentLine += word + ' ';
                    }
                });
                if (currentLine.trim()) boardLines.push(currentLine.trim());
                boardLines.push(""); // Empty line for spacing
            }

            // Add key points section with clear header
            if (topicContent.keyPoints && topicContent.keyPoints.length > 0) {
                boardLines.push("📚 मुख्य बिंदु / Key Points:");
                boardLines.push(""); // Spacing after header
                
                topicContent.keyPoints.forEach((point, idx) => {
                    // Word wrap long points with proper indentation
                    const pointWords = point.split(' ');
                    let currentLine = `  ${idx + 1}. `;
                    const maxCharsPerLine = 50;
                    
                    pointWords.forEach(word => {
                        if ((currentLine + word).length > maxCharsPerLine) {
                            boardLines.push(currentLine.trim());
                            currentLine = '     ' + word + ' '; // 5 spaces indent for continuation
                        } else {
                            currentLine += word + ' ';
                        }
                    });
                    if (currentLine.trim()) boardLines.push(currentLine.trim());
                });
                boardLines.push(""); // Empty line after points
            }

            // Add fun fact with decorative box
            if (topicContent.funFact) {
                boardLines.push("┌─────────────────────────┐");
                
                const funWords = topicContent.funFact.split(' ');
                let currentLine = '│ 💡 ';
                const maxCharsPerLine = 48; // Account for box borders
                
                funWords.forEach(word => {
                    if ((currentLine + word).length > maxCharsPerLine) {
                        // Pad line to box width and close
                        const padding = ' '.repeat(Math.max(0, 50 - currentLine.length));
                        boardLines.push(currentLine.trim() + padding + '│');
                        currentLine = '│    ' + word + ' '; // 4 spaces indent inside box
                    } else {
                        currentLine += word + ' ';
                    }
                });
                if (currentLine.trim().length > 1) {
                    const padding = ' '.repeat(Math.max(0, 50 - currentLine.length));
                    boardLines.push(currentLine.trim() + padding + '│');
                }
                boardLines.push("└─────────────────────────┘");
            }

            console.log('[AvatarDemo] Board lines generated:', boardLines.length, 'lines');
            console.log('[AvatarDemo] Preview:', boardLines.slice(0, 5));

            return {
                title: topicContent.title || 'Topic',
                content: boardLines
            };
        }
        if (loading) {
            return {
                title: "Teacher is thinking...",
                content: ["Please wait while I prepare", `your lesson on ${topic}...`, "", "This usually takes about", "10-15 seconds."]
            };
        }

        return {
            title: "AI Teacher",
            content: [
                "Enter a topic and click",
                "'Start Teaching' to begin!",
                "",
                "Example topics:",
                "• Photosynthesis",
                "• Solar System",
                "• Fractions"
            ]
        };
    };

    const grades = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

    const boardData = React.useMemo(() => {
        console.log('[AvatarDemo] ===== BOARD DATA useMemo RECALCULATION =====');
        console.log('[AvatarDemo] Dependencies:', {
            topicContent: !!topicContent,
            teachingStatus,
            loading,
            topic,
            currentStepIndex,
            currentTranslatedStep,
            hasTranslatedContent: !!translatedLessonContent,
            translatedTitle: translatedLessonContent?.title,
            translatedStepIndex: translatedLessonContent?.stepIndex
        });
        
        const data = getBoardData();
        console.log('[AvatarDemo] Generated board data:', {
            title: data.title,
            contentLines: data.content?.length,
            firstContentLine: data.content?.[2]?.substring(0, 50)
        });
        console.log('[AvatarDemo] ================================================');
        
        // Ensure content is never empty
        if (!data.content || data.content.length === 0) {
            console.error('[AvatarDemo] ⚠️  WARNING: Board content is empty! Using fallback.');
            return {
                title: data.title || "AI Teacher",
                content: ["Select a topic and language", "to start teaching!"]
            };
        }
        
        return data;
    }, [topicContent, teachingStatus, loading, topic, currentStepIndex, currentTranslatedStep, translatedLessonContent]);

    // Clear translated content when stopping teaching
    useEffect(() => {
        if (teachingStatus === 'idle') {
            console.log('[AvatarDemo] 🛑 Teaching stopped - clearing translated content');
            setTranslatedLessonContent(null);
            setCurrentTranslatedStep(-1);
        }
    }, [teachingStatus]);

    // Helper to get appropriate font URL for the language
    const getFontUrl = (langCode) => {
        // Use system fonts or fallback to default - Google Font URLs are unreliable
        // Return undefined to use browser default fonts which handle all scripts
        console.log(`[AvatarDemo] Getting font for language: ${langCode}`);
        
        // Return undefined - this tells Three.js Text to use system fonts
        // System fonts handle all Indian languages properly
        return undefined;
    };

    return (
        <section id="demo" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Interactive AI Tutor</h2>
                    <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                        Experience the future of learning with our realistic 3D avatar.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-12 items-start">
                    {/* Controls Column */}
                    <div className="space-y-8">
                        {/* Control Panel */}
                        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
                            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                                <i className="fas fa-chalkboard-teacher mr-3 text-slate-900"></i>{" "}
                                Start Teaching
                            </h3>

                            {/* Gender Toggle - Hidden as per new design request, default is female in state */}
                            {/*  <div className="flex space-x-4 mb-8">
                                <button
                                    onClick={() => setAvatarGender('female')}
                                    className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-200 ${avatarGender === 'female'
                                        ? 'bg-slate-900 text-white shadow-md'
                                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                        }`}
                                >
                                    <i className="fas fa-venus mr-2"></i> Female
                                </button>
                                <button
                                    onClick={() => setAvatarGender('male')}
                                    className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-200 ${avatarGender === 'male'
                                        ? 'bg-slate-900 text-white shadow-md'
                                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                        }`}
                                >
                                    <i className="fas fa-mars mr-2"></i> Male
                                </button>
                            </div> */}


                            <div className="space-y-6">
                                {/* Subject Select */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
                                    <div className="relative">
                                        <select
                                            value={subject}
                                            onChange={(e) => setSubject(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                                        >
                                            <option value="physics">Physics</option>
                                            <option value="chemistry">Chemistry</option>
                                            <option value="mathematics">Mathematics</option>
                                            <option value="history">History</option>
                                            <option value="geography">Geography</option>
                                            <option value="science">Science</option>
                                            <option value="english">English</option>
                                            <option value="social-studies">Social Studies</option>
                                        </select>
                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                                            <i className="fas fa-chevron-down text-xs"></i>
                                        </div>
                                    </div>
                                </div>

                                {/* Language Select */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Language</label>
                                    <div className="relative">
                                        <select
                                            value={selectedLanguage}
                                            onChange={(e) => setSelectedLanguage(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                                        >
                                            {INDIAN_LANGUAGES.map((lang) => (
                                                <option key={lang.code} value={lang.code}>
                                                    {lang.name}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                                            <i className="fas fa-chevron-down text-xs"></i>
                                        </div>
                                    </div>
                                </div>

                                {/* Grade Level */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Grade Level</label>
                                    <div className="relative">
                                        <select
                                            value={grade}
                                            onChange={(e) => setGrade(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                                        >
                                            {grades.map((g) => (
                                                <option key={g} value={g}>
                                                    Grade {g}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                                            <i className="fas fa-chevron-down text-xs"></i>
                                        </div>
                                    </div>
                                </div>


                                {/* Topic Input */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Topic</label>
                                    <div className="relative">
                                        <input
                                            id="topic-input"
                                            type="text"
                                            value={topic}
                                            onChange={(e) => setTopic(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 pr-12 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                            placeholder={!grade || !subject ? "Select grade and subject first" : "Search or type any topic..."}
                                            list="avatar-topics"
                                        />
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                            <VoiceInputButton
                                                onTranscript={(text) => setTopic((prev) => prev ? `${prev} ${text}` : text)}
                                                language="en-US"
                                            />
                                        </div>
                                        <datalist id="avatar-topics">
                                            {availableTopics.map((chapter, index) => (
                                                <option key={index} value={chapter} />
                                            ))}
                                        </datalist>
                                    </div>
                                </div>

                                <button
                                    id="start-teaching-btn"
                                    onClick={handleTeachTopic}
                                    disabled={loading || isSpeaking || !topic.trim()}
                                    className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                >
                                    {loading ? (
                                        <><i className="fas fa-spinner fa-spin mr-2"></i><span>Preparing Lesson...</span></>
                                    ) : (
                                        <><i className="fas fa-chalkboard-teacher mr-2"></i><span>Start Teaching</span></>
                                    )}
                                </button>

                                {/* Lesson Navigation Controls - Show when in teaching mode */}
                                {teachingStatus === 'teaching' && (
                                    <div className="mt-4 space-y-3">
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-semibold text-blue-900">
                                                    📖 Lesson in Progress
                                                </span>
                                                <span className="text-xs font-medium text-blue-700 bg-blue-100 px-2 py-1 rounded">
                                                    Step {currentStepIndex + 1}
                                                </span>
                                            </div>
                                            <p className="text-xs text-blue-800">
                                                Click "Next" to continue to the next section
                                            </p>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={stopTeaching}
                                                className="bg-red-100 text-red-700 py-3 rounded-xl font-semibold hover:bg-red-200 transition-all flex items-center justify-center space-x-2 border border-red-200"
                                            >
                                                <i className="fas fa-stop"></i>
                                                <span>Stop</span>
                                            </button>
                                            
                                            <button
                                                onClick={nextStep}
                                                disabled={teachingStatus === 'completed'}
                                                className="bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-all flex items-center justify-center space-x-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <span>Next</span>
                                                <i className="fas fa-arrow-right"></i>
                                            </button>
                                        </div>
                                        
                                        {teachingStatus === 'completed' && (
                                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                                                <i className="fas fa-check-circle text-green-600 text-2xl mb-2"></i>
                                                <p className="text-sm font-semibold text-green-900">
                                                    Lesson Completed! 🎉
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Recent Topics */}
                        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Popular Topics</h3>
                            <div className="flex flex-wrap gap-2">
                                {["Quantum Physics", "Photosynthesis", "The French Revolution", "Calculus Basics"].map((tag, i) => (
                                    <span key={i} onClick={() => setTopic(tag)} className="px-4 py-2 bg-white border border-slate-200 rounded-full text-sm text-slate-600 cursor-pointer hover:border-slate-900 hover:text-slate-900 transition-colors">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* 3D Canvas Area */}
                    <div className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden h-[800px] relative">
                        <Canvas
                            camera={{ position: [0, 0, 7.5], fov: 45 }}
                            shadows
                            dpr={[1, 1.5]}
                            gl={{ antialias: true, alpha: true }}
                        >
                            <ambientLight intensity={1.2} />
                            <directionalLight position={[5, 5, 5]} intensity={0.8} />

                            <React.Suspense fallback={
                                <group position={[0, 0.5, -1]}>
                                    <mesh receiveShadow>
                                        <planeGeometry args={[7, 4.5]} />
                                        <meshStandardMaterial color="#1a3d1a" roughness={0.8} />
                                    </mesh>
                                    <mesh position={[0, 2.33, 0.02]}>
                                        <boxGeometry args={[7.2, 0.15, 0.1]} />
                                        <meshStandardMaterial color="#6B4423" />
                                    </mesh>
                                    <mesh position={[0, -2.33, 0.02]}>
                                        <boxGeometry args={[7.2, 0.15, 0.1]} />
                                        <meshStandardMaterial color="#6B4423" />
                                    </mesh>
                                    <mesh position={[-3.58, 0, 0.02]}>
                                        <boxGeometry args={[0.15, 4.8, 0.1]} />
                                        <meshStandardMaterial color="#6B4423" />
                                    </mesh>
                                    <mesh position={[3.58, 0, 0.02]}>
                                        <boxGeometry args={[0.15, 4.8, 0.1]} />
                                        <meshStandardMaterial color="#6B4423" />
                                    </mesh>
                                    <mesh position={[0, 0, 0.02]}>
                                        {/* Loading Spinner Text Placeholder */}
                                    </mesh>
                                </group>
                            }>
                                <Blackboard
                                    key={`board-step-${currentStepIndex}-${currentTranslatedStep}-${Date.now()}`}
                                    title={boardData.title}
                                    content={boardData.content}
                                    position={[0, 0.5, -1]}
                                    size={[7, 4.5]}
                                    fontUrl={getFontUrl(selectedLanguage)}
                                />
                            </React.Suspense>

                            {/* Teacher standing to the right of the board */}
                            <React.Suspense fallback={null}>
                                <RealisticAvatar
                                    isSpeaking={isSpeaking}
                                    gender={avatarGender}
                                    mood="happy"
                                    position={[2.8, -2.5, 1]}
                                    rotation={[0, -0.5, 0]}
                                    modelScale={2.1}
                                />
                            </React.Suspense>

                            <OrbitControls target={[0, 0.5, 0]} maxPolarAngle={Math.PI / 1.8} />
                        </Canvas>
                    </div>
                </div>
            </div>
        </section>
    )
}
export default AvatarDemo
