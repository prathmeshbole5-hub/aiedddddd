import React from 'react'
import LanguageCoach from '@/components/LanguageCoach'
import Translator from '@/components/Translator'

const LanguagePage = () => {
    return (
        <div className="pt-20 min-h-screen bg-gray-50 dark:bg-neutral-950">
            <div className="container mx-auto px-4 py-8 space-y-12">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-pink-500">
                        Multilingual Language Coach
                    </h1>
                    <p className="text-gray-600 mt-2">Master pronunciation and translation with AI feedback</p>
                </div>
                <LanguageCoach />
                <Translator />
            </div>
        </div>
    )
}

export default LanguagePage
