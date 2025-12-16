import React from 'react'
import LessonPlanner from '@/components/LessonPlanner'

const LessonPlannerPage = () => {
    return (
        <div className="pt-20 min-h-screen bg-gray-50 dark:bg-neutral-950">
            <div className="container mx-auto px-4 py-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500">
                        AI Lesson Planner
                    </h1>
                    <p className="text-gray-600 mt-2">Generate comprehensive lesson plans instantly with AI</p>
                </div>
                <LessonPlanner />
            </div>
        </div>
    )
}

export default LessonPlannerPage
