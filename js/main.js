// Main Application Controller
// Enthusiastic coordination of all AI Avatar Teacher features!

class EnthusiasticMainController {
    constructor() {
        this.isInitialized = false;
        this.features = {
            threeJS: null,
            translation: null,
            lessonGenerator: null,
            engagementTracker: null,
            quizGenerator: null
        };
        
        this.config = {
            enableAnimations: true,
            enableSounds: true,
            enableNotifications: true,
            autoSave: true,
            performanceMode: false
        };
        
        this.initializeMainController();
    }
    
    initializeMainController() {
        console.log('🚀 Initializing AI Avatar Teacher Platform with maximum enthusiasm!');
        
        this.setupGlobalEventListeners();
        this.initializeFeatures();
        this.setupNavigation();
        this.setupContactForm();
        this.setupPerformanceOptimization();
        
        this.isInitialized = true;
        console.log('✅ AI Avatar Teacher Platform fully initialized and ready!');
    }
    
    setupGlobalEventListeners() {
        // Handle page load
        window.addEventListener('load', () => {
            this.onPageLoad();
        });
        
        // Handle page visibility changes
        document.addEventListener('visibilitychange', () => {
            this.onVisibilityChange();
        });
        
        // Handle window resize
        window.addEventListener('resize', () => {
            this.onWindowResize();
        });
        
        // Handle scroll for navigation highlighting
        window.addEventListener('scroll', () => {
            this.onScroll();
        });
        
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
        
        console.log('🎯 Global event listeners setup with enthusiasm!');
    }
    
    initializeFeatures() {
        // Wait for all features to be available
        const checkFeatures = () => {
            if (window.threeJSManager && 
                window.translationSystem && 
                window.lessonGenerator && 
                window.engagementTracker &&
                window.quizGenerator) {
                
                this.features.threeJS = window.threeJSManager;
                this.features.translation = window.translationSystem;
                this.features.lessonGenerator = window.lessonGenerator;
                this.features.engagementTracker = window.engagementTracker;
                this.features.quizGenerator = window.quizGenerator;
                
                this.onFeaturesReady();
            } else {
                setTimeout(checkFeatures, 100);
            }
        };
        
        checkFeatures();
    }
    
    onFeaturesReady() {
        console.log('🎉 All features loaded and ready with enthusiasm!');
        
        // Initialize feature interactions
        this.setupFeatureInteractions();
        
        // Show welcome message
        this.showWelcomeMessage();
        
        // Start performance monitoring
        this.startPerformanceMonitoring();
    }
    
    setupFeatureInteractions() {
        // Setup interactions between different features
        
        // When lesson is generated, update avatar
        this.features.lessonGenerator.onLessonGenerated = (lesson) => {
            this.features.threeJS.triggerAvatarCelebration();
            this.features.engagementTracker.boostEngagement();
        };
        
        // When translation is performed, update engagement
        this.features.translation.onTranslationComplete = (result) => {
            this.features.engagementTracker.interactionRate += 0.05;
        };
        
        // When engagement changes, update avatar behavior
        this.features.engagementTracker.onEngagementChange = (metrics) => {
            this.features.threeJS.updateAvatarBehavior(metrics);
        };
        
        console.log('🔗 Feature interactions setup with enthusiasm!');
    }
    
    setupNavigation() {
        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // Update active navigation
                    this.updateActiveNavigation(anchor.getAttribute('href'));
                }
            });
        });
        
        // Mobile navigation toggle
        const mobileMenuBtn = document.querySelector('.md\\:hidden button');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }
        
        console.log('🧭 Navigation setup complete with enthusiasm!');
    }
    
    updateActiveNavigation(activeSection) {
        // Remove active class from all nav links
        document.querySelectorAll('nav a').forEach(link => {
            link.classList.remove('text-education-blue', 'font-bold');
            link.classList.add('text-gray-700');
        });
        
        // Add active class to current section
        const activeLink = document.querySelector(`nav a[href="${activeSection}"]`);
        if (activeLink) {
            activeLink.classList.remove('text-gray-700');
            activeLink.classList.add('text-education-blue', 'font-bold');
        }
    }
    
    toggleMobileMenu() {
        // This would toggle mobile menu visibility
        console.log('📱 Mobile menu toggled with enthusiasm!');
    }
    
    setupContactForm() {
        const contactForm = document.getElementById('contact-form');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleContactFormSubmission(contactForm);
            });
        }
        
        console.log('📧 Contact form setup complete!');
    }
    
    async handleContactFormSubmission(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        try {
            // Show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<div class="loading-spinner inline-block mr-2"></div>Sending...';
            submitBtn.disabled = true;
            
            // Simulate API call
            await this.submitContactForm(data);
            
            // Show success message
            this.showFormSuccess();
            form.reset();
            
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
        } catch (error) {
            console.error('Contact form error:', error);
            this.showMessage('Failed to send message. Please try again!', 'error');
            
            // Reset button
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Send Message';
            submitBtn.disabled = false;
        }
    }
    
    async submitContactForm(data) {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('📧 Contact form submitted:', data);
                resolve();
            }, 2000);
        });
    }
    
    showFormSuccess() {
        const successDiv = document.getElementById('form-success');
        if (successDiv) {
            successDiv.classList.remove('hidden');
            
            setTimeout(() => {
                successDiv.classList.add('hidden');
            }, 5000);
        }
        
        // Show confetti
        this.showConfetti();
    }
    
    setupPerformanceOptimization() {
        // Lazy loading for images
        this.setupLazyLoading();
        
        // Debounce scroll events
        this.debounceScroll = this.debounce(this.onScroll.bind(this), 100);
        
        // Optimize animations
        this.optimizeAnimations();
        
        console.log('⚡ Performance optimization setup complete!');
    }
    
    setupLazyLoading() {
        const images = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    }
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    optimizeAnimations() {
        // Reduce animations on low-end devices
        if (this.isLowEndDevice()) {
            this.config.enableAnimations = false;
            document.body.classList.add('reduce-motion');
        }
    }
    
    isLowEndDevice() {
        // Simple device detection
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        const memory = navigator.deviceMemory;
        
        return (connection && connection.effectiveType === 'slow-2g') || 
               (memory && memory < 4) ||
               window.innerWidth < 768;
    }
    
    startPerformanceMonitoring() {
        // Monitor performance metrics
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    this.reportPerformanceMetrics();
                }, 2000);
            });
        }
    }
    
    reportPerformanceMetrics() {
        const perfData = performance.getEntriesByType('navigation')[0];
        
        const metrics = {
            loadTime: perfData.loadEventEnd - perfData.loadEventStart,
            domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
            firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime || 0,
            firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0
        };
        
        console.log('📊 Performance metrics:', metrics);
        
        // Report to analytics if needed
        this.reportToAnalytics('performance', metrics);
    }
    
    reportToAnalytics(event, data) {
        // This would send data to analytics service
        console.log(`📈 Analytics: ${event}`, data);
    }
    
    onPageLoad() {
        console.log('🎉 Page loaded with enthusiasm!');
        
        // Initialize any deferred features
        this.initializeDeferredFeatures();
        
        // Show welcome animation
        this.showWelcomeAnimation();
        
        // Start engagement tracking
        if (this.features.engagementTracker) {
            this.features.engagementTracker.startTracking();
        }
    }
    
    initializeDeferredFeatures() {
        // Initialize features that depend on page being fully loaded
        this.setupIntersectionObserver();
        this.initializeTooltips();
    }
    
    setupIntersectionObserver() {
        // Animate elements when they come into view
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fade-in');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        // Observe elements that should animate
        document.querySelectorAll('.card-hover, .flip-card, .architecture-card').forEach(el => {
            observer.observe(el);
        });
    }
    
    initializeTooltips() {
        // Initialize tooltips for interactive elements
        document.querySelectorAll('[data-tooltip]').forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.showTooltip(e.target, e.target.dataset.tooltip);
            });
            
            element.addEventListener('mouseleave', () => {
                this.hideTooltip();
            });
        });
    }
    
    showTooltip(element, text) {
        const tooltip = document.createElement('div');
        tooltip.className = 'fixed bg-gray-800 text-white px-3 py-2 rounded-lg text-sm shadow-lg z-50 pointer-events-none';
        tooltip.textContent = text;
        tooltip.id = 'tooltip';
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
        
        tooltip.classList.add('animate-fade-in');
    }
    
    hideTooltip() {
        const tooltip = document.getElementById('tooltip');
        if (tooltip) {
            tooltip.classList.add('animate-fade-out');
            setTimeout(() => {
                if (tooltip.parentNode) {
                    tooltip.parentNode.removeChild(tooltip);
                }
            }, 200);
        }
    }
    
    onVisibilityChange() {
        if (document.hidden) {
            this.pauseFeatures();
        } else {
            this.resumeFeatures();
        }
    }
    
    pauseFeatures() {
        if (this.features.engagementTracker) {
            this.features.engagementTracker.pauseTracking();
        }
        
        console.log('⏸️ Features paused');
    }
    
    resumeFeatures() {
        if (this.features.engagementTracker) {
            this.features.engagementTracker.resumeTracking();
        }
        
        console.log('▶️ Features resumed with enthusiasm!');
    }
    
    onWindowResize() {
        // Handle window resize for responsive features
        if (this.features.threeJS) {
            this.features.threeJS.handleResize();
        }
        
        // Update responsive layouts
        this.updateResponsiveLayout();
    }
    
    updateResponsiveLayout() {
        // Update layout based on screen size
        const isMobile = window.innerWidth < 768;
        document.body.classList.toggle('mobile-layout', isMobile);
    }
    
    onScroll() {
        // Update navigation highlighting
        this.updateNavigationOnScroll();
        
        // Handle scroll-based animations
        this.handleScrollAnimations();
        
        // Update engagement metrics
        if (this.features.engagementTracker) {
            this.features.engagementTracker.interactionRate += 0.01;
        }
    }
    
    updateNavigationOnScroll() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('nav a[href^="#"]');
        
        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.offsetHeight;
            
            if (window.pageYOffset >= sectionTop && 
                window.pageYOffset < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('text-education-blue', 'font-bold');
            link.classList.add('text-gray-700');
            
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.remove('text-gray-700');
                link.classList.add('text-education-blue', 'font-bold');
            }
        });
    }
    
    handleScrollAnimations() {
        // Handle scroll-triggered animations
        const scrollElements = document.querySelectorAll('.animate-on-scroll');
        
        scrollElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const elementVisible = 150;
            
            if (elementTop < window.innerHeight - elementVisible) {
                element.classList.add('animate-fade-in');
            }
        });
    }
    
    handleKeyboardShortcuts(e) {
        // Handle keyboard shortcuts for accessibility
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 't':
                    e.preventDefault();
                    this.focusTranslationInput();
                    break;
                case 'l':
                    e.preventDefault();
                    this.focusLessonInput();
                    break;
                case 'h':
                    e.preventDefault();
                    this.goToHome();
                    break;
                case 'f':
                    e.preventDefault();
                    this.openFeedbackForm();
                    break;
            }
        }
    }
    
    focusTranslationInput() {
        const input = document.getElementById('translation-input');
        if (input) {
            input.focus();
            input.scrollIntoView({ behavior: 'smooth' });
        }
    }
    
    focusLessonInput() {
        const input = document.getElementById('lesson-topic');
        if (input) {
            input.focus();
            input.scrollIntoView({ behavior: 'smooth' });
        }
    }
    
    goToHome() {
        document.getElementById('home').scrollIntoView({ behavior: 'smooth' });
    }
    
    openFeedbackForm() {
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    }
    
    showWelcomeMessage() {
        const message = document.createElement('div');
        message.className = 'fixed top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-4 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-500';
        message.innerHTML = `
            <div class="flex items-center space-x-3">
                <i class="fas fa-robot text-2xl"></i>
                <div>
                    <h3 class="font-bold">Welcome to AI Avatar Teacher!</h3>
                    <p class="text-sm opacity-90">Ready to revolutionize education together?</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.classList.remove('translate-x-full');
        }, 1000);
        
        setTimeout(() => {
            message.classList.add('translate-x-full');
            setTimeout(() => {
                if (message.parentNode) {
                    document.body.removeChild(message);
                }
            }, 500);
        }, 5000);
    }
    
    showWelcomeAnimation() {
        // Create welcome animation sequence
        this.animateLogo();
        this.showFeatureHighlights();
    }
    
    animateLogo() {
        const logo = document.querySelector('nav .fas.fa-robot');
        if (logo) {
            logo.classList.add('animate-bounce');
            setTimeout(() => {
                logo.classList.remove('animate-bounce');
            }, 2000);
        }
    }
    
    showFeatureHighlights() {
        // Highlight key features with animations
        setTimeout(() => {
            this.highlightFeature('translation');
        }, 1000);
        
        setTimeout(() => {
            this.highlightFeature('lesson-generation');
        }, 2000);
        
        setTimeout(() => {
            this.highlightFeature('avatar-customization');
        }, 3000);
    }
    
    highlightFeature(featureId) {
        const feature = document.getElementById(featureId);
        if (feature) {
            feature.classList.add('ring-4', 'ring-yellow-400', 'animate-pulse');
            
            setTimeout(() => {
                feature.classList.remove('ring-4', 'ring-yellow-400', 'animate-pulse');
            }, 2000);
        }
    }
    
    showConfetti() {
        // Create enthusiastic confetti animation
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'fixed w-3 h-3 rounded-full animate-bounce z-50';
            confetti.style.backgroundColor = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'][i % 5];
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = Math.random() * 100 + 'vh';
            confetti.style.animationDelay = Math.random() * 3 + 's';
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            
            document.body.appendChild(confetti);
            
            setTimeout(() => {
                if (confetti.parentNode) {
                    document.body.removeChild(confetti);
                }
            }, 5000);
        }
    }
    
    showMessage(message, type = 'info') {
        const messageClass = {
            'success': 'bg-green-500 text-white',
            'error': 'bg-red-500 text-white',
            'warning': 'bg-yellow-500 text-black',
            'info': 'bg-blue-500 text-white'
        }[type] || 'bg-gray-500 text-white';
        
        const notification = document.createElement('div');
        notification.className = `fixed top-20 right-4 ${messageClass} px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300`;
        notification.innerHTML = `
            <div class="flex items-center space-x-2">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Public API methods
    getFeatureStatus() {
        return {
            threeJS: !!this.features.threeJS,
            translation: !!this.features.translation,
            lessonGenerator: !!this.features.lessonGenerator,
            engagementTracker: !!this.features.engagementTracker,
            quizGenerator: !!this.features.quizGenerator,
            initialized: this.isInitialized
        };
    }
    
    exportUserData() {
        const userData = {
            timestamp: new Date().toISOString(),
            features: this.getFeatureStatus(),
            engagement: this.features.engagementTracker?.getEngagementAnalytics(),
            lessons: this.features.lessonGenerator?.lessonHistory,
            translations: this.features.translation?.translationCache
        };
        
        const blob = new Blob([JSON.stringify(userData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-avatar-teacher-data-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log('📊 User data exported with enthusiasm!');
    }
    
    resetApplication() {
        // Reset all features
        if (this.features.engagementTracker) {
            this.features.engagementTracker.resetEngagement();
        }
        
        if (this.features.lessonGenerator) {
            this.features.lessonGenerator.lessonHistory = [];
        }
        
        if (this.features.translation) {
            this.features.translation.translationCache.clear();
        }
        
        console.log('🔄 Application reset with enthusiasm!');
    }
}

// Initialize main controller when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mainController = new EnthusiasticMainController();
    console.log('🎉 AI Avatar Teacher Platform fully loaded with maximum enthusiasm!');
});

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    .animate-fade-in {
        animation: fadeIn 0.6s ease-in-out;
    }
    
    .animate-fade-out {
        animation: fadeOut 0.3s ease-in-out;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; transform: translateY(0); }
        to { opacity: 0; transform: translateY(-20px); }
    }
    
    .reduce-motion * {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
    }
    
    .mobile-layout .desktop-only {
        display: none !important;
    }
`;
document.head.appendChild(style);






