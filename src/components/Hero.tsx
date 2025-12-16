import React from 'react'

const Hero = () => {
    return (
        <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
            {/* Background decorations */}
            <div className="absolute top-0 right-0 -z-10 opacity-20">
                <svg width="400" height="400" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#8B5CF6"
                        d="M44.7,-76.4C58.9,-69.2,71.8,-59.1,81.6,-46.6C91.4,-34.1,98.1,-19.2,95.8,-5.3C93.5,8.6,82.2,21.5,70.6,32.2C59,42.9,47.1,51.4,34.8,58.3C22.5,65.2,9.8,70.5,-1.9,73.8C-13.6,77.1,-25.3,78.4,-36.3,74.2C-47.3,70,-57.6,60.3,-66.3,48.8C-75,37.3,-82.1,24,-83.8,10.1C-85.5,-3.8,-81.8,-18.3,-73.4,-30.4C-65,-42.5,-51.9,-52.2,-38.7,-59.8C-25.5,-67.4,-12.2,-72.9,1.2,-75C14.6,-77.1,29.2,-75.8,44.7,-76.4Z"
                        transform="translate(100 100)" />
                </svg>
            </div>
            <div className="absolute bottom-0 left-0 -z-10 opacity-20">
                <svg width="400" height="400" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#10B981"
                        d="M41.3,-70.5C54.4,-63.7,66.3,-55.2,75.5,-44.1C84.7,-33,91.2,-19.3,90.4,-5.9C89.6,7.5,81.5,20.6,71.7,31.3C61.9,42,50.4,50.3,38.5,57.3C26.6,64.3,14.3,70,1.1,68.1C-12.1,66.2,-25.2,56.7,-36.8,47.4C-48.4,38.1,-58.5,29,-65.3,17.8C-72.1,6.6,-75.6,-6.7,-72.3,-18.6C-69,-30.5,-58.9,-41,-47.5,-48.6C-36.1,-56.2,-23.4,-60.9,-10.8,-62.7C1.8,-64.5,14.4,-63.4,28.2,-77.3"
                        transform="translate(100 100)" />
                </svg>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-8">
                        <div className="inline-block bg-blue-100 text-education-blue px-4 py-2 rounded-full font-semibold text-sm mb-4 animate-fade-in">
                            🚀 Revolutionizing Education in India
                        </div>
                        <h1 className="text-5xl lg:text-7xl font-bold leading-tight text-gray-900">
                            Your Personal <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                                AI Teacher
                            </span>
                            <br /> Available 24/7
                        </h1>
                        <p className="text-xl text-gray-600 leading-relaxed max-w-2xl">
                            Experience the future of learning with our 3D AI Avatar. Personalized lessons in 22 Indian
                            languages, real-time doubt solving, and adaptive curriculum - all designed for you.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button className="bg-education-blue text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all transform hover:-translate-y-1 flex items-center justify-center">
                                <i className="fas fa-play-circle mr-3"></i> Start Learning Now
                            </button>
                            <button className="bg-white text-gray-700 border-2 border-gray-200 px-8 py-4 rounded-xl font-bold text-lg hover:border-education-blue hover:text-education-blue transition-all flex items-center justify-center">
                                <i className="fas fa-laptop-code mr-3"></i> View Features
                            </button>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 pt-4">
                            <div className="flex -space-x-2">
                                <img className="w-8 h-8 rounded-full border-2 border-white" src="https://randomuser.me/api/portraits/women/1.jpg" alt="User" />
                                <img className="w-8 h-8 rounded-full border-2 border-white" src="https://randomuser.me/api/portraits/men/2.jpg" alt="User" />
                                <img className="w-8 h-8 rounded-full border-2 border-white" src="https://randomuser.me/api/portraits/women/3.jpg" alt="User" />
                            </div>
                            <p>Trusted by 10,000+ students across India</p>
                        </div>
                    </div>
                    <div className="relative hidden lg:block h-[600px]">
                        <div className="w-full h-full rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-b from-blue-50 to-purple-50 border-4 border-white relative flex items-center justify-center">
                            <div className="text-center p-8">
                                <i className="fas fa-robot text-9xl text-education-blue mb-6 animate-float"></i>
                                <p className="text-xl font-bold text-gray-700">3D Avatar Preview</p>
                                <p className="text-gray-500 mt-2">Coming soon with React Three Fiber</p>
                            </div>

                            {/* Floating UI Elements */}
                            <div className="absolute top-8 right-8 bg-white/90 backdrop-blur p-4 rounded-2xl shadow-lg animate-float">
                                <div className="flex items-center space-x-3">
                                    <div className="bg-green-100 p-2 rounded-full">
                                        <i className="fas fa-check text-green-600"></i>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Pronunciation</p>
                                        <p className="font-bold text-gray-800">98% Accurate</p>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute bottom-8 left-8 bg-white/90 backdrop-blur p-4 rounded-2xl shadow-lg animate-float" style={{ animationDelay: '1s' }}>
                                <div className="flex items-center space-x-3">
                                    <div className="bg-blue-100 p-2 rounded-full">
                                        <i className="fas fa-language text-blue-600"></i>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Languages</p>
                                        <p className="font-bold text-gray-800">22+ Supported</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Hero
