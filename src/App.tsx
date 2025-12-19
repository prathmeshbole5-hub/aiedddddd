import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navigation from '@/components/Navigation'
import Home from '@/pages/Home'
import AvatarDemoPage from '@/pages/AvatarDemoPage'
import QuizPage from '@/pages/QuizPage'
import LanguagePage from '@/pages/LanguagePage'
import EngagementPage from '@/pages/EngagementPage'
import FeynmanPage from '@/pages/FeynmanPage'
import LessonPlannerPage from '@/pages/LessonPlannerPage'
import DebateArena from '@/components/DebateArena'
import AnalyticsDashboard from '@/components/AnalyticsDashboard'

const App = () => {
    return (
        <Router>
            <Navigation />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/demo" element={<AvatarDemoPage />} />
                <Route path="/feynman" element={<FeynmanPage />} />
                <Route path="/planner" element={<LessonPlannerPage />} />
                <Route path="/quiz" element={<QuizPage />} />
                <Route path="/language" element={<LanguagePage />} />
                <Route path="/analytics" element={<AnalyticsDashboard />} />
                <Route path="/debate" element={<DebateArena />} />
            </Routes>
        </Router>
    )
}

export default App
