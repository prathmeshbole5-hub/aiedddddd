import React, { useState, useEffect } from 'react'
import { INDIAN_LANGUAGES } from '../data/languages.js'
import { getTopicsForGradeAndSubject } from '../data/ncertIndex.js'
import VoiceInputButton from './ui/VoiceInputButton'

const QuizGenerator = () => {
    const [quizClass, setQuizClass] = useState('')
    const [quizLanguage, setQuizLanguage] = useState('English')
    const [subject, setSubject] = useState('mathematics')
    const [topic, setTopic] = useState('')
    const [quizData, setQuizData] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const grades = ['1', '2', '3', '4', '5', '6', '7', '8']

    // Get available topics based on class and subject
    const availableTopics = getTopicsForGradeAndSubject(quizClass, subject)

    // Clear topic when class or subject changes
    useEffect(() => {
        setTopic('')
    }, [quizClass, subject])

    const generateQuiz = async () => {
        if (!quizClass || !topic) {
            alert('Please fill in class and topic')
            return
        }

        setLoading(true)
        setError('')
        setQuizData(null)

        try {
            const response = await fetch('/api/quiz', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    studentClass: quizClass,
                    language: quizLanguage,
                    subject: subject,
                    topic: topic
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate quiz')
            }

            setQuizData(data)
            setLoading(false)
        } catch (error) {
            console.error('Quiz generation error:', error)
            setError(error.message || 'Error generating quiz. Please try again.')
            setLoading(false)
        }
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 mb-12">
            <div className="text-center mb-10">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-file-alt text-2xl text-slate-900"></i>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">AI Quiz Generator</h3>
                <p className="text-slate-600">Generate a quiz on any topic instantly.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Class Level</label>
                        <div className="relative">
                            <select
                                value={quizClass}
                                onChange={(e) => setQuizClass(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                            >
                                <option value="">Select a class</option>
                                {grades.map((grade) => (
                                    <option key={grade} value={grade}>
                                        Class {grade}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                                <i className="fas fa-chevron-down text-xs"></i>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Language</label>
                        <div className="relative">
                            <select
                                value={quizLanguage}
                                onChange={(e) => setQuizLanguage(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                            >
                                {INDIAN_LANGUAGES.map((lang) => (
                                    <option key={lang.code} value={lang.name}>
                                        {lang.name}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                                <i className="fas fa-chevron-down text-xs"></i>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
                        <div className="relative">
                            <select
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                            >
                                <option value="mathematics">Mathematics</option>
                                <option value="science">Science</option>
                                <option value="english">English</option>
                                <option value="social-studies">Social Studies</option>
                                <option value="history">History</option>
                                <option value="geography">Geography</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                                <i className="fas fa-chevron-down text-xs"></i>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Topic</label>
                        <div className="relative">
                            <input
                                list="quiz-topics"
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder={!quizClass || !subject ? "Select class and subject first" : "Search or type any topic..."}
                                disabled={!quizClass || !subject}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 pr-12 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                            <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                <VoiceInputButton
                                    onTranscript={(text) => setTopic((prev) => prev ? `${prev} ${text}` : text)}
                                    language="en-US"
                                />
                            </div>
                            <datalist id="quiz-topics">
                                {availableTopics.map((chapter, index) => (
                                    <option key={index} value={chapter} />
                                ))}
                            </datalist>
                        </div>
                    </div>

                    <button
                        onClick={generateQuiz}
                        disabled={loading}
                        className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:translate-y-px mt-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                        {loading ? (
                            <>
                                <i className="fas fa-spinner fa-spin"></i><span>Generating...</span>
                            </>
                        ) : (
                            <>
                                <i className="fas fa-magic"></i><span>Generate Quiz</span>
                            </>
                        )}
                    </button>

                    {error && (
                        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100 flex items-center">
                            <i className="fas fa-exclamation-circle mr-2"></i> {error}
                        </div>
                    )}
                </div>

                <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 min-h-[500px] h-full overflow-y-auto max-h-[600px]">
                    {quizData ? (
                        <div className="space-y-8">
                            <div className="border-b border-slate-200 pb-4 mb-4">
                                <h4 className="text-xl font-bold text-slate-900">
                                    {quizData.title || `Quiz on ${topic}`}
                                </h4>
                                <p className="text-sm text-slate-500 mt-1">Review the questions below</p>
                            </div>

                            {quizData.questions && quizData.questions.map((q, index) => (
                                <div key={index} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                                    <p className="font-semibold text-slate-900 mb-4 text-lg">
                                        <span className="text-slate-400 mr-2">{index + 1}.</span>
                                        {q.question}
                                    </p>
                                    <div className="space-y-3 pl-2">
                                        {q.options && q.options.map((option, optIndex) => (
                                            <div key={optIndex} className="flex items-center group">
                                                <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-sm font-bold mr-3 group-hover:bg-slate-200 transition-colors">
                                                    {String.fromCharCode(65 + optIndex)}
                                                </span>
                                                <span className="text-slate-700 group-hover:text-slate-900 transition-colors">{option}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-slate-50 flex items-center text-sm">
                                        <span className="font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                                            Answer: {q.answer}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm">
                                <i className="fas fa-clipboard-list text-3xl opacity-20"></i>
                            </div>
                            <p className="font-medium">Your generated quiz will appear here</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default QuizGenerator
