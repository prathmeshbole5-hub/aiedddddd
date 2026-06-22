import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

const Hero = () => {
    const orbitRef = useRef<HTMLDivElement>(null)

    const stats = [
        { value: '10K+', label: 'Students', icon: '👩‍🎓' },
        { value: '22+',  label: 'Languages', icon: '🌐' },
        { value: '98%',  label: 'Satisfaction', icon: '⭐' },
        { value: '24/7', label: 'Available', icon: '🕐' },
    ]

    const orbitItems = [
        { emoji: '📚', label: 'Study', angle: 0,   delay: '0s',   r: 140 },
        { emoji: '🎙️', label: 'Voice', angle: 90,  delay: '0s',   r: 140 },
        { emoji: '🧩', label: 'Quiz',  angle: 180, delay: '0s',   r: 140 },
        { emoji: '🌐', label: 'Lang',  angle: 270, delay: '0s',   r: 140 },
    ]

    return (
        <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden', paddingTop: 90 }}>

            {/* Ambient glow blobs */}
            <div style={{ position: 'absolute', top: '10%', right: '5%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(108,99,255,0.18) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
            <div style={{ position: 'absolute', bottom: '5%', left: '0%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,101,132,0.12) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
            <div style={{ position: 'absolute', top: '50%', left: '40%', width: 600, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(67,233,123,0.07) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

            <div style={{ maxWidth: 1320, margin: '0 auto', padding: '80px 24px', width: '100%', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }} className="hero-grid">

                    {/* LEFT — Text */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                        {/* Badge */}
                        <div className="animate-fade-up" style={{ opacity: 0 }}>
                            <span className="badge badge-purple">
                                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#6C63FF', display: 'inline-block', boxShadow: '0 0 6px #6C63FF' }} />
                                🚀 AI-Powered Education Platform
                            </span>
                        </div>

                        {/* Heading */}
                        <div className="animate-fade-up delay-100" style={{ opacity: 0 }}>
                            <h1 style={{ fontSize: 'clamp(40px, 5vw, 66px)', fontWeight: 900, lineHeight: 1.05, letterSpacing: '-0.03em', color: '#F0F2FF', marginBottom: 6 }}>
                                Your Personal
                            </h1>
                            <h1 style={{ fontSize: 'clamp(40px, 5vw, 66px)', fontWeight: 900, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
                                <span className="grad-text">AI Teacher</span>
                            </h1>
                            <h1 style={{ fontSize: 'clamp(40px, 5vw, 66px)', fontWeight: 900, lineHeight: 1.05, letterSpacing: '-0.03em', color: '#F0F2FF' }}>
                                Available 24/7
                            </h1>
                        </div>

                        {/* Subtext */}
                        <p className="animate-fade-up delay-200" style={{ opacity: 0, fontSize: 18, lineHeight: 1.7, color: '#8B9CB8', maxWidth: 520 }}>
                            Experience the future of learning with our 3D AI Avatar. Personalized lessons in <strong style={{ color: '#A89FFF' }}>22 Indian languages</strong>, real-time doubt solving, and adaptive curriculum — designed for every student.
                        </p>

                        {/* CTA Buttons */}
                        <div className="animate-fade-up delay-300" style={{ opacity: 0, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
                            <Link to="/demo" className="btn-primary">
                                <span>▶</span> Start Learning Free
                            </Link>
                            <Link to="/quiz" className="btn-secondary">
                                <span>🎯</span> Try a Quiz
                            </Link>
                        </div>

                        {/* Stats Row */}
                        <div className="animate-fade-up delay-400" style={{ opacity: 0, display: 'flex', gap: 28, flexWrap: 'wrap', paddingTop: 8 }}>
                            {stats.map((s,i) => (
                                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, fontWeight: 800, color: '#F0F2FF', lineHeight: 1 }}>
                                        {s.emoji} {s.value}
                                    </span>
                                    <span style={{ fontSize: 12, color: '#8B9CB8', fontWeight: 500 }}>{s.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* RIGHT — Visual */}
                    <div className="hidden lg:flex" style={{ justifyContent: 'center', alignItems: 'center', position: 'relative', minHeight: 500 }}>

                        {/* Outer rotating ring */}
                        <div style={{
                            position: 'absolute',
                            width: 340, height: 340,
                            borderRadius: '50%',
                            border: '1px dashed rgba(108,99,255,0.2)',
                            animation: 'spin-slow 20s linear infinite',
                        }} />
                        <div style={{
                            position: 'absolute',
                            width: 420, height: 420,
                            borderRadius: '50%',
                            border: '1px dashed rgba(108,99,255,0.08)',
                            animation: 'spin-slow 35s linear infinite reverse',
                        }} />

                        {/* Core Avatar Orb */}
                        <div className="animate-pulse-glow" style={{
                            width: 200, height: 200,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #1a1a2e, #6C63FF 40%, #C471ED)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 80,
                            boxShadow: '0 0 60px rgba(108,99,255,0.5), 0 0 120px rgba(108,99,255,0.2), inset 0 0 40px rgba(255,255,255,0.05)',
                            position: 'relative',
                            zIndex: 2,
                            border: '2px solid rgba(108,99,255,0.4)',
                        }}>
                            🤖
                        </div>

                        {/* Orbiting feature dots */}
                        {orbitItems.map((item, i) => {
                            const rad = (item.angle * Math.PI) / 180
                            const x = Math.cos(rad) * item.r
                            const y = Math.sin(rad) * item.r
                            return (
                                <div
                                    key={i}
                                    className="animate-float"
                                    style={{
                                        position: 'absolute',
                                        left: '50%',
                                        top: '50%',
                                        marginLeft: x - 30,
                                        marginTop: y - 30,
                                        width: 60, height: 60,
                                        borderRadius: 16,
                                        background: 'rgba(17,20,34,0.95)',
                                        border: '1px solid rgba(108,99,255,0.25)',
                                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                        fontSize: 22,
                                        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                                        zIndex: 3,
                                        animationDelay: `${i * 0.8}s`,
                                        backdropFilter: 'blur(12px)',
                                    }}
                                >
                                    {item.emoji}
                                    <span style={{ fontSize: 8, color: '#8B9CB8', marginTop: 2, fontWeight: 600 }}>{item.label}</span>
                                </div>
                            )
                        })}

                        {/* Floating info cards */}
                        <div className="glass animate-float delay-300" style={{
                            position: 'absolute', top: 30, right: -20,
                            padding: '12px 18px',
                            display: 'flex', alignItems: 'center', gap: 10,
                            minWidth: 180,
                            zIndex: 4,
                        }}>
                            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(67,233,123,0.2)', border: '1px solid rgba(67,233,123,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>✅</div>
                            <div>
                                <div style={{ fontSize: 11, color: '#8B9CB8', marginBottom: 2 }}>Pronunciation</div>
                                <div style={{ fontSize: 14, fontWeight: 700, color: '#43E97B' }}>98% Accurate</div>
                            </div>
                        </div>

                        <div className="glass animate-float delay-700" style={{
                            position: 'absolute', bottom: 50, left: -30,
                            padding: '12px 18px',
                            display: 'flex', alignItems: 'center', gap: 10,
                            minWidth: 175,
                            zIndex: 4,
                        }}>
                            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(108,99,255,0.2)', border: '1px solid rgba(108,99,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🌐</div>
                            <div>
                                <div style={{ fontSize: 11, color: '#8B9CB8', marginBottom: 2 }}>Languages</div>
                                <div style={{ fontSize: 14, fontWeight: 700, color: '#A89FFF' }}>22+ Supported</div>
                            </div>
                        </div>

                        <div className="glass animate-float delay-500" style={{
                            position: 'absolute', top: '55%', right: -40,
                            padding: '12px 18px',
                            display: 'flex', alignItems: 'center', gap: 10,
                            minWidth: 160,
                            zIndex: 4,
                        }}>
                            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,101,132,0.2)', border: '1px solid rgba(255,101,132,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>⚡</div>
                            <div>
                                <div style={{ fontSize: 11, color: '#8B9CB8', marginBottom: 2 }}>Response</div>
                                <div style={{ fontSize: 14, fontWeight: 700, color: '#FF8FA3' }}>Real-time AI</div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Bottom wave separator */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, rgba(108,99,255,0.4), rgba(196,113,237,0.4), transparent)' }} />
        </section>
    )
}

export default Hero
