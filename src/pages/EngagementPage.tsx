import React from 'react'
import EngagementTracker from '@/components/EngagementTracker'

const EngagementPage = () => {
    return (
        <div className="pt-20 min-h-screen bg-gray-50 dark:bg-neutral-950">
            <div className="container mx-auto px-4 py-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-blue-500">
                        Real-time Engagement Analytics
                    </h1>
                </div>
                <EngagementTracker />
            </div>
        </div>
    )
}

export default EngagementPage
