import { INDIAN_LANGUAGES } from '../data/languages.js'
import React, { useState, useEffect } from 'react'

import { useCoachStore } from '../state/coachStore'

const LanguageCoach = () => {
    // Persistent State
    const targetLanguage = useCoachStore((state: any) => state.targetLanguage)
    const inputText = useCoachStore((state: any) => state.inputText)
    const feedback = useCoachStore((state: any) => state.feedback)

    // Actions
    const setTargetLanguage = useCoachStore((state: any) => state.setTargetLanguage)
    const setInputText = useCoachStore((state: any) => state.setInputText)
    const setFeedback = useCoachStore((state: any) => state.setFeedback)
    const resetCoach = useCoachStore((state: any) => state.resetCoach)

    const [listening, setListening] = useState(false)
    const [loading, setLoading] = useState(false)


    const startListening = () => {
        if ('webkitSpeechRecognition' in window) {
            const recognition = new window.webkitSpeechRecognition()
            recognition.continuous = false
            recognition.interimResults = false
            recognition.lang = 'en-US'

            recognition.onstart = () => setListening(true)
            recognition.onend = () => setListening(false)
            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript
                setInputText(transcript)
            }

            recognition.start()
        } else {
            alert('Speech recognition is not supported in this browser.')
        }
    }

    const checkGrammar = async () => {
        if (!inputText.trim()) {
            alert('Please enter a sentence')
            return
        }

        setLoading(true)

        try {

            const selectedLang = INDIAN_LANGUAGES.find(l => l.code === targetLanguage)
            const targetLangName = selectedLang ? selectedLang.name : 'English'

            const response = await fetch('/api/grammar-check', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: inputText,
                    targetLanguage: targetLangName
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to check grammar')
            }

            setFeedback(data)
        } catch (error) {
            console.error('Error:', error)
            setFeedback({ translation: "Error processing request. Please try again." })
        } finally {
            setLoading(false)
        }
    }

    const speakCorrection = () => {
        if (feedback && feedback.translation && 'speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(feedback.translation)
            utterance.lang = targetLanguage
            window.speechSynthesis.speak(utterance)
        }
    }

    return (
        <section id="language-coach" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                        AI Language Coach
                    </h2>
                    <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                        Master any of India's 22 official languages with real-time feedback.
                    </p>
                    {/* Reset Button */}
                    <button
                        onClick={() => {
                            if (window.confirm("Are you sure you want to reset current progress?")) {
                                resetCoach();
                            }
                        }}
                        className="mt-4 text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-100 transition-all"
                    >
                        <i className="fas fa-trash-alt mr-1"></i> Reset Progress
                    </button>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden max-w-5xl mx-auto">
                    <div className="grid md:grid-cols-12 gap-0">
                        {/* Sidebar */}
                        <div className="md:col-span-4 bg-slate-50 p-8 border-r border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center">
                                <i className="fas fa-globe-asia text-slate-700 mr-3"></i> Target Language
                            </h3>

                            <div className="space-y-4">
                                <div className="relative">
                                    <select
                                        value={targetLanguage}
                                        onChange={(e) => setTargetLanguage(e.target.value)}
                                        className="w-full p-4 pl-4 pr-10 bg-white border border-slate-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all cursor-pointer font-medium text-slate-900"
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

                            <div className="bg-white border border-slate-200 rounded-xl p-5 mt-8 shadow-sm">
                                <div className="flex items-start">
                                    <i className="fas fa-lightbulb text-yellow-500 mt-1 mr-3"></i>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        <strong className="block text-slate-900 mb-1">Daily Tip</strong>
                                        Practice speaking for 5 minutes a day to improve retention by 40%!
                                    </p>
                                </div>
                            </div>

                            {/* Streak Counter */}
                            <div className="bg-white border border-slate-200 rounded-xl p-5 mt-4 shadow-sm">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Daily Streak</span>
                                    <i className="fas fa-fire text-orange-500"></i>
                                </div>
                                <div className="flex items-baseline space-x-1">
                                    <span className="text-3xl font-bold text-slate-900">5</span>
                                    <span className="text-sm text-slate-500">days</span>
                                </div>
                            </div>
                        </div>

                        {/* Main Interaction Area */}
                        <div className="md:col-span-8 p-8">
                            {/* Input Section */}
                            <div className="mb-8">
                                <label className="block text-sm font-semibold text-slate-700 mb-3">
                                    Your Sentence
                                </label>
                                <div className="relative group">
                                    <textarea
                                        value={inputText}
                                        onChange={(e) => setInputText(e.target.value)}
                                        rows={4}
                                        className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all resize-none text-lg text-slate-900 placeholder-slate-400"
                                        placeholder="Type or use the microphone..."
                                    ></textarea>

                                    <button
                                        onClick={startListening}
                                        className={`absolute bottom-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all ${listening
                                            ? 'bg-red-500 text-white animate-pulse'
                                            : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-900 shadow-sm'
                                            }`}
                                    >
                                        <i className="fas fa-microphone"></i>
                                    </button>
                                </div>
                                <div className="flex justify-end mt-4">
                                    <button
                                        onClick={checkGrammar}
                                        disabled={loading}
                                        className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-slate-800 hover:-translate-y-px transition-all flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? (
                                            <>
                                                <i className="fas fa-spinner fa-spin mr-2"></i> Analyzing...
                                            </>
                                        ) : (
                                            <>
                                                <i className="fas fa-check mr-2"></i> Check Grammar
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Feedback Section */}
                            {feedback && (
                                <div className="space-y-6 animate-fade-in">
                                    <div className="border-t border-slate-100 pt-6">
                                        <div className="flex items-center mb-6">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 mr-3">
                                                <i className="fas fa-file-alt text-sm"></i>
                                            </div>
                                            <h4 className="text-lg font-bold text-slate-900">Analysis Report</h4>
                                        </div>

                                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                                            {/* Original English */}
                                            <div className="p-6 border-b border-slate-100">
                                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                                    1. English Correction
                                                </p>
                                                <p className="text-lg font-medium text-slate-800">{feedback.corrected}</p>
                                            </div>

                                            {/* Target Language */}
                                            <div className="p-6 border-b border-slate-100 bg-slate-50">
                                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                                    2. Translation ({targetLanguage.toUpperCase()})
                                                </p>
                                                <p className="text-xl font-bold text-slate-900 mb-3">{feedback.translation}</p>
                                                <button
                                                    onClick={speakCorrection}
                                                    className="inline-flex items-center space-x-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-bold hover:border-slate-900 hover:text-slate-900 transition-colors"
                                                >
                                                    <i className="fas fa-volume-up"></i>
                                                    <span>Listen</span>
                                                </button>
                                            </div>

                                            {/* Learning Note */}
                                            <div className="p-6">
                                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                                    3. Learning Note
                                                </p>
                                                <div className="flex items-start">
                                                    <i className="fas fa-info-circle text-slate-400 mt-1 mr-3"></i>
                                                    <p className="text-slate-600 leading-relaxed text-sm">{feedback.explanation}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default LanguageCoach
