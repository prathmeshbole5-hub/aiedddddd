import React from 'react'
import { BackgroundPaths } from '@/components/ui/background-paths'
import Features from '@/components/Features'
import Translator from '@/components/Translator'
import VoiceAssistantWidget from '@/components/VoiceAssistantWidget'

const Home = () => {
    return (
        <div className="min-h-screen bg-background">
            <BackgroundPaths title="AI Avatar Teacher" />
            <Features />
            <Translator />

            <section className="py-20 bg-gray-50 dark:bg-neutral-900/50">
                <div className="container mx-auto px-6 text-center">
                    <h2 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">Ready to Transform Education?</h2>
                    <div className="flex flex-col md:flex-row gap-6 justify-center">
                        {/* Placeholder for architecture or extra info */}
                    </div>
                </div>
            </section>

            {/* Smart Voice Assistant Widget */}
            <VoiceAssistantWidget />
        </div>
    )
}

export default Home

