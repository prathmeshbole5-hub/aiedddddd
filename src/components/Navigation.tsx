import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'

const Navigation = () => {
    const [scrolled, setScrolled] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const location = useLocation()

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const isActive = (path: string) => location.pathname === path

    const navLinks = [
        { path: '/',          label: 'Home',      icon: '🏠' },
        { path: '/demo',      label: 'Demo',       icon: '🎬' },
        { path: '/feynman',   label: 'Feynman',    icon: '🧠' },
        { path: '/planner',   label: 'Planner',    icon: '📅' },
        { path: '/quiz',      label: 'Quiz',       icon: '✅' },
        { path: '/language',  label: 'Language',   icon: '💬' },
        { path: '/analytics', label: 'Analytics',  icon: '📊' },
    ]

    return (
        <nav
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                zIndex: 9999,
                transition: 'all 0.4s ease',
                padding: scrolled ? '10px 0' : '16px 0',
                background: scrolled
                    ? 'rgba(11,13,23,0.92)'
                    : 'rgba(11,13,23,0.6)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                borderBottom: scrolled
                    ? '1px solid rgba(255,255,255,0.07)'
                    : '1px solid transparent',
                boxShadow: scrolled ? '0 4px 32px rgba(0,0,0,0.4)' : 'none',
            }}
        >
            <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

                {/* Logo */}
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
                    <div style={{
                        width: 42, height: 42,
                        borderRadius: 12,
                        background: 'linear-gradient(135deg, #6C63FF, #C471ED)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 20,
                        boxShadow: '0 0 20px rgba(108,99,255,0.5)',
                        flexShrink: 0,
                    }}>
                        🎓
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                        <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: 16, color: '#F0F2FF', letterSpacing: '-0.01em' }}>
                            VidyaAI
                        </span>
                        <span style={{ fontSize: 9.5, fontWeight: 700, color: '#6C63FF', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                            AI Teacher
                        </span>
                    </div>
                </Link>

                {/* Desktop Nav Links */}
                <div className="hidden lg:flex" style={{ alignItems: 'center', gap: 4 }}>
                    {navLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 6,
                                padding: '7px 14px',
                                borderRadius: 10,
                                fontSize: 13.5,
                                fontWeight: 600,
                                color: isActive(link.path) ? '#F0F2FF' : '#8B9CB8',
                                background: isActive(link.path) ? 'rgba(108,99,255,0.18)' : 'transparent',
                                border: isActive(link.path) ? '1px solid rgba(108,99,255,0.3)' : '1px solid transparent',
                                transition: 'all 0.22s',
                                textDecoration: 'none',
                                whiteSpace: 'nowrap',
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive(link.path)) {
                                    (e.currentTarget as HTMLElement).style.color = '#F0F2FF'
                                    ;(e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive(link.path)) {
                                    (e.currentTarget as HTMLElement).style.color = '#8B9CB8'
                                    ;(e.currentTarget as HTMLElement).style.background = 'transparent'
                                }
                            }}
                        >
                            <span style={{ fontSize: 13 }}>{link.icon}</span>
                            {link.label}
                        </Link>
                    ))}

                    {/* Debate — special */}
                    <Link
                        to="/debate"
                        style={{
                            display: 'flex', alignItems: 'center', gap: 6,
                            padding: '7px 14px',
                            borderRadius: 10,
                            fontSize: 13.5,
                            fontWeight: 700,
                            background: 'linear-gradient(135deg, rgba(255,101,132,0.15), rgba(255,165,50,0.12))',
                            border: '1px solid rgba(255,101,132,0.25)',
                            color: '#FF8FA3',
                            textDecoration: 'none',
                            transition: 'all 0.22s',
                        }}
                    >
                        <span>🔥</span>
                        Debate
                    </Link>

                    {/* CTA */}
                    <Link
                        to="/demo"
                        className="btn-primary"
                        style={{ marginLeft: 16, fontSize: 13.5, padding: '9px 22px', borderRadius: 10 }}
                    >
                        <span>▶</span> Start Learning
                    </Link>
                </div>

                {/* Mobile Toggle */}
                <button
                    className="lg:hidden"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    style={{
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 10,
                        color: '#F0F2FF',
                        width: 42, height: 42,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: 18,
                        transition: 'all 0.2s',
                    }}
                >
                    {mobileMenuOpen ? '✕' : '☰'}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div style={{
                    background: 'rgba(11,13,23,0.98)',
                    borderTop: '1px solid rgba(255,255,255,0.07)',
                    padding: '16px 24px 24px',
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {[...navLinks, { path: '/debate', label: 'Debate Arena', icon: '🔥' }].map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                onClick={() => setMobileMenuOpen(false)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 10,
                                    padding: '12px 16px',
                                    borderRadius: 12,
                                    fontSize: 14, fontWeight: 600,
                                    color: isActive(link.path) ? '#F0F2FF' : '#8B9CB8',
                                    background: isActive(link.path) ? 'rgba(108,99,255,0.15)' : 'transparent',
                                    textDecoration: 'none',
                                    transition: 'all 0.2s',
                                }}
                            >
                                <span>{link.icon}</span>
                                {link.label}
                            </Link>
                        ))}
                        <Link
                            to="/demo"
                            onClick={() => setMobileMenuOpen(false)}
                            className="btn-primary"
                            style={{ marginTop: 12, justifyContent: 'center' }}
                        >
                            ▶ Start Learning
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    )
}

export default Navigation
