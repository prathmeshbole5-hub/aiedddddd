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
        <section className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pt-16 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-violet-400/20 to-fuchsia-400/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl animate-pulse delay-700"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10">

                <header className="w-full mb-8">
                    {!debateState.isActive ? (
                        <div className="text-center mb-10">
                            <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl mb-4 shadow-lg shadow-orange-500/25 hover:scale-105 transition-transform duration-300">
                                <i className="fas fa-comments text-xl text-white"></i>
                            </div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent mb-2 tracking-tight">
                                Debate Arena
                            </h1>
                            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto font-medium">
                                Engage in intelligent discourse and master the art of persuasion
                            </p>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl px-8 py-5 shadow-xl border border-white/20 dark:border-slate-700/50">
                            <div className="flex items-center gap-5">
                                <div className="relative">
                                    <div className="w-14 h-14 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-2xl flex items-center justify-center shadow-lg">
                                        <i className="fas fa-fire-alt text-2xl text-white"></i>
                                    </div>
                                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full animate-pulse"></div>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                                        Live Debate Session
                                    </h2>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 font-medium mt-0.5 line-clamp-1 max-w-md">
                                        {debateState.topic}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={handleFinishDebate}
                                className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-2xl font-bold text-sm transition-all flex items-center gap-2.5 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
                            >
                                <i className="fas fa-trophy text-lg"></i>
                                <span>Finish & Claim {turnCount * 50} XP</span>
                            </button>
                        </div>
                    )}
                </header>

                {!debateState.isActive ? (
                    // LOBBY SCREEN
                    <div className="max-w-3xl mx-auto animate-fade-in">
                        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                            {/* Info Section */}
                            <div className="relative bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6 border-b-2 border-slate-200 dark:border-slate-700 overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-red-500/10 dark:from-orange-500/5 dark:to-red-500/5 rounded-full blur-2xl"></div>
                                <div className="relative flex items-center gap-3 mb-2">
                                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:scale-110 transition-transform">
                                        <i className="fas fa-fire-alt text-sm text-white animate-pulse"></i>
                                    </div>
                                    <h2 className="text-xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent">Pick Your Battle</h2>
                                </div>
                                <p className="relative text-sm text-slate-700 dark:text-slate-300 font-medium ml-12 leading-relaxed">
                                    AI takes the <span className="font-bold text-orange-600 dark:text-orange-400">opposite stance</span>. Win with superior logic and grammar. 🎯
                                </p>
                            </div>

                            {/* Input Section */}
                            <div className="p-8 space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                        What do you want to debate about?
                                    </label>
                                    <div className="relative">
                                        <textarea
                                            className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-4 text-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none"
                                            placeholder="e.g., Social media does more harm than good..."
                                            value={topicInput}
                                            onChange={e => setTopicInput(e.target.value)}
                                            rows={3}
                                        />
                                    </div>
                                </div>

                                {/* Quick Topics */}
                                <div>
                                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                                        Quick Topics
                                    </p>
                                    <div className="grid grid-cols-2 gap-3">
                                        {['Technology helps education', 'Homework should be banned', 'AI will replace teachers', 'Online learning is better'].map(topic => (
                                            <button
                                                key={topic}
                                                onClick={() => setTopicInput(topic)}
                                                className="text-left px-4 py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 transition-all"
                                            >
                                                {topic}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={handleStartDebate}
                                    disabled={!topicInput.trim()}
                                    className="w-full py-5 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 disabled:from-slate-300 disabled:to-slate-400 text-white rounded-2xl font-bold text-lg transition-all shadow-lg hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center gap-3"
                                >
                                    <i className="fas fa-fire-alt text-xl"></i>
                                    <span>Launch Debate</span>
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    // ARENA SCREEN
                    <div className="grid lg:grid-cols-12 gap-6 animate-fade-in">
                        {/* LEFT: AVATAR & METRICS (4 cols) */}
                        <div className="lg:col-span-4 flex flex-col gap-4">
                            {/* Avatar Card */}
                            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-lg relative" style={{height: '400px'}}>
                                <div className="absolute top-4 left-4 z-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm px-3 py-2 rounded-xl text-xs font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${avatarEmotion === 'confident' ? 'bg-green-500' : 'bg-orange-500'} animate-pulse`}></div>
                                    <span>{avatarEmotion.toUpperCase()}</span>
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
                            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg space-y-4">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                                        <i className="fas fa-chart-line text-sm text-white"></i>
                                    </div>
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Performance</h3>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">
                                            <span>Logic</span>
                                            <span className="text-slate-900 dark:text-white">{debateState.scores.logic}%</span>
                                        </div>
                                        <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all duration-1000 rounded-full ${getHealthColor(debateState.scores.logic)}`}
                                                style={{ width: `${debateState.scores.logic}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">
                                            <span>Grammar</span>
                                            <span className="text-slate-900 dark:text-white">{debateState.scores.grammar}%</span>
                                        </div>
                                        <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all duration-1000 rounded-full ${getHealthColor(debateState.scores.grammar)}`}
                                                style={{ width: `${debateState.scores.grammar}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Turns Completed</span>
                                    <span className="text-lg font-bold text-slate-900 dark:text-white">{turnCount}</span>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT: CHAT INTERFACE (8 cols) */}
                        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg flex flex-col overflow-hidden" style={{height: '680px'}}>

                            {/* Chat History */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50 dark:bg-slate-950/50">
                                {debateState.history.map((turn, i) => (
                                    <div key={i} className={`flex ${turn.speaker === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                                        <div className={`max-w-[80%] ${turn.speaker === 'user' ? '' : 'flex gap-3'}`}>
                                            {turn.speaker !== 'user' && (
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center flex-shrink-0 mt-1">
                                                    <i className="fas fa-robot text-xs text-white"></i>
                                                </div>
                                            )}
                                            <div className={`p-4 rounded-2xl text-base leading-relaxed break-words ${turn.speaker === 'user'
                                                ? 'bg-gradient-to-br from-slate-800 to-slate-900 dark:from-slate-700 dark:to-slate-800 text-white rounded-br-md shadow-md'
                                                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-bl-md shadow-sm'
                                                }`}>
                                                <div className="text-xs font-bold opacity-60 mb-2 uppercase tracking-wide">
                                                    {turn.speaker === 'user' ? 'You' : 'AI Opponent'}
                                                </div>
                                                <p className="leading-relaxed">{turn.text}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="flex justify-start">
                                        <div className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center flex-shrink-0">
                                                <i className="fas fa-robot text-xs text-white"></i>
                                            </div>
                                            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 px-5 py-3 rounded-2xl rounded-bl-md text-sm flex items-center gap-3 shadow-sm">
                                                <div className="flex gap-1">
                                                    <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></div>
                                                    <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                                                    <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                                                </div>
                                                <span className="font-medium">Crafting response...</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div ref={chatEndRef} />
                            </div>

                            {/* Input Area */}
                            <div className="p-5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700">
                                <div className="relative">
                                    <div 
                                        className={`rounded-xl p-5 min-h-[100px] border-2 transition-all cursor-pointer ${isListening 
                                            ? 'border-red-500 bg-red-50 dark:bg-red-950/20' 
                                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'}`} 
                                        onClick={isListening ? handleUserTurnEnd : startListening}
                                    >
                                        <p className={`text-base font-medium leading-relaxed ${isListening 
                                            ? 'text-slate-900 dark:text-white' 
                                            : 'text-slate-400 dark:text-slate-500'}`}>
                                            {isListening
                                                ? (transcript || interimTranscript || "🎤 Listening... Speak your argument.")
                                                : (transcript || "Click microphone to start speaking")}
                                        </p>
                                    </div>

                                    <button
                                        onClick={isListening ? handleUserTurnEnd : startListening}
                                        className={`absolute right-4 bottom-4 w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-110 active:scale-95 ${isListening 
                                            ? 'bg-red-500 hover:bg-red-600 text-white' 
                                            : 'bg-gradient-to-br from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white'
                                            }`}
                                    >
                                        <i className={`fas ${isListening ? 'fa-stop' : 'fa-microphone'} text-xl`}></i>
                                    </button>
                                </div>
                                <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium flex items-center justify-center gap-2">
                                    {isListening ? (
                                        <>
                                            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                            <span>Recording • Click to submit</span>
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-info-circle"></i>
                                            <span>Click microphone to speak</span>
                                        </>
                                    )}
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
