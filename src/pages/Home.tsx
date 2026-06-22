import React from 'react'
import Hero from '@/components/Hero'
import Features from '@/components/Features'
import Translator from '@/components/Translator'
import VoiceAssistantWidget from '@/components/VoiceAssistantWidget'
import { Link } from 'react-router-dom'

const Home = () => {
    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
            <Hero />
            <Features />

            {/* Translator Feature Section */}
            <div id="translation-feature" style={{ background: 'rgba(108,99,255,0.03)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <Translator />
            </div>

            {/* CTA Section */}
            <section style={{ padding: '100px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                {/* glow */}
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 600, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(108,99,255,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <span className="badge badge-purple" style={{ marginBottom: 20, display: 'inline-flex' }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#6C63FF', display: 'inline-block', boxShadow: '0 0 6px #6C63FF' }} />
                        Join 10,000+ Students
                    </span>
                    <h2 style={{ fontSize: 'clamp(30px, 5vw, 52px)', fontWeight: 900, letterSpacing: '-0.03em', color: '#F0F2FF', marginBottom: 18 }}>
                        Ready to Transform Your<br />
                        <span className="grad-text">Education?</span>
                    </h2>
                    <p style={{ fontSize: 17, color: '#8B9CB8', maxWidth: 500, margin: '0 auto 36px', lineHeight: 1.7 }}>
                        Start learning with an AI that knows your pace, your language, and your goals.
                    </p>
                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link to="/demo" className="btn-primary" style={{ fontSize: 16, padding: '16px 40px' }}>
                            🚀 Get Started Free
                        </Link>
                        <Link to="/quiz" className="btn-secondary" style={{ fontSize: 16, padding: '15px 36px' }}>
                            🎯 Try a Quiz
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '32px 24px', textAlign: 'center', color: '#8B9CB8', fontSize: 13.5 }}>
                <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 20 }}>🎓</span>
                        <strong style={{ color: '#F0F2FF' }}>VidyaAI</strong> — AI Avatar Teacher Platform
                    </span>
                    <span>
                        Built for India · 22+ Languages · Powered by Gemini AI
                    </span>
                </div>
            </footer>

            {/* Voice Assistant */}
            <VoiceAssistantWidget />
        </div>
    )
}

export default Home
