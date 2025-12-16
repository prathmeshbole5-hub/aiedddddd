import React from 'react'
import FeynmanBoard from '@/components/FeynmanBoard'

const FeynmanPage = () => {
    return (
        <div className="pt-20 min-h-screen bg-gray-50 dark:bg-neutral-950">
            <div className="container mx-auto px-4 py-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-green-500">
                        Feynman Mirror
                    </h1>
                    <p className="text-gray-600 mt-2">Explain a concept and let the AI student evaluate your teaching</p>
                </div>
                <FeynmanBoard />
            </div>
        </div>
    )
}

export default FeynmanPage
