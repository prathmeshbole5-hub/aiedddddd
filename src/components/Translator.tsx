import React, { useState, useEffect, useRef } from 'react'
import VoiceInputButton from './ui/VoiceInputButton'
import { useTranslatorStore } from '../state/translatorStore'
import { INDIAN_LANGUAGES, getGreeting } from '../data/languages'

// Helper to load YouTube API
const loadYouTubeAPI = () => {
    return new Promise((resolve) => {
        if ((window as any).YT) {
            resolve((window as any).YT);
        } else {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
            (window as any).onYouTubeIframeAPIReady = () => resolve((window as any).YT);
        }
    });
};

const Translator = () => {
    // Persistent State
    const mode = useTranslatorStore((state: any) => state.mode)
    const inputText = useTranslatorStore((state: any) => state.inputText)
    const targetLanguage = useTranslatorStore((state: any) => state.targetLanguage)
    const translatedText = useTranslatorStore((state: any) => state.translatedText)
    const videoUrl = useTranslatorStore((state: any) => state.videoUrl)
    const videoId = useTranslatorStore((state: any) => state.videoId)
    const transcript = useTranslatorStore((state: any) => state.transcript)
    const isDubbing = useTranslatorStore((state: any) => state.isDubbing)

    // Actions
    const setMode = useTranslatorStore((state: any) => state.setMode)
    const setInputText = useTranslatorStore((state: any) => state.setInputText)
    const setTargetLanguage = useTranslatorStore((state: any) => state.setTargetLanguage)
    const setTranslatedText = useTranslatorStore((state: any) => state.setTranslatedText)
    const setVideoUrl = useTranslatorStore((state: any) => state.setVideoUrl)
    const setVideoId = useTranslatorStore((state: any) => state.setVideoId)
    const setTranscript = useTranslatorStore((state: any) => state.setTranscript)
    const setIsDubbing = useTranslatorStore((state: any) => state.setIsDubbing)
    const resetTranslator = useTranslatorStore((state: any) => state.resetTranslator)

    // Local transient state
    const [loading, setLoading] = useState(false)
    const [greeting, setGreeting] = useState(getGreeting('hi')) // Derived state, can remain local or effect
    const [currentLine, setCurrentLine] = useState('')
    const [player, setPlayer] = useState(null)

    // Update local derived state on mount/change
    useEffect(() => {
        setGreeting(getGreeting(targetLanguage))
    }, [targetLanguage])

    const playerRef = useRef(null)
    const intervalRef = useRef(null)

    // Using the 22 official languages imported from data/languages.js
    const languages = INDIAN_LANGUAGES

    const handleLanguageChange = (e) => {
        const lang = e.target.value
        setTargetLanguage(lang)
        setGreeting(getGreeting(lang))
    }

    // --- Text Translation Logic ---
    const translateText = async () => {
        if (!inputText.trim()) {
            alert('Please enter some text to translate')
            return
        }
        setLoading(true)
        try {
            const response = await fetch('/api/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: inputText, targetLanguage })
            })
            const data = await response.json()
            if (!response.ok) throw new Error(data.error || 'Translation failed')
            setTranslatedText(data.translatedText)
        } catch (error) {
            console.error('Translation error:', error)
            setTranslatedText('Translation failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const playAudio = () => {
        if (translatedText && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(translatedText)
            utterance.lang = targetLanguage + '-IN'
            window.speechSynthesis.speak(utterance)
        }
    }

    // Debug logging state
    const [debugLogs, setDebugLogs] = useState<string[]>([])
    const addLog = (msg: string) => {
        console.log(msg)
        setDebugLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50))
    }

    // --- Video Dubbing Logic ---
    const handleVideoSubmit = async () => {
        // Extract ID
        const match = videoUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)
        const id = match ? match[1] : null

        if (!id) {
            alert('Invalid YouTube URL')
            return
        }

        addLog(`Starting video submission for ID: ${id}`)
        setVideoId(id)
        setLoading(true)
        setTranscript(null)
        setIsDubbing(false)
        setDebugLogs([]) // Clear previous logs

        try {
            const response = await fetch('/api/translate-video', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ videoUrl, targetLanguage })
            })
            const data = await response.json()
            addLog(`Video API Response: ${data.success ? 'Success' : 'Failed'}`)

            if (!response.ok) throw new Error(data.error || 'Video translation failed')

            setTranscript(data.transcript)
            addLog(`Transcript loaded with ${data.transcript.length} segments`)
            // Player will be initialized by useEffect when transcript is set
        } catch (error) {
            console.error('Video error:', error)
            addLog(`Error: ${error.message}`)
            alert('Failed to process video: ' + error.message)
        } finally {
            setLoading(false)
        }
    }

    // Effect to initialize player when transcript/videoId changes
    useEffect(() => {
        if (!transcript || !videoId) return;

        addLog("Initializing Player via useEffect")
        let playerInstance: any = null;

        const initPlayer = async () => {
            const YT: any = await loadYouTubeAPI();

            // Clean up existing if needed (though useEffect cleanup handles this)
            if (player) {
                // we rely on the ref cleanup
            }

            playerInstance = new YT.Player('youtube-player', {
                height: '100%',
                width: '100%',
                videoId: videoId,
                playerVars: {
                    'playsinline': 1,
                    'controls': 1,
                    'modestbranding': 1,
                    'origin': window.location.origin
                },
                events: {
                    'onReady': onPlayerReady,
                    'onStateChange': onPlayerStateChange
                }
            });
        };

        // Small timeout to ensure DOM is ready
        setTimeout(initPlayer, 100);

        return () => {
            if (playerInstance) {
                try {
                    playerInstance.destroy();
                } catch (e) { console.error("Error destroying player", e); }
            }
            setPlayer(null);
            setIsDubbing(false);
            stopDubbingLoop();
        };
    }, [transcript, videoId]);

    const onPlayerReady = (event: any) => {
        addLog("Player Ready event fired")
        setPlayer(event.target)
        // Mute immediately for dubbing effect
        event.target.mute()
        event.target.playVideo()
    }

    const onPlayerStateChange = (event: any) => {
        // Map state codes to names
        const states: { [key: number]: string } = {
            '-1': 'UNSTARTED',
            0: 'ENDED',
            1: 'PLAYING',
            2: 'PAUSED',
            3: 'BUFFERING',
            5: 'CUED'
        }
        const stateName = states[event.data] || event.data
        addLog(`Player State: ${stateName}`)

        if (event.data === (window as any).YT.PlayerState.PLAYING) {
            setIsDubbing(true)
            startDubbingLoop()
        } else {
            setIsDubbing(false)
            stopDubbingLoop()
            window.speechSynthesis.cancel()
        }
    }

    const startDubbingLoop = () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
        addLog("Starting Dubbing Loop")

        intervalRef.current = setInterval(() => {
            if (!player || !transcript) return

            const currentTime = player.getCurrentTime()
            // addLog(`Time: ${currentTime.toFixed(1)}`) // concise log

            // Find current line to speak
            const activeSegment = (transcript as any[]).find(t =>
                currentTime >= t.start && currentTime < (t.start + 5) // Approx duration window
            )

            if (activeSegment && activeSegment.text !== currentLine) {
                addLog(`Found segment: "${activeSegment.text.substring(0, 20)}..."`)
                setCurrentLine(activeSegment.text)
                speakLine(activeSegment.text)
            }
        }, 500)
    }

    const stopDubbingLoop = () => {
        addLog("Stopping Dubbing Loop")
        if (intervalRef.current) clearInterval(intervalRef.current)
    }

    // Use server side TTS for reliability
    const speakLine = async (text: string) => {
        addLog(`speakLine called`)
        try {
            const response = await fetch('/api/tts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, language: targetLanguage })
            });

            const data = await response.json();

            if (data.success && data.audioUrl) {
                addLog(`Playing audio...`)
                const audio = new Audio(data.audioUrl);
                audio.play()
                    .then(() => addLog("Audio started playing"))
                    .catch(e => {
                        addLog(`Audio Play Error: ${e.message}`);
                        console.error("Audio Play Error", e);
                    });
            } else {
                addLog(`TTS Failed: ${data.error}`)
            }

        } catch (error) {
            addLog(`TTS Network Error: ${error.message}`)
        }
    }

    return (
        <section id="translation-feature" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-10">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                        Language Lab
                    </h2>
                    <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                        Translate text or dub videos instantly with AI.
                    </p>

                    {/* Reset Button */}
                    <button
                        onClick={() => {
                            if (window.confirm("Are you sure you want to reset the translator?")) {
                                resetTranslator();
                                // Also clear any manual local state if needed, though most is in store
                                setDebugLogs([]);
                                setPlayer(null); // Force player cleanup
                            }
                        }}
                        className="mt-4 text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-100 transition-all"
                    >
                        <i className="fas fa-trash-alt mr-1"></i> Reset All
                    </button>
                </div>

                {/* Mode Toggle */}
                <div className="flex justify-center mb-8">
                    <div className="bg-slate-100 p-1 rounded-xl inline-flex">
                        <button
                            onClick={() => setMode('text')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'text'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-900'
                                }`}
                        >
                            <i className="fas fa-font mr-2"></i> Text Translator
                        </button>
                        <button
                            onClick={() => setMode('video')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'video'
                                ? 'bg-slate-900 text-white shadow-sm'
                                : 'text-slate-500 hover:text-slate-900'
                                }`}
                        >
                            <i className="fas fa-video mr-2"></i> Video Dubbing
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden max-w-5xl mx-auto">
                    <div className="p-8 md:p-12">
                        {/* Shared Language Selector */}
                        <div className="mb-8 flex justify-center">
                            <div className="w-full max-w-md">
                                <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-2 text-center">
                                    Target Language
                                </label>
                                <div className="relative">
                                    <select
                                        value={targetLanguage}
                                        onChange={handleLanguageChange}
                                        className="w-full p-4 pl-4 pr-10 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer font-medium text-slate-900 appearance-none transition-all text-center"
                                    >
                                        {languages.map(lang => (
                                            <option key={lang.code} value={lang.code}>{lang.name}</option>
                                        ))}
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-500">
                                        <i className="fas fa-chevron-down text-xs"></i>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {mode === 'text' ? (
                            <div className="grid md:grid-cols-2 gap-8 md:gap-12 relative animate-fadeIn">
                                {/* Divider */}
                                <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-slate-100 -translate-x-1/2"></div>

                                {/* Text Input */}
                                <div className="space-y-4">
                                    <div className="relative">
                                        <textarea
                                            value={inputText}
                                            onChange={(e) => setInputText(e.target.value)}
                                            rows={6}
                                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all resize-none text-lg text-slate-900 placeholder-slate-400"
                                            placeholder="Type something to translate..."
                                        ></textarea>
                                        <div className="absolute right-2 bottom-2">
                                            <VoiceInputButton
                                                onTranscript={(text) => setInputText((prev) => prev ? `${prev} ${text}` : text)}
                                                language="en-US"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={translateText}
                                        disabled={loading}
                                        className="w-full bg-slate-900 text-white px-8 py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition-all flex items-center justify-center disabled:opacity-50"
                                    >
                                        {loading ? <i className="fas fa-spinner fa-spin mr-2"></i> : <i className="fas fa-language mr-2"></i>}
                                        Translate
                                    </button>
                                </div>

                                {/* Text Output */}
                                <div className="space-y-4">
                                    <div className="w-full p-6 bg-slate-50 border border-slate-200 rounded-xl min-h-[160px] flex items-center justify-center text-center">
                                        {translatedText ? (
                                            <p className="text-slate-900 whitespace-pre-wrap text-xl font-medium">{translatedText}</p>
                                        ) : (
                                            <p className="text-slate-400 italic">Result will appear here...</p>
                                        )}
                                    </div>
                                    {translatedText && (
                                        <button
                                            onClick={playAudio}
                                            className="w-full bg-white text-slate-900 border-2 border-slate-200 px-8 py-4 rounded-xl font-bold hover:border-slate-900 transition-all flex items-center justify-center"
                                        >
                                            <i className="fas fa-volume-up mr-2"></i> Speak Output
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="animate-fadeIn space-y-8">
                                {!transcript ? (
                                    <div className="max-w-xl mx-auto space-y-4">
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={videoUrl}
                                                onChange={(e) => setVideoUrl(e.target.value)}
                                                placeholder="Paste YouTube Link (e.g., https://youtube.com/watch?v=...)"
                                                className="w-full p-4 pl-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all text-slate-900"
                                            />
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                                <i className="fab fa-youtube text-xl"></i>
                                            </div>
                                        </div>
                                        <button
                                            onClick={handleVideoSubmit}
                                            disabled={loading}
                                            className="w-full bg-red-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg hover:bg-red-700 transition-all flex items-center justify-center disabled:opacity-50"
                                        >
                                            {loading ? 'Processing Video...' : 'Start Live Dubbing'}
                                        </button>
                                        <p className="text-xs text-center text-slate-500">
                                            Note: This will mute the original video and overlay AI voice in {languages.find(l => l.code === targetLanguage)?.name}.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="max-w-4xl mx-auto space-y-6">
                                        {/* Video Player Container */}
                                        <div className="relative aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl ring-4 ring-slate-100">
                                            <div id="youtube-player"></div>

                                            {/* Subtitle Overlay */}
                                            <div className="absolute bottom-10 left-0 right-0 text-center pointer-events-none p-4">
                                                <span className={`inline-block px-4 py-2 bg-black/70 text-white text-lg md:text-2xl font-medium rounded-lg backdrop-blur-sm transition-all duration-300 ${currentLine ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                                                    {currentLine}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Controls / Info */}
                                        <div className="flex flex-col gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-3 h-3 rounded-full ${isDubbing ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></div>
                                                    <span className="font-bold text-slate-700">
                                                        {isDubbing ? 'AI Dubbing Active' : 'Paused / Waiting'}
                                                    </span>
                                                </div>
                                                <button
                                                    onClick={() => speakLine("This is a test of the AI voice.")}
                                                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-sm font-bold transition-all"
                                                >
                                                    <i className="fas fa-volume-up mr-2"></i> Test Voice
                                                </button>
                                            </div>

                                            {/* Explicit Speaking Indicator */}
                                            <div className="text-sm text-slate-600 border-t border-slate-200 pt-3 mt-1">
                                                <span className="font-bold uppercase text-xs tracking-wider text-slate-400 block mb-1">Now Speaking:</span>
                                                {currentLine || "Waiting for dialog..."}
                                            </div>

                                            <button
                                                onClick={() => {
                                                    setTranscript(null);
                                                    setVideoId('');
                                                    setVideoUrl('');
                                                    setDebugLogs([]);
                                                }}
                                                className="w-full mt-3 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm font-bold transition-all border border-slate-200"
                                            >
                                                Change Video
                                            </button>
                                        </div>

                                        {/* Debug Log Box */}
                                        <div className="mt-4 p-4 bg-slate-900 rounded-xl overflow-hidden">
                                            <h3 className="text-white text-xs font-bold uppercase tracking-wider mb-2">Debug Logs (Share this if issues occur)</h3>
                                            <div className="h-32 overflow-y-auto font-mono text-xs text-green-400 space-y-1">
                                                {debugLogs.length === 0 && <span className="text-slate-500">Waiting for events...</span>}
                                                {debugLogs.map((log, i) => (
                                                    <div key={i}>{log}</div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section >
    )
}

export default Translator

