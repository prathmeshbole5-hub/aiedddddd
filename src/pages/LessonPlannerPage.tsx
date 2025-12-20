import React from 'react'
import LessonPlanner from '@/components/LessonPlanner'

const LessonPlannerPage = () => {
    return (
        <div className="pt-16 min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
            <div className="container mx-auto px-4 py-6">
                <LessonPlanner />
            </div>
        </div>
    )
}

export default LessonPlannerPage
