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
    const [selectedLanguage, setSelectedLanguage] = useState('en-IN')
    const [grade, setGrade] = useState('6')
    const [subject, setSubject] = useState('science')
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
    // const teachingStatus = useLessonStore((state) => state.teachingStatus)
    // const currentStepIndex = useLessonStore((state) => state.currentStepIndex)
    // const getCurrentContent = useLessonStore((state) => state.getCurrentContent)
    // const nextStep = useLessonStore((state) => state.nextStep)
    // const stopTeaching = useLessonStore((state) => state.stopTeaching)
    // Define simple local status for UI compatibility
    const teachingStatus = 'idle';
    const stopTeaching = () => { };


    // Speak content when topic content is loaded
    useEffect(() => {
        if (topicContent && topicContent.definition) {
            // Create a comprehensive speech text
            const speechText = `Let me explain ${topicContent.title}. ${topicContent.definition}. ${topicContent.funFact || ''}`;
            speakText(speechText);
        }
    }, [topicContent]);

    const speakText = (text: string, onEnd?: () => void) => {
        setIsSpeaking(true)
        if ('speechSynthesis' in window) {
            // Cancel any current speech
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text)
            utterance.lang = selectedLanguage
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
        if (!topic.trim()) {
            speakText('Please enter a topic for me to teach.')
            return
        }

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
                    const fallbackData = getLocalTopicContent(topic);
                    setTopicContent(fallbackData);
                    return;
                }
                throw new Error('Failed to generate content')
            }

            const data = await response.json()
            setTopicContent(data.content)

        } catch (error) {
            console.error('Topic content generation error:', error)
            // Even on network error, try fallback
            const fallbackData = getLocalTopicContent(topic);
            setTopicContent(fallbackData);
            speakText('I am using my Offline Knowledge Base to explain this topic.');
        } finally {
            setLoading(false)
        }
    }

    // Local fallback generator ensures content displays even if server is stale
    const getLocalTopicContent = (topicName) => {
        const lowerTopic = topicName.toLowerCase();

        if (lowerTopic.includes('photosynthesis')) {
            return {
                title: "Photosynthesis",
                definition: "The process by which plants use sunlight, water, and carbon dioxide to create oxygen and energy in the form of sugar.",
                keyPoints: [
                    "Needs Sunlight, Water, CO2",
                    "Produces Oxygen and Glucose",
                    "Occurs in Chloroplasts",
                    "Chlorophyll gives green color"
                ],
                formula: "6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ + 6O₂",
                funFact: "90% of the world's oxygen is produced by aquatic photosynthesis!"
            };
        } else if (lowerTopic.includes('solar')) {
            return {
                title: "Solar System",
                definition: "Our planetary system that includes the Sun and everything that orbits around it, including eight planets.",
                keyPoints: [
                    "Sun is at the center",
                    "8 Planets orbit the Sun",
                    "Earth is the 3rd planet",
                    "Gravity holds it together"
                ],
                formula: "Gravity = G(m1m2)/r²",
                funFact: "The Sun accounts for 99.86% of the mass in the solar system!"
            };
        }

        return {
            title: topicName,
            definition: `A comprehensive study of ${topicName} covering its fundamental principles and real-world applications.`,
            keyPoints: [
                "Key Concept 1: Fundamentals",
                "Key Concept 2: Structures",
                "Key Concept 3: Applications",
                "Key Concept 4: Impact"
            ],
            formula: "Concept = Theory + Practice",
            funFact: `Did you know effectively learning about ${topicName} can improve critical thinking skills?`
        };
    }

    // Determine content for Blackboard
    const getBoardData = () => {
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

    const grades = ["1", "2", "3", "4", "5", "6", "7", "8"];

    const boardData = getBoardData();

    // Helper to get appropriate font URL for the language
    const getFontUrl = (langCode) => {
        // Map language families to Google Fonts that support them
        // Using CDN links for woff/ttf files compatible with troika-three-text

        // Devanagari (Hindi, Marathi, Nepali, Sanskrit, Konkani, etc.)
        if (['hi', 'mr', 'ne', 'sa', 'kok', 'mai', 'bho'].some(c => langCode.includes(c))) {
            return 'https://fonts.gstatic.com/s/notosansdevanagari/v25/5aUu9_a_zI2WnuDq87rM2F0Wfo4.woff';
        }

        // Bengali (Bengali, Assamese)
        if (['bn', 'as'].some(c => langCode.includes(c))) {
            return 'https://fonts.gstatic.com/s/notosansbengali/v20/nFNpQi_fY3ij_fAAw_wMflT1z64.woff';
        }

        // Tamil
        if (langCode.includes('ta')) {
            return 'https://fonts.gstatic.com/s/notosanstamil/v23/K2FhfZxQu2wbdiwzMxnD91o.woff';
        }

        // Telugu
        if (langCode.includes('te')) {
            return 'https://fonts.gstatic.com/s/notosanstelugu/v19/t5tmIRoZMJ0j-j5fw9U0.woff';
        }

        // Kannada
        if (langCode.includes('kn')) {
            return 'https://fonts.gstatic.com/s/notosanskannada/v21/nKKO-G0U9y4g1reQkM3w.woff';
        }

        // Malayalam
        if (langCode.includes('ml')) {
            return 'https://fonts.gstatic.com/s/notosansmalayalam/v20/XjFqCygJm9WEhU1t.woff';
        }

        // Gujarati
        if (langCode.includes('gu')) {
            return 'https://fonts.gstatic.com/s/notosansgujarati/v21/GFDPHDM8k6yJ73.woff';
        }

        // Gurmukhi (Punjabi)
        if (langCode.includes('pa')) {
            return 'https://fonts.gstatic.com/s/notosansgurmukhi/v20/wlp2gw3G5i.woff';
        }

        // Odia
        if (langCode.includes('or')) {
            return 'https://fonts.gstatic.com/s/notosansoriya/v26/no6XM3KS3y.woff';
        }

        // Default Latin (English, etc.)
        return 'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff';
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
                            camera={{ position: [1, 1.2, 11], fov: 50 }}
                            shadows
                            dpr={[1, 1.5]}
                            gl={{ antialias: true, alpha: true }}
                        >
                            <ambientLight intensity={1.2} />
                            <directionalLight position={[5, 5, 5]} intensity={0.8} />
                            <Blackboard
                                title={boardData.title}
                                content={boardData.content}
                                position={[-1.5, 1, -3]}
                                size={[6, 4]}
                                fontUrl={getFontUrl(selectedLanguage)}
                            />
                            <RealisticAvatar isSpeaking={isSpeaking} gender={avatarGender} mood="happy" />
                            <OrbitControls target={[0, 1, 0]} />
                        </Canvas>
                    </div>
                </div>
            </div>
        </section>
    )
}
export default AvatarDemo
