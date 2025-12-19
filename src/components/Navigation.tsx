import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from "@/components/ui/button"

const Navigation = () => {
    const [scrolled, setScrolled] = useState(false)
    const location = useLocation()

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const isHome = location.pathname === '/'

    return (
        <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'py-4 bg-white/80 dark:bg-black/80 backdrop-blur-md shadow-sm' : 'py-6 bg-transparent'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-14 items-center">
                    <Link to="/" className="flex items-center space-x-3 cursor-pointer group">
                        <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-sm border border-slate-800 group-hover:scale-105 transition-transform duration-300">
                            <i className="fas fa-graduation-cap text-lg"></i>
                        </div>
                        <span className="text-xl font-bold text-slate-900 tracking-tight group-hover:opacity-80 transition-opacity">
                            AI Avatar <span className="font-light text-slate-600">Teacher</span>
                        </span>
                    </Link>

                    <div className="hidden md:flex space-x-8 items-center">
                        <Link
                            to="/"
                            className={`font-medium transition-colors hover:text-blue-600 ${isHome ? 'text-blue-600' : 'text-gray-600 dark:text-gray-300'}`}
                        >
                            Home
                        </Link>
                        <Link
                            to="/demo"
                            className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-medium transition-colors"
                        >
                            Live Demo
                        </Link>
                        <Link
                            to="/feynman"
                            className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-medium transition-colors"
                        >
                            Feynman Mirror
                        </Link>
                        <Link
                            to="/planner"
                            className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-medium transition-colors"
                        >
                            Lesson Planner
                        </Link>
                        <Link
                            to="/quiz"
                            className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-medium transition-colors"
                        >
                            Quiz Generator
                        </Link>
                        <Link
                            to="/language"
                            className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-medium transition-colors"
                        >
                            Language Coach
                        </Link>
                        <Link
                            to="/analytics"
                            className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-medium transition-colors"
                        >
                            Analytics
                        </Link>
                        <Link
                            to="/debate"
                            className="text-red-500 hover:text-red-700 font-bold transition-all animate-pulse"
                        >
                            <i className="fas fa-fire-alt mr-1"></i>
                            Debate
                        </Link>

                        <Button asChild className="rounded-full px-6 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 border-0 shadow-lg shadow-indigo-500/20">
                            <a href="/#translation-feature">
                                <i className="fas fa-language mr-2"></i>
                                Translate Now
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </nav>
    )
}

export default Navigation
