import React from 'react'

const Features = () => {
    const features = [
        {
            icon: 'fa-language',
            title: 'Multilingual Support',
            description: 'Learn in your mother tongue. Our avatar speaks Hindi, Tamil, Telugu, Bengali, and 18+ other Indian languages fluently.',
            bgColor: 'bg-blue-50',
            borderColor: 'border-blue-100',
            iconBg: 'bg-blue-100',
            iconColor: 'text-education-blue'
        },
        {
            icon: 'fa-brain',
            title: 'Adaptive Learning',
            description: 'The AI analyzes your pace and style, customizing every lesson to ensure maximum retention and understanding.',
            bgColor: 'bg-purple-50',
            borderColor: 'border-purple-100',
            iconBg: 'bg-purple-100',
            iconColor: 'text-wisdom-purple'
        },
        {
            icon: 'fa-video',
            title: 'Interactive 3D Classes',
            description: 'Forget boring videos. Interact with a lifelike 3D teacher who responds to your gestures and voice in real-time.',
            bgColor: 'bg-green-50',
            borderColor: 'border-green-100',
            iconBg: 'bg-green-100',
            iconColor: 'text-growth-green'
        }
    ]

    return (
        <section id="features" className="py-24 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Why Choose AI Avatar Teacher?</h2>
                    <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                        We combine advanced AI with pedagogical expertise to deliver a world-class learning experience.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                        >
                            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-6">
                                <i className={`fas ${feature.icon} text-2xl text-slate-700`}></i>
                            </div>
                            <h3 className="text-xl font-semibold text-slate-900 mb-3">{feature.title}</h3>
                            <p className="text-slate-600 leading-relaxed">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Features
