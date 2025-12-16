import React, { useState, useEffect } from 'react'

const EngagementTracker = () => {
    const [attention, setAttention] = useState(85)
    const [interaction, setInteraction] = useState(72)
    const [progress, setProgress] = useState(68)

    useEffect(() => {
        const interval = setInterval(() => {
            setAttention(prev => Math.min(100, Math.max(0, prev + (Math.random() - 0.5) * 10)))
            setInteraction(prev => Math.min(100, Math.max(0, prev + (Math.random() - 0.5) * 10)))
            setProgress(prev => Math.min(100, Math.max(0, prev + (Math.random() - 0.5) * 5)))
        }, 3000)

        return () => clearInterval(interval)
    }, [])

    const getAIResponse = () => {
        if (attention > 80) return "I notice the class is highly engaged! Let's maintain this momentum."
        if (attention > 60) return "I notice the class is engaged! Let me adjust the pace and add some interactive elements."
        return "Attention is dropping. I'm adding more visual elements and interactive questions."
    }

    return (
        <section id="engagement-tracker" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-slate-50 rounded-2xl shadow-sm border border-slate-200 p-8 md:p-12">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white border border-slate-200 mb-6 shadow-sm">
                            <i className="fas fa-eye text-2xl text-slate-900"></i>
                        </div>
                        <h3 className="text-3xl font-bold text-slate-900 mb-4">Smart Engagement Tracker</h3>
                        <p className="text-xl text-slate-600">Watch how our AI adapts to student attention in real-time.</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                        {/* Visualization placeholder */}
                        <div className="bg-slate-900 rounded-2xl p-8 min-h-[300px] flex items-center justify-center relative overflow-hidden group">
                            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px] opacity-20"></div>
                            <div className="text-center text-white relative z-10">
                                <i className="fas fa-users text-6xl mb-6 text-slate-200 group-hover:scale-110 transition-transform duration-500"></i>
                                <p className="text-xl font-bold mb-2">Virtual Classroom</p>
                                <p className="text-sm text-slate-400">Live Engagement Analysis</p>
                            </div>
                        </div>

                        {/* Engagement Metrics */}
                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h4 className="text-lg font-bold text-slate-900 mb-6 flex items-center">
                                    <i className="fas fa-chart-line mr-3 text-slate-500"></i>
                                    Live Metrics
                                </h4>
                                <div className="space-y-6">
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span className="text-sm font-bold text-slate-700">Attention Level</span>
                                            <span className="text-sm font-bold text-slate-900">{Math.round(attention)}%</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-2">
                                            <div
                                                className="bg-slate-900 h-2 rounded-full transition-all duration-500"
                                                style={{ width: `${attention}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span className="text-sm font-bold text-slate-700">Interaction Rate</span>
                                            <span className="text-sm font-bold text-slate-900">{Math.round(interaction)}%</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-2">
                                            <div
                                                className="bg-slate-600 h-2 rounded-full transition-all duration-500"
                                                style={{ width: `${interaction}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span className="text-sm font-bold text-slate-700">Learning Progress</span>
                                            <span className="text-sm font-bold text-slate-900">{Math.round(progress)}%</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-2">
                                            <div
                                                className="bg-slate-400 h-2 rounded-full transition-all duration-500"
                                                style={{ width: `${progress}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-start">
                                <div className="flex-shrink-0 mr-4">
                                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                                        <i className="fas fa-robot text-slate-600"></i>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900 mb-1">AI Response</h4>
                                    <p className="text-sm text-slate-600 leading-relaxed">{getAIResponse()}</p>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h4 className="text-sm font-bold text-slate-900 mb-4">Adaptive Actions</h4>
                                <ul className="space-y-3">
                                    <li className="flex items-center text-sm text-slate-600">
                                        <i className="fas fa-check-circle text-slate-900 mr-3"></i>
                                        Increased visual elements
                                    </li>
                                    <li className="flex items-center text-sm text-slate-600">
                                        <i className="fas fa-check-circle text-slate-900 mr-3"></i>
                                        Added interactive questions
                                    </li>
                                    <li className="flex items-center text-sm text-slate-600">
                                        <i className="fas fa-check-circle text-slate-900 mr-3"></i>
                                        Adjusted speech pace
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default EngagementTracker
