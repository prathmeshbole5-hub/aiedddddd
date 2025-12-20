import React from 'react'
import QuizGenerator from '@/components/QuizGenerator'

const QuizPage = () => {
    return (
        <div className="pt-16 min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
            <div className="container mx-auto px-4 py-6">
                <QuizGenerator />
            </div>
        </div>
    )
}

export default QuizPage
