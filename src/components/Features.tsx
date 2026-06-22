import React from 'react'
import { Link } from 'react-router-dom'

const features = [
    {
        emoji: '🌐',
        title: 'Multilingual Support',
        description: 'Learn in your mother tongue. Our avatar speaks Hindi, Tamil, Telugu, Bengali, and 18+ other Indian languages fluently with native-level pronunciation.',
        accent: '#6C63FF',
        gradient: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(108,99,255,0.05))',
        badge: '22+ Languages',
        path: '/language',
    },
    {
        emoji: '🧠',
        title: 'Adaptive Learning AI',
        description: 'The AI analyzes your pace and style, customizing every lesson to ensure maximum retention and understanding. Smarter study, faster results.',
        accent: '#C471ED',
        gradient: 'linear-gradient(135deg, rgba(196,113,237,0.15), rgba(196,113,237,0.05))',
        badge: 'Personalized',
        path: '/feynman',
    },
    {
        emoji: '🎬',
        title: 'Interactive 3D Classes',
        description: 'Forget boring videos. Interact with a lifelike 3D teacher who responds to your gestures and voice in real-time for an immersive classroom.',
        accent: '#43E97B',
        gradient: 'linear-gradient(135deg, rgba(67,233,123,0.15), rgba(67,233,123,0.05))',
        badge: 'Live Interaction',
        path: '/demo',
    },
    {
        emoji: '🎯',
        title: 'Smart Quiz Generator',
        description: 'Auto-generate quizzes from any topic. Adjustable difficulty, instant grading, and detailed explanations to reinforce your understanding.',
        accent: '#FF6584',
        gradient: 'linear-gradient(135deg, rgba(255,101,132,0.15), rgba(255,101,132,0.05))',
        badge: 'AI Generated',
        path: '/quiz',
    },
    {
        emoji: '📅',
        title: 'Lesson Planner',
        description: 'Create personalized study plans with AI guidance. Set your goals, track progress, and stay on schedule with smart reminders.',
        accent: '#F7971E',
        gradient: 'linear-gradient(135deg, rgba(247,151,30,0.15), rgba(247,151,30,0.05))',
        badge: 'Goal Tracking',
        path: '/planner',
    },
    {
        emoji: '🔥',
        title: 'Debate Arena',
        description: 'Sharpen your critical thinking by debating complex topics with an AI opponent. Build confidence, articulation and analytical skills.',
        accent: '#FF8FA3',
        gradient: 'linear-gradient(135deg, rgba(255,143,163,0.15), rgba(255,143,163,0.05))',
        badge: 'Critical Thinking',
        path: '/debate',
    },
]

const Features = () => {
    return (
        <section id="features" style={{ padding: '100px 0', position: 'relative', overflow: 'hidden' }}>

            {/* bg glow */}
            <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translateX(-50%)', width: 700, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(108,99,255,0.07) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

            <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 1 }}>

                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 64 }}>
                    <span className="badge badge-purple" style={{ marginBottom: 16, display: 'inline-flex' }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#6C63FF', display: 'inline-block', boxShadow: '0 0 6px #6C63FF' }} />
                        Everything You Need
                    </span>
                    <h2 style={{ fontSize: 'clamp(28px, 4vw, 46px)', fontWeight: 800, letterSpacing: '-0.03em', color: '#F0F2FF', marginBottom: 16 }}>
                        Why Choose{' '}
                        <span className="grad-text">AI Avatar Teacher?</span>
                    </h2>
                    <p style={{ fontSize: 17, color: '#8B9CB8', maxWidth: 560, margin: '0 auto', lineHeight: 1.7 }}>
                        We combine advanced AI with pedagogical expertise to deliver a world-class learning experience for every student in India.
                    </p>
                </div>

                {/* Feature Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
                    {features.map((f, i) => (
                        <Link key={i} to={f.path} style={{ textDecoration: 'none' }}>
                            <div
                                className="feature-card"
                                style={{ cursor: 'pointer', height: '100%' }}
                            >
                                {/* Top accent line */}
                                <div style={{ position: 'absolute', top: 0, left: 32, right: 32, height: 2, background: f.gradient, borderRadius: '0 0 4px 4px' }} />

                                {/* Icon */}
                                <div style={{
                                    width: 60, height: 60, borderRadius: 18,
                                    background: f.gradient,
                                    border: `1px solid ${f.accent}33`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 28,
                                    marginBottom: 20,
                                    boxShadow: `0 8px 24px ${f.accent}22`,
                                }}>
                                    {f.emoji}
                                </div>

                                {/* Badge */}
                                <div style={{ marginBottom: 12 }}>
                                    <span style={{
                                        display: 'inline-flex', alignItems: 'center', gap: 5,
                                        padding: '3px 10px',
                                        borderRadius: 100,
                                        fontSize: 10.5, fontWeight: 700,
                                        letterSpacing: '0.07em', textTransform: 'uppercase',
                                        background: `${f.accent}1A`,
                                        border: `1px solid ${f.accent}44`,
                                        color: f.accent,
                                    }}>
                                        {f.badge}
                                    </span>
                                </div>

                                <h3 style={{ fontSize: 19, fontWeight: 700, color: '#F0F2FF', marginBottom: 10, letterSpacing: '-0.01em' }}>
                                    {f.title}
                                </h3>
                                <p style={{ fontSize: 14.5, color: '#8B9CB8', lineHeight: 1.7, margin: 0 }}>
                                    {f.description}
                                </p>

                                {/* Footer arrow */}
                                <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: f.accent }}>
                                    Explore →
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Features
