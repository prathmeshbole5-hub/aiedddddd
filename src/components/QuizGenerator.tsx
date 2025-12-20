import React, { useState, useEffect } from 'react'
import { INDIAN_LANGUAGES } from '../data/languages.js'
import { getTopicsForGradeAndSubject } from '../data/ncertIndex.js'
import VoiceInputButton from './ui/VoiceInputButton'
import { useQuizStore } from '../state/quizStore.js'
import { useGamificationStore } from '../state/gamificationStore'

const QuizGenerator = () => {
    // Persistent State
    const quizClass = useQuizStore((state: any) => state.quizClass);
    const quizLanguage = useQuizStore((state: any) => state.quizLanguage);
    const subject = useQuizStore((state: any) => state.subject);
    const topic = useQuizStore((state: any) => state.topic);
    const numberOfQuestions = useQuizStore((state: any) => state.numberOfQuestions);
    const quizData = useQuizStore((state: any) => state.quizData);
    const revealedAnswers = useQuizStore((state: any) => state.revealedAnswers);
    const correctAnswers = useQuizStore((state: any) => state.correctAnswers);

    // Actions
    const setQuizClass = useQuizStore((state: any) => state.setQuizClass);
    const setQuizLanguage = useQuizStore((state: any) => state.setQuizLanguage);
    const setSubject = useQuizStore((state: any) => state.setSubject);
    const setTopic = useQuizStore((state: any) => state.setTopic);
    const setNumberOfQuestions = useQuizStore((state: any) => state.setNumberOfQuestions);
    const setQuizData = useQuizStore((state: any) => state.setQuizData);
    const setRevealedAnswer = useQuizStore((state: any) => state.setRevealedAnswer);
    const resetQuiz = useQuizStore((state: any) => state.resetQuiz);

    // Gamification
    const { addXP } = useGamificationStore();
    console.log("QuizGenerator: Gamification store hooked");

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [debugMsg, setDebugMsg] = useState('Debug: Ready'); // Temporary Debug State

    const grades = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']

    // Get available topics based on class and subject
    const availableTopics = getTopicsForGradeAndSubject(quizClass, subject)

    // Clear topic when class or subject changes -- logic removed to support persistence as requested (user must manually clear or just change topic)
    /* useEffect(() => {
        setTopic('')
    }, [quizClass, subject]) */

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
                    topic: topic,
                    numberOfQuestions: parseInt(numberOfQuestions.toString())
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate quiz')
            }

            setQuizData(data)
            
            // Clear previous quiz answers when new quiz is loaded
            // This prevents old answered questions from showing in new quiz
            const quizStore = useQuizStore.getState();
            quizStore.revealedAnswers = {};
            quizStore.correctAnswers = {};
            
            setLoading(false)
        } catch (error) {
            console.error('Quiz generation error:', error)
            setError(error.message || 'Error generating quiz. Please try again.')
            setLoading(false)
        }
    }

    return (
        <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 mb-12 overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-500/5 to-red-500/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-br from-slate-500/5 to-slate-700/5 rounded-full blur-3xl"></div>
            
            <div className="relative text-center mb-10">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl mx-auto mb-4 shadow-lg shadow-orange-500/25 hover:scale-105 transition-transform duration-300">
                    <i className="fas fa-clipboard-check text-xl text-white"></i>
                </div>
                <h3 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent mb-2">AI Quiz Generator</h3>
                <p className="text-slate-600 dark:text-slate-400 font-medium">Generate customized quizzes on any topic instantly ✨</p>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                            <i className="fas fa-graduation-cap text-xs text-orange-500"></i>
                            Class Level
                        </label>
                        <div className="relative">
                            <select
                                value={quizClass}
                                onChange={(e) => setQuizClass(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white appearance-none focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium hover:border-slate-300 dark:hover:border-slate-600"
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
                        <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                            <i className="fas fa-language text-xs text-orange-500"></i>
                            Language
                        </label>
                        <div className="relative">
                            <select
                                value={quizLanguage}
                                onChange={(e) => setQuizLanguage(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white appearance-none focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium hover:border-slate-300 dark:hover:border-slate-600"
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
                        <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                            <i className="fas fa-book text-xs text-orange-500"></i>
                            Subject
                        </label>
                        <div className="relative">
                            <select
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white appearance-none focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium hover:border-slate-300 dark:hover:border-slate-600"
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
                        <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                            <i className="fas fa-lightbulb text-xs text-orange-500"></i>
                            Topic
                        </label>
                        <div className="relative">
                            <input
                                list="quiz-topics"
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder={!quizClass || !subject ? "Select class and subject first" : "Search or type any topic..."}
                                disabled={!quizClass || !subject}
                                className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 pr-12 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:border-slate-300 dark:hover:border-slate-600"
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

                    <div className="mt-6">
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Number of Questions</label>
                        <input
                            type="number"
                            min="1"
                            max="20"
                            value={numberOfQuestions}
                            onChange={(e) => setNumberOfQuestions(Math.max(1, Math.min(20, parseInt(e.target.value) || 5)))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                        />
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

                            {/* Reset Button */}
                            <div className="flex justify-end mb-2">
                                {/* Reset / Finish Button */}
                                <div className="flex justify-end mb-2">
                                    <button
                                        onClick={async () => {
                                            if (window.confirm("Are you sure you want to finish this quiz and claim your XP?")) {
                                                // Calculate Score
                                                const score = Object.values(correctAnswers).filter(val => val === true).length * 10;

                                                if (score > 0) {
                                                    setDebugMsg(`Debug: Finishing... Adding ${score} XP`);
                                                    await addXP(score, 'quiz');
                                                    alert(`Quiz Finished! You earned ${score} XP! 🏆`);
                                                } else {
                                                    setDebugMsg("Debug: Finished with 0 XP");
                                                }

                                                resetQuiz();
                                                setDebugMsg("Debug: Quiz Reset. Ready for new one.");
                                            }
                                        }}
                                        className="text-sm text-white bg-green-600 hover:bg-green-700 font-medium flex items-center px-4 py-2 rounded-lg shadow-sm transition-all"
                                    >
                                        <i className="fas fa-check-circle mr-2"></i> Finish & Claim XP
                                    </button>
                                </div>
                            </div>

                            {quizData.questions && quizData.questions.map((q, index) => {
                                const isRevealed = revealedAnswers[index] !== undefined;
                                const userAnswer = revealedAnswers[index];
                                const isCorrect = correctAnswers[index];

                                return (
                                    <div key={index} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
                                        <p className="font-semibold text-slate-900 mb-4 text-lg">
                                            <span className="text-slate-400 mr-2">{index + 1}.</span>
                                            {q.question}
                                        </p>
                                        <div className="space-y-3 pl-2">
                                            {q.options && q.options.map((option, optIndex) => {
                                                const optionLabel = String.fromCharCode(65 + optIndex);
                                                // Determine styling based on state
                                                let optionClass = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                                                
                                                // Normalize answer for comparison - trim and lowercase
                                                const normalizedAnswer = q.answer?.trim().toLowerCase() || '';
                                                const normalizedOption = option?.trim().toLowerCase() || '';
                                                const isCorrectOption = normalizedOption === normalizedAnswer || 
                                                                       optionLabel === q.answer?.trim().toUpperCase();
                                                
                                                if (isRevealed) {
                                                    if (isCorrectOption) {
                                                        optionClass = "bg-green-100 border-green-300 text-green-800 font-medium";
                                                    } else if (userAnswer === option && !isCorrect) {
                                                        optionClass = "bg-red-100 border-red-300 text-red-800";
                                                    } else {
                                                        optionClass = "opacity-50";
                                                    }
                                                }

                                                return (
                                                    <button
                                                        key={optIndex}
                                                        disabled={isRevealed}
                                                        onClick={() => {
                                                            const correct = isCorrectOption;

                                                            setDebugMsg("Debug: Selected. Click 'Finish' to claim XP.");

                                                            // Update state LAST so we don't trigger re-render race conditions before logging (though logically synchronous)
                                                            setRevealedAnswer(index, option, correct);
                                                        }}
                                                        className={`w-full flex items-center p-3 rounded-lg border transition-all text-left ${optionClass}`}
                                                    >
                                                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3 ${isRevealed && isCorrectOption ? "bg-green-500 text-white" : "bg-white border shadow-sm"}`}>
                                                            {optionLabel}
                                                        </span>
                                                        <span>{option}</span>
                                                        {isRevealed && isCorrectOption && (
                                                            <i className="fas fa-check-circle ml-auto text-green-600"></i>
                                                        )}
                                                        {isRevealed && userAnswer === option && !isCorrect && (
                                                            <i className="fas fa-times-circle ml-auto text-red-600"></i>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {isRevealed && (
                                            <div className={`mt-4 pt-3 border-t flex items-center text-sm animate-fade-in ${isCorrect ? 'border-green-100' : 'border-red-100'}`}>
                                                <span className={`font-bold px-3 py-1 rounded-full ${isCorrect ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
                                                    {isCorrect ? 'Correct!' : `Incorrect. The answer is ${q.answer}`}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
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

                {/* DEBUG PANEL */}
                <div className="md:col-span-2 bg-black text-green-400 p-4 rounded-xl font-mono text-xs mt-4">
                    {debugMsg}
                </div>
            </div>
        </div>
    )
}

export default QuizGenerator
