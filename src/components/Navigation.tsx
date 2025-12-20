import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from "@/components/ui/button"

const Navigation = () => {
    const [scrolled, setScrolled] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const location = useLocation()

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const isActive = (path: string) => location.pathname === path

    const navLinks = [
        { path: '/', label: 'Home', icon: 'fa-home' },
        { path: '/demo', label: 'Demo', icon: 'fa-play-circle' },
        { path: '/feynman', label: 'Feynman', icon: 'fa-brain' },
        { path: '/planner', label: 'Planner', icon: 'fa-calendar-alt' },
        { path: '/quiz', label: 'Quiz', icon: 'fa-clipboard-check' },
        { path: '/language', label: 'Language', icon: 'fa-comments' },
        { path: '/analytics', label: 'Analytics', icon: 'fa-chart-line' },
    ]

    return (
        <nav className={`fixed w-full top-0 z-50 transition-all duration-500 ${
            scrolled 
                ? 'py-2.5 bg-white/70 dark:bg-slate-950/70 backdrop-blur-3xl shadow-2xl shadow-slate-900/5 dark:shadow-black/30 border-b border-slate-300/50 dark:border-slate-700/50' 
                : 'py-4 bg-gradient-to-b from-white/50 via-white/30 to-transparent dark:from-slate-950/50 dark:via-slate-950/30 backdrop-blur-2xl'
        }`}>
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-3 group relative">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900 dark:from-slate-400 dark:to-slate-200 rounded-2xl blur-md opacity-30 group-hover:opacity-70 group-hover:blur-lg transition-all duration-300"></div>
                            <div className="relative bg-gradient-to-br from-slate-800 to-slate-950 dark:from-slate-100 dark:to-white text-white dark:text-slate-900 p-3 rounded-2xl shadow-2xl shadow-slate-900/20 dark:shadow-slate-100/10 group-hover:shadow-slate-900/50 dark:group-hover:shadow-slate-100/30 group-hover:scale-110 transition-all duration-300">
                                <i className="fas fa-graduation-cap text-xl group-hover:scale-110 transition-transform duration-300"></i>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                                AI Avatar Teacher
                            </span>
                            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tracking-[0.15em] uppercase">
                                Intelligent Learning
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center space-x-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`relative px-4 py-2.5 rounded-xl font-bold text-[13px] whitespace-nowrap transition-all duration-300 group ${
                                    isActive(link.path)
                                        ? 'text-slate-800 dark:text-slate-100'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                }`}
                            >
                                <span className="flex items-center space-x-2.5 group-hover:scale-105 transition-transform duration-300">
                                    <i className={`fas ${link.icon} text-[11px] group-hover:scale-110 transition-transform duration-300 ${isActive(link.path) ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'}`}></i>
                                    <span className="tracking-wide">{link.label}</span>
                                </span>
                                {isActive(link.path) && (
                                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-slate-700 via-slate-900 to-slate-800 dark:from-slate-300 dark:via-white dark:to-slate-400 rounded-full shadow-lg shadow-slate-900/30 dark:shadow-white/20"></div>
                                )}
                                <div className={`absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 -z-10 shadow-lg group-hover:shadow-slate-500/20 dark:group-hover:shadow-slate-700/30 ${
                                    isActive(link.path) 
                                        ? 'bg-slate-100 dark:bg-slate-800/60' 
                                        : 'bg-slate-50 dark:bg-slate-800/40'
                                }`}></div>
                            </Link>
                        ))}

                        {/* Debate (Special) */}
                        <Link
                            to="/debate"
                            className="relative px-4 py-2.5 rounded-xl font-extrabold text-[13px] whitespace-nowrap transition-all duration-300 group overflow-hidden ml-1 hover:scale-105 hover:shadow-lg hover:shadow-orange-500/20 dark:hover:shadow-amber-500/20"
                        >
                            <span className="relative z-10 flex items-center space-x-2.5 group-hover:scale-105 transition-transform duration-300">
                                <i className="fas fa-fire-alt text-[11px] text-orange-500 dark:text-amber-400 animate-pulse group-hover:scale-125 transition-transform duration-300"></i>
                                <span className="bg-gradient-to-r from-orange-600 via-red-500 to-rose-600 dark:from-amber-400 dark:via-orange-400 dark:to-red-400 bg-clip-text text-transparent tracking-wide">
                                    Debate
                                </span>
                            </span>
                            <div className="absolute inset-0 bg-gradient-to-r from-orange-50/80 via-red-50/70 to-rose-50/80 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-red-950/40 opacity-50 group-hover:opacity-100 transition-all duration-300 rounded-xl group-hover:scale-105"></div>
                        </Link>

                        {/* CTA Button */}
                        <div className="ml-6 pl-6 border-l-2 border-slate-200 dark:border-slate-700">
                            <Button 
                                onClick={() => {
                                    if (location.pathname === '/') {
                                        // On home page, scroll to section
                                        document.getElementById('translation-feature')?.scrollIntoView({ behavior: 'smooth' })
                                    } else if (location.pathname === '/language') {
                                        // On language page, scroll to section
                                        document.getElementById('translation-feature')?.scrollIntoView({ behavior: 'smooth' })
                                    } else {
                                        // On other pages, navigate to home page with hash
                                        window.location.href = '/#translation-feature'
                                    }
                                }}
                                className="relative rounded-full px-6 py-2.5 bg-gradient-to-r from-slate-800 via-slate-900 to-black dark:from-slate-200 dark:via-white dark:to-slate-100 hover:from-slate-900 hover:via-black hover:to-slate-800 dark:hover:from-white dark:hover:via-slate-50 dark:hover:to-slate-200 text-white dark:text-slate-900 font-bold text-[13px] shadow-2xl shadow-slate-900/30 dark:shadow-white/20 hover:shadow-3xl hover:shadow-slate-900/60 dark:hover:shadow-white/40 border-0 transition-all duration-300 hover:scale-[1.08] hover:-translate-y-0.5 whitespace-nowrap overflow-hidden group cursor-pointer"
                            >
                                <span className="flex items-center space-x-2.5">
                                    <i className="fas fa-language text-sm"></i>
                                    <span className="tracking-wide">Translate</span>
                                    <i className="fas fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform duration-300"></i>
                                </span>
                            </Button>
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="lg:hidden p-2.5 rounded-xl text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all duration-200 border border-slate-200 dark:border-slate-700 hover:scale-105 hover:shadow-lg hover:shadow-slate-500/20 dark:hover:shadow-slate-700/30"
                    >
                        <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'} text-lg`}></i>
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="lg:hidden mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 animate-in slide-in-from-top-2 duration-300">
                        <div className="flex flex-col space-y-1.5">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center space-x-3 ${
                                        isActive(link.path)
                                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-700'
                                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.98]'
                                    }`}
                                >
                                    <i className={`fas ${link.icon} text-xs w-4 ${isActive(link.path) ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}></i>
                                    <span>{link.label}</span>
                                </Link>
                            ))}
                            <Link
                                to="/debate"
                                onClick={() => setMobileMenuOpen(false)}
                                className="px-4 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-orange-50/80 via-red-50/70 to-rose-50/80 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-red-950/40 hover:from-orange-100/90 hover:via-red-100/80 hover:to-rose-100/90 dark:hover:from-amber-950/60 dark:hover:via-orange-950/50 dark:hover:to-red-950/60 transition-all duration-200 flex items-center space-x-3 active:scale-[0.98] border border-orange-200/50 dark:border-orange-900/30"
                            >
                                <i className="fas fa-fire-alt text-xs w-4 text-orange-500 dark:text-amber-400 animate-pulse"></i>
                                <span className="bg-gradient-to-r from-orange-600 via-red-500 to-rose-600 dark:from-amber-400 dark:via-orange-400 dark:to-red-400 bg-clip-text text-transparent">
                                    Debate Arena
                                </span>
                            </Link>
                            <Button 
                                asChild 
                                className="mt-3 rounded-full bg-gradient-to-r from-slate-800 via-slate-900 to-black dark:from-slate-200 dark:via-white dark:to-slate-100 hover:from-slate-900 hover:via-black hover:to-slate-800 dark:hover:from-white dark:hover:via-slate-50 dark:hover:to-slate-200 text-white dark:text-slate-900 font-bold shadow-2xl shadow-slate-900/30 dark:shadow-white/20 active:scale-[0.97] transition-all"
                            >
                                <a href="/#translation-feature" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center space-x-2.5 py-3">
                                    <i className="fas fa-language"></i>
                                    <span>Translate Now</span>
                                    <i className="fas fa-arrow-right text-xs"></i>
                                </a>
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    )
}

export default Navigation
