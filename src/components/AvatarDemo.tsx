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

    // Handle Teaching Mode from Lesson Planner
    useEffect(() => {
        if (teachingStatus === 'teaching') {
            const content = getCurrentContent();
            if (content) {
                // Determine text to speak based on content type
                let textToSpeak = "";
                if (content.type === 'introduction') {
                    textToSpeak = `Welcome to this lesson on ${content.title}. ${content.text}`;
                } else {
                    textToSpeak = `Now, let's look at ${content.title}. ${content.text}`;
                }

                speakText(textToSpeak, () => {
                    // Auto advance after speech (optional, or wait for user "Next" button)
                    // nextStep(); 
                });
            }
        }
    }, [teachingStatus, currentStepIndex, getCurrentContent]);

    const getSpeechLocale = (code: string) => {
        const langInfo = INDIAN_LANGUAGES.find(l => l.code === code);
        return langInfo?.voiceCode || 'en-US';
    };

    const speakText = (text: string, onEnd?: () => void) => {
        setIsSpeaking(true)
        if ('speechSynthesis' in window) {
            // Cancel any current speech
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text)
            const locale = getSpeechLocale(selectedLanguage);
            utterance.lang = locale;

            // Try to find a specific voice for the locale (e.g. "Google Hindi", "Google English India")
            const voices = window.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v => v.lang === locale || v.lang.includes(locale.replace('-', '_')));

            if (preferredVoice) {
                console.log(`[AvatarDemo] Using voice: ${preferredVoice.name} (${preferredVoice.lang})`);
                utterance.voice = preferredVoice;
            } else {
                console.warn(`[AvatarDemo] No specific voice found for ${locale}, using default.`);
            }

            utterance.rate = 0.9
            utterance.pitch = 1.0

            utterance.onend = () => {
                setIsSpeaking(false)
                if (onEnd) onEnd();
            }
            window.speechSynthesis.speak(utterance)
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
            const response = await fetch('/api/generate-topic-content', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    topic: topic,
                    gradeLevel: grade,
                    language: INDIAN_LANGUAGES.find(l => l.code === selectedLanguage)?.name || 'English'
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
                setTopicContent(data.content);
                // Construct speech
                const speechText = `
                    ${data.content.title}. 
                    ${data.content.definition}
                    Here are some key points:
                    ${data.content.keyPoints?.join('. ') || ''}
                `;
                speakText(speechText);
            } else {
                console.error('[AvatarDemo] No content in response:', data);
            }

        } catch (error) {
            console.error('Topic content generation error:', error)
            // Even on network error, try fallback
            const fallbackData = getLocalTopicContent(topic, selectedLanguage);
            setTopicContent(fallbackData);

            // Speak the fallback content
            const speechText = `
                ${fallbackData.title}. 
                ${fallbackData.definition}
                Here are some key points:
                ${fallbackData.keyPoints?.join('. ') || ''}
            `;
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
        // PERFOMANCE: Check teaching status first
        if (teachingStatus === 'teaching') {
            const content = getCurrentContent();
            if (content) {
                return {
                    title: content.title || "Lesson",
                    content: content.boardContent || [content.text?.substring(0, 100) + "..."]
                };
            }
        }

        if (topicContent) {
            const boardLines = [
                topicContent.title,
                "",
                "Definition:",
                topicContent.definition,
                ""
            ];

            if (topicContent.formula && topicContent.formula !== "N/A") {
                boardLines.push("Formula:");
                boardLines.push(topicContent.formula);
                boardLines.push("");
            }

            if (topicContent.keyPoints && topicContent.keyPoints.length > 0) {
                boardLines.push("Key Points:");
                topicContent.keyPoints.slice(0, 4).forEach((point, idx) => {
                    boardLines.push(`${idx + 1}. ${point}`);
                });
            }

            return {
                title: topicContent.title,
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
        const data = getBoardData();
        console.log('BoardData Updated:', data);
        return data;
    }, [topicContent, teachingStatus, getCurrentContent, currentStepIndex]);

    // Helper to get appropriate font URL for the language
    const getFontUrl = (langCode) => {
        // Map language families to Google Fonts that support them
        const FONT_MAP: Record<string, string> = {
            'hi': 'https://fonts.gstatic.com/s/notosansdevanagari/v30/5aUu9_a_zI2WnuDq87rM2F0Wfo4.ttf',
            'bn': 'https://fonts.gstatic.com/s/notosansbengali/v20/nFNpQi_fY3ij_fAAw_wMflT1z64.ttf',
            'as': 'https://fonts.gstatic.com/s/notosansbengali/v20/nFNpQi_fY3ij_fAAw_wMflT1z64.ttf',
            'ta': 'https://fonts.gstatic.com/s/notosanstamil/v30/K2FhfZxQu2wbdiwzMxnD91o.ttf',
            'te': 'https://fonts.gstatic.com/s/notosanstelugu/v25/t5tmIRoZMJ0j-j5fw9U0.ttf',
            'kn': 'https://fonts.gstatic.com/s/notosanskannada/v21/nKKO-G0U9y4g1reQkM3w.ttf',
            'ml': 'https://fonts.gstatic.com/s/notosansmalayalam/v20/XjFqCygJm9WEhU1t.ttf',
            'gu': 'https://fonts.gstatic.com/s/notosansgujarati/v21/GFDPHDM8k6yJ73.ttf',
            'pa': 'https://fonts.gstatic.com/s/notosansgurmukhi/v20/wlp2gw3G5i.ttf',
            'or': 'https://fonts.gstatic.com/s/notosansoriya/v26/no6XM3KS3y.ttf',
            'default': 'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff'
        };

        const code = langCode.substring(0, 2);
        const url = FONT_MAP[code] || FONT_MAP['default'];
        console.log(`[Blackboard] Loading font for ${langCode}:`, url);
        return url;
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
