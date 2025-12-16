import React from 'react'
import QuizGenerator from '@/components/QuizGenerator'

const QuizPage = () => {
    return (
        <div className="pt-20 min-h-screen bg-gray-50 dark:bg-neutral-950">
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-4xl font-bold text-center mb-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                    AI Quiz Generator
                </h1>
                <QuizGenerator />
            </div>
        </div>
    )
}

export default QuizPage
