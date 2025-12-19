import { useState, useRef, useEffect, useCallback } from 'react';
import { useLessonStore } from '../state/lessonStore';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import RealisticAvatar from './Avatar3D';
import axios from 'axios';
import { useGamificationStore } from '../state/gamificationStore';

const DebateArena = () => {
    // Global State
    const {
        debateState,
        startDebate,
        addDebateTurn,
        updateDebateScores,
        endDebate
    } = useLessonStore();

    // Local State
    const [topicInput, setTopicInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [avatarEmotion, setAvatarEmotion] = useState('confident');
    const [turnCount, setTurnCount] = useState(0);

    // Gamification
    const { addXP } = useGamificationStore();

    // Speech Hook
    const {
        isListening,
        transcript,
        interimTranscript,
        startListening,
        stopListening,
        resetTranscript
    } = useSpeechToText({ continuous: true, interimResults: true });

    // Auto-scroll to bottom of chat
    const chatEndRef = useRef(null);
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [debateState.history]);

    // HANDLERS

    const handleStartDebate = async () => {
        if (!topicInput.trim()) return;
        setIsLoading(true);
        try {
            startDebate(topicInput);

            // Call backend to get opening argument
            const response = await axios.post('/api/debate-start', { topic: topicInput });
            const { openingArgument, emotion } = response.data;

            addDebateTurn({ speaker: 'ai', text: openingArgument });
            setAvatarEmotion(emotion || 'confident');
            setTurnCount(1);

            speak(openingArgument);

        } catch (error) {
            console.error(error);
            alert("Could not start debate. Check backend.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleUserTurnEnd = async () => {
        const userText = transcript + ' ' + interimTranscript;
        if (!userText.trim()) return;

        console.log("Submitting turn:", userText);
        stopListening();
        addDebateTurn({ speaker: 'user', text: userText });
        setIsLoading(true);
        resetTranscript();

        try {
            const response = await axios.post('/api/debate-turn', {
                topic: debateState.topic,
                userArgument: userText,
                history: debateState.history
            });

            const { rebuttal, logicScore, grammarScore, emotion } = response.data;

            updateDebateScores(logicScore, grammarScore);
            addDebateTurn({ speaker: 'ai', text: rebuttal, score: { logicScore, grammarScore } });
            setAvatarEmotion(emotion || 'skeptical');
            setTurnCount(prev => prev + 1);

            // Award XP based on performance
            // XP is now awarded at the end
            // const turnXP = Math.round((logicScore + grammarScore) / 2);
            // if (turnXP > 0) addXP(turnXP, 'debate');

            speak(rebuttal);

        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const speak = (text) => {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            // Try to find a specific voice for Indian context
            const voices = window.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v =>
                v.lang === 'en-IN' ||
                v.name.includes("India") ||
                v.name.includes("Indian")
            ) || voices.find(v => v.name.includes("Google US English") || v.name.includes("Male"));

            if (preferredVoice) utterance.voice = preferredVoice;
            utterance.rate = 1.1;
            window.speechSynthesis.speak(utterance);
        }
    };

    // RENDER HELPERS
    const getHealthColor = (score) => {
        if (score > 70) return 'bg-green-500';
        if (score > 40) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    const handleFinishDebate = async () => {
        console.log("Finish Debate Clicked. Turns:", turnCount);
        if (window.confirm("Are you sure you want to end this debate and claim your XP?")) {
            try {
                // Calculate XP: 50 XP per turn completed
                const totalXP = turnCount * 50;
                console.log("Calculated XP:", totalXP);

                if (totalXP > 0) {
                    await addXP(totalXP, 'debate');
                    alert(`Debate Finished! Great arguing! 🗣️\n\nYou earned ${totalXP} XP for ${turnCount} turns!`);
                } else {
                    alert("Debate ended. No turns completed, so 0 XP earned.");
                }
            } catch (err) {
                console.error("Error claiming XP:", err);
                alert("Error saving progress, but debate ended.");
            } finally {
                endDebate();
                // Reset local state
                setTurnCount(0);
                setTopicInput('');
                setAvatarEmotion('confident');
            }
        }
    };

    return (
        <section className="min-h-screen bg-white text-slate-900 py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">

                <header className="w-full flex justify-between items-center mb-12 border-b border-slate-100 pb-8">
                    <div className="flex items-center gap-4">
                        <div className="bg-red-50 p-3 rounded-2xl">
                            <i className="fas fa-fire-alt text-2xl text-red-500 animate-pulse"></i>
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                                Devil's Advocate
                            </h1>
                            <p className="text-slate-500 font-medium">Challenge the AI to a debate</p>
                        </div>
                    </div>
                    {debateState.isActive && (
                        <button
                            onClick={handleFinishDebate}
                            className="text-sm font-bold text-slate-400 hover:text-green-500 transition-colors uppercase tracking-wider flex items-center gap-2"
                        >
                            <i className="fas fa-check-circle"></i> Finish & Claim XP
                        </button>
                    )}
                </header>

                {!debateState.isActive ? (
                    // LOBBY SCREEN
                    <div className="max-w-2xl w-full text-center space-y-8 animate-fade-in">
                        <div className="bg-white p-12 rounded-3xl border border-slate-100 shadow-xl">
                            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8">
                                <span className="text-6xl">😈</span>
                            </div>
                            <h2 className="text-3xl font-bold text-slate-900 mb-4">Pick a Controversial Topic</h2>
                            <p className="text-xl text-slate-600 mb-10 leading-relaxed">
                                The AI will take the <span className="font-bold text-slate-900">opposite stance</span>.
                                <br />Win by using superior logic and perfect grammar.
                            </p>

                            <div className="relative group">
                                <input
                                    type="text"
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-5 text-lg text-slate-900 mb-6 focus:ring-4 focus:ring-slate-100 focus:border-slate-300 outline-none transition-all placeholder:text-slate-400"
                                    placeholder="e.g. Social media does more harm than good..."
                                    value={topicInput}
                                    onChange={e => setTopicInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleStartDebate()}
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300">
                                    <i className="fas fa-keyboard"></i>
                                </div>
                            </div>

                            <button
                                onClick={handleStartDebate}
                                disabled={isLoading || !topicInput}
                                className={`w-full py-5 rounded-2xl font-bold text-xl transition-all shadow-lg hover:translate-y-px ${isLoading
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'bg-slate-900 text-white hover:bg-slate-800'
                                    }`}
                            >
                                {isLoading ? (
                                    <span className="flex items-center justify-center gap-3">
                                        <i className="fas fa-circle-notch fa-spin"></i> Preparing Arguments...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-3">
                                        START DEBATE <i className="fas fa-arrow-right"></i>
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                ) : (
                    // ARENA SCREEN
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full h-[80vh]">

                        {/* LEFT: AVATAR & METRICS (4 cols) */}
                        <div className="lg:col-span-4 flex flex-col gap-6 h-full">
                            {/* Avatar Card */}
                            <div className="flex-1 bg-slate-50 rounded-3xl border border-slate-200 overflow-hidden relative shadow-inner min-h-[300px]">
                                <div className="absolute top-6 left-6 z-10 bg-white/80 backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold text-slate-900 border border-slate-100 shadow-sm flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${avatarEmotion === 'confident' ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                                    OPPONENT: {avatarEmotion.toUpperCase()}
                                </div>
                                <Canvas camera={{ position: [0, 0, 4.5], fov: 45 }}>
                                    <ambientLight intensity={1.5} />
                                    <directionalLight position={[0, 0, 5]} intensity={1} />
                                    <RealisticAvatar
                                        mood={avatarEmotion}
                                        isSpeaking={isLoading}
                                        gender="female"
                                        position={[0, -3.2, 0]}
                                        rotation={[0, 0, 0]}
                                        modelScale={2.3}
                                    />
                                    <OrbitControls enableZoom={false} />
                                </Canvas>
                            </div>

                            {/* Scores */}
                            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Performance</h3>

                                <div>
                                    <div className="flex justify-between text-sm font-bold mb-2 text-slate-700">
                                        <span>Use of Logic</span>
                                        <span>{debateState.scores.logic}%</span>
                                    </div>
                                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-1000 ${getHealthColor(debateState.scores.logic)}`}
                                            style={{ width: `${debateState.scores.logic}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between text-sm font-bold mb-2 text-slate-700">
                                        <span>Grammar Accuracy</span>
                                        <span>{debateState.scores.grammar}%</span>
                                    </div>
                                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-1000 ${getHealthColor(debateState.scores.grammar)}`}
                                            style={{ width: `${debateState.scores.grammar}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT: CHAT & INPUT (8 cols) */}
                        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-xl flex flex-col overflow-hidden h-full">

                            {/* Chat History */}
                            <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/50 scroll-smooth">
                                {debateState.history.map((turn, i) => (
                                    <div key={i} className={`flex ${turn.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[85%] p-6 rounded-2xl text-lg leading-relaxed shadow-sm break-words ${turn.speaker === 'user'
                                            ? 'bg-slate-900 text-white rounded-br-sm'
                                            : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                                            }`}>
                                            <div className="text-xs font-bold opacity-50 mb-1 uppercase tracking-wider">
                                                {turn.speaker === 'user' ? 'You' : 'Devil\'s Advocate'}
                                            </div>
                                            <p>{turn.text}</p>
                                        </div>
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="flex justify-start">
                                        <div className="bg-white border border-slate-100 text-slate-500 px-6 py-4 rounded-2xl rounded-bl-sm text-sm animate-pulse flex items-center gap-3 shadow-sm">
                                            <div className="flex gap-1">
                                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></div>
                                            </div>
                                            Formulating rebuttal...
                                        </div>
                                    </div>
                                )}
                                <div ref={chatEndRef} />
                            </div>

                            {/* Input Area */}
                            <div className="p-6 bg-white border-t border-slate-100">
                                <div className="relative">
                                    <div className={`bg-slate-50 rounded-2xl p-6 min-h-[120px] border-2 transition-all cursor-pointer group ${isListening ? 'border-red-500 bg-red-50/10' : 'border-dashed border-slate-200 hover:border-slate-300'}`} onClick={isListening ? handleUserTurnEnd : startListening}>
                                        <p className={`text-xl font-medium ${isListening ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-500'}`}>
                                            {isListening
                                                ? (transcript || interimTranscript || "Listening... Keep speaking.")
                                                : (transcript || "Tap the microphone to speak your argument...")}
                                        </p>
                                    </div>

                                    <button
                                        onClick={isListening ? handleUserTurnEnd : startListening}
                                        className={`absolute right-6 bottom-6 w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-xl hover:scale-105 active:scale-95 ${isListening ? 'bg-red-500 animate-pulse text-white' : 'bg-slate-900 text-white hover:bg-slate-800'
                                            }`}
                                    >
                                        <i className={`fas ${isListening ? 'fa-paper-plane' : 'fa-microphone'} text-2xl`}></i>
                                    </button>
                                </div>
                                <p className="text-center text-xs text-slate-400 mt-4 font-bold uppercase tracking-widest">
                                    {isListening ? "Listening Active • Speak Clearly" : "Voice Input Ready"}
                                </p>
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </section>
    );
};

export default DebateArena;
