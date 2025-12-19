import { useState, useRef, useEffect, useCallback } from 'react';
import { useLessonStore } from '../state/lessonStore';
import { useSpeechToText } from '../hooks/useSpeechToText';
import axios from 'axios';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import RealisticAvatar from './Avatar3D.js';
import VoiceInputButton from './ui/VoiceInputButton';

const FeynmanBoard = () => {
    // Persistent State
    const topic = useLessonStore(state => state.feynmanTopic)
    const transcript = useLessonStore(state => state.feynmanTranscript)
    const feedback = useLessonStore(state => state.feynmanFeedback)
    const setFeynmanState = useLessonStore(state => state.setFeynmanState)
    const resetFeynman = useLessonStore(state => state.resetFeynman)

    // Derived Action Wrappers to match existing interface
    const setTopic = (t) => setFeynmanState({ feynmanTopic: t })
    const setTranscript = (t) => setFeynmanState({ feynmanTranscript: t })
    const setFeedback = (f) => setFeynmanState({ feynmanFeedback: f })

    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [mode, setMode] = useState('speak');
    const [svgContent, setSvgContent] = useState(null);
    const [loading, setLoading] = useState(false);
    const [recognitionError, setRecognitionError] = useState<string | null>(null);

    // Use the unified hook for the main explanation logic
    const {
        isListening: isRecording,
        error: hookError,
        transcript: liveTranscript,
        interimTranscript,
        startListening,
        stopListening,
        resetTranscript
    } = useSpeechToText({
        continuous: true,
        interimResults: true,
        lang: 'en-US'
    });

    // Update the store when live transcript changes
    useEffect(() => {
        if (liveTranscript) {
            setTranscript(liveTranscript);
        }
    }, [liveTranscript, setTranscript]);

    // Sync hook error to local error state
    useEffect(() => {
        if (hookError) {
            setRecognitionError(hookError);
        }
    }, [hookError]);

    const toggleListening = () => {
        if (isRecording) {
            stopListening();
            // Wait a brief moment for final processing then evaluate
            setTimeout(() => {
                const finalTexToEvaluate = useLessonStore.getState().feynmanTranscript; // Get latest from store
                console.log("Evaluating text:", finalTexToEvaluate);
                if (finalTexToEvaluate && finalTexToEvaluate.trim().length > 0) {
                    handleEvaluate(finalTexToEvaluate);
                }
            }, 800);
        } else {
            setRecognitionError(null);
            resetTranscript();
            setTranscript(''); // Clear store too
            startListening();
        }
    };

    const handleVoiceInput = useCallback((text: string) => {
        setTopic((prev: any) => prev ? `${prev} ${text}` : text);
    }, [setTopic]);

    const handleEvaluate = async (text) => {
        console.log("handleEvaluate called with:", text);
        setIsAnalyzing(true);
        setLoading(true);
        try {
            const response = await axios.post('/api/feynman-evaluate', {
                audioText: text,
                currentTopic: topic || "General Concept",
                previousQuestion: feedback?.question
            });

            console.log("Feynman Feedback:", response.data);
            setFeedback(response.data);
            if (response.data.svg) {
                setSvgContent(response.data.svg);
            }

            // Text to speech for the question
            if (response.data.question && 'speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(response.data.question);
                window.speechSynthesis.speak(utterance);
            }

        } catch (error) {
            console.error("Evaluation failed", error);
            // Fallback for demo if API fails
            setFeedback({
                emotion: 'thinking',
                feedback: "I heard that! Let me think deeply about it...",
                question: "Could you elaborate on that point?"
            });
        } finally {
            setIsAnalyzing(false);
            setLoading(false);
        }
    };

    return (
        <section className="py-24 bg-white" id="feynman-mirror">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                        The Feynman Mirror
                    </h2>
                    <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                        "If you can't explain it simply, you don't understand it well enough."
                    </p>
                    {/* Reset Button */}
                    <button
                        onClick={() => {
                            if (window.confirm("Are you sure you want to reset your Feynman session?")) {
                                resetFeynman();
                                setMode('speak');
                            }
                        }}
                        className="mt-4 text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-100 transition-all"
                    >
                        <i className="fas fa-trash-alt mr-1"></i> Reset Session
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                    {/* Control Panel */}
                    <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm">
                        <div className="mb-8">
                            <label className="block text-sm font-semibold text-slate-700 mb-2">What are you teaching me?</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="e.g. Photosynthesis, Gravity, The Solar System"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 pr-12 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                                />
                                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                    <VoiceInputButton
                                        onTranscript={handleVoiceInput}
                                        language="en-US"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col items-center justify-center mb-10">
                            <button
                                onClick={toggleListening}
                                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl ${isRecording
                                    ? 'bg-red-500 text-white animate-pulse'
                                    : 'bg-slate-900 text-white hover:bg-slate-800 hover:scale-105'
                                    }`}
                            >
                                <i className={`fas ${isRecording ? 'fa-stop' : 'fa-microphone'} text-3xl`}></i>
                            </button>
                            <p className={`mt-4 text-sm font-medium ${isRecording ? 'text-red-500 animate-pulse' : 'text-slate-500'}`}>
                                {isRecording ? 'Listening... (Speak clearly)' : 'Tap to Start Explanation'}
                            </p>
                            {recognitionError && (
                                <p className="mt-2 text-xs text-red-500 bg-red-50 px-3 py-1 rounded-full border border-red-100">
                                    <i className="fas fa-exclamation-triangle mr-1"></i>
                                    {recognitionError}
                                </p>
                            )}
                        </div>

                        <div className="bg-slate-50 rounded-2xl p-6 h-64 overflow-y-auto mb-6 border border-slate-100">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Your Explanation</p>
                            <p className="text-lg leading-relaxed text-slate-700">
                                {liveTranscript || interimTranscript || transcript ? (
                                    <>
                                        <span>{liveTranscript || transcript}</span>
                                        <span className="text-slate-400 italic ml-1">{interimTranscript}</span>
                                    </>
                                ) : (
                                    <span className="text-slate-400 italic">Tap the microphone and start explaining...</span>
                                )}
                            </p>
                        </div>
                    </div>

                    {/* The Mirror (Avatar & Blackboard) */}
                    <div className="space-y-6">

                        {/* 3D Avatar Area */}
                        <div className="h-96 w-full bg-slate-100 rounded-2xl border border-slate-200 relative overflow-hidden shadow-inner">
                            <div className="absolute top-4 left-4 z-10 bg-white/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-slate-600 border border-slate-200 shadow-sm">
                                Student Avatar
                            </div>
                            <Canvas
                                camera={{ position: [0, 0, 4.5], fov: 40 }}
                                shadows
                                dpr={[1, 1.5]}
                            >
                                <ambientLight intensity={1.2} />
                                <directionalLight position={[2, 2, 5]} intensity={0.8} />
                                <RealisticAvatar
                                    isSpeaking={false}
                                    gender="female"
                                    mood={feedback?.emotion || 'happy'}
                                    position={[0, -3, 0]}
                                    rotation={[0, 0, 0]}
                                    modelScale={2.2}
                                />
                                <OrbitControls enableZoom={false} minPolarAngle={Math.PI / 2.5} maxPolarAngle={Math.PI / 1.5} />
                            </Canvas>
                        </div>

                        {/* Avatar Reaction Text */}
                        {feedback && (
                            <div className="space-y-4">
                                <div className={`p-6 rounded-2xl border ${feedback.emotion === 'confused'
                                    ? 'bg-red-50 border-red-100'
                                    : 'bg-green-50 border-green-100'
                                    } transition-all duration-500 ease-in-out`}>
                                    <div className="flex items-start space-x-4">
                                        <div className="text-4xl animate-bounce">
                                            {feedback.emotion === 'confused' ? '🤔' : feedback.emotion === 'amazed' ? '🤩' : '🙂'}
                                        </div>
                                        <div>
                                            <h4 className={`font-bold text-lg mb-1 ${feedback.emotion === 'confused' ? 'text-red-900' : 'text-green-900'
                                                }`}>Student Response</h4>
                                            <p className={`${feedback.emotion === 'confused' ? 'text-red-700' : 'text-green-700'
                                                }`}>{feedback.feedback}</p>
                                        </div>
                                    </div>
                                </div>

                                {feedback.question && (
                                    <div className="p-6 rounded-2xl bg-blue-50 border border-blue-100">
                                        <div className="flex items-center space-x-3 text-blue-600 mb-2">
                                            <i className="fas fa-question-circle text-xl"></i>
                                            <h4 className="font-bold text-sm uppercase tracking-wide">Curious Question</h4>
                                        </div>
                                        <p className="text-xl text-slate-800 font-medium italic">"{feedback.question}"</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Generative Blackboard - Only shows when active */}
                        {(loading || svgContent) && (
                            <div className="aspect-square bg-slate-900 rounded-2xl border-4 border-slate-200 relative overflow-hidden shadow-2xl flex items-center justify-center group animate-fade-in">
                                <div className="absolute top-0 left-0 w-full h-8 bg-slate-800 flex items-center px-4 space-x-2">
                                    <span className="w-3 h-3 rounded-full bg-red-500"></span>
                                    <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                                    <span className="w-3 h-3 rounded-full bg-green-500"></span>
                                    <span className="ml-4 text-xs text-gray-400 font-mono">student_mind_map.svg</span>
                                </div>

                                {loading ? (
                                    <div className="text-center">
                                        <div className="animate-spin text-4xl mb-4">🎨</div>
                                        <p className="text-gray-400 animate-pulse font-medium">Visualizing your explanation...</p>
                                    </div>
                                ) : (
                                    <div className="w-full h-full p-8 flex items-center justify-center transition-all duration-1000 ease-out transform group-hover:scale-105"
                                        dangerouslySetInnerHTML={{ __html: svgContent }}
                                    />
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
export default FeynmanBoard;

