// Smart Engagement Tracking System
// Enthusiastic monitoring of student attention and learning progress!

class EnthusiasticEngagementTracker {
    constructor() {
        this.mousePosition = { x: 0, y: 0 };
        this.attentionLevel = 0.85;
        this.interactionRate = 0.72;
        this.learningProgress = 0.68;
        this.isTracking = false;
        this.engagementHistory = [];
        this.aiResponses = [];
        
        // Enthusiastic configuration for optimal learning tracking!
        this.config = {
            attentionThresholds: {
                high: 0.8,
                medium: 0.6,
                low: 0.4
            },
            responseDelay: 2000, // 2 seconds
            updateInterval: 100, // 100ms
            maxHistoryLength: 50
        };
        
        this.adaptiveActions = [
            'Increased visual elements',
            'Added interactive questions',
            'Slowed down speech pace',
            'Used more examples',
            'Added cultural references',
            'Introduced hands-on activity',
            'Changed teaching style',
            'Added music or rhythm',
            'Used storytelling approach',
            'Introduced peer discussion'
        ];
        
        this.initializeEngagementTracker();
    }
    
    initializeEngagementTracker() {
        console.log('👁️ Initializing enthusiastic engagement tracking system!');
        
        this.setupMouseTracking();
        this.setupEngagementUI();
        this.createEnthusiasticEventListeners();
        this.startEngagementMonitoring();
        
        console.log('✅ Engagement tracker ready to monitor learning enthusiasm!');
    }
    
    setupMouseTracking() {
        // Track mouse movement for attention simulation
        document.addEventListener('mousemove', (e) => {
            this.mousePosition = {
                x: (e.clientX / window.innerWidth) * 2 - 1, // Normalize to -1 to 1
                y: -(e.clientY / window.innerHeight) * 2 + 1 // Normalize to -1 to 1
            };
            
            if (this.isTracking) {
                this.updateEngagementMetrics();
            }
        });
        
        // Track mouse clicks for interaction rate
        document.addEventListener('click', () => {
            this.interactionRate = Math.min(1.0, this.interactionRate + 0.1);
            this.updateEngagementUI();
        });
        
        // Track scroll for engagement
        let scrollTimeout;
        document.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                this.interactionRate = Math.min(1.0, this.interactionRate + 0.05);
                this.updateEngagementUI();
            }, 100);
        });
        
        console.log('🖱️ Mouse tracking initialized with enthusiasm!');
    }
    
    setupEngagementUI() {
        // Setup engagement metrics display
        this.updateEngagementUI();
        
        // Setup AI response display
        this.updateAIResponse();
        
        // Setup adaptive actions display
        this.updateAdaptiveActions();
        
        console.log('📊 Engagement UI setup complete!');
    }
    
    createEnthusiasticEventListeners() {
        // Start tracking when page is fully loaded
        window.addEventListener('load', () => {
            this.startTracking();
        });
        
        // Handle visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseTracking();
            } else {
                this.resumeTracking();
            }
        });
        
        // Handle classroom container interactions
        const classroomContainer = document.getElementById('classroom-container');
        if (classroomContainer) {
            classroomContainer.addEventListener('mouseenter', () => {
                this.boostEngagement();
            });
            
            classroomContainer.addEventListener('mouseleave', () => {
                this.normalizeEngagement();
            });
        }
        
        console.log('🎯 Event listeners created with tracking enthusiasm!');
    }
    
    startEngagementMonitoring() {
        // Continuous monitoring loop
        setInterval(() => {
            if (this.isTracking) {
                this.simulateEngagementChanges();
                this.updateEngagementUI();
                this.checkForAIResponse();
            }
        }, this.config.updateInterval);
        
        console.log('🔄 Engagement monitoring started!');
    }
    
    simulateEngagementChanges() {
        // Simulate realistic engagement fluctuations
        const timeVariation = Math.sin(Date.now() * 0.001) * 0.05;
        const randomVariation = (Math.random() - 0.5) * 0.1;
        
        // Update attention level based on mouse movement
        const mouseEngagement = 1.0 - Math.abs(this.mousePosition.x) * 0.3;
        this.attentionLevel = Math.max(0.2, Math.min(1.0, 
            this.attentionLevel * 0.95 + mouseEngagement * 0.05 + timeVariation + randomVariation
        ));
        
        // Update interaction rate
        this.interactionRate = Math.max(0.3, Math.min(1.0,
            this.interactionRate + (Math.random() - 0.5) * 0.02
        ));
        
        // Update learning progress (gradual increase)
        this.learningProgress = Math.min(1.0, 
            this.learningProgress + (Math.random() * 0.001)
        );
        
        // Store in history
        this.engagementHistory.push({
            timestamp: Date.now(),
            attention: this.attentionLevel,
            interaction: this.interactionRate,
            progress: this.learningProgress
        });
        
        // Limit history length
        if (this.engagementHistory.length > this.config.maxHistoryLength) {
            this.engagementHistory.shift();
        }
        
        // Update 3D classroom if available
        if (window.threeJSManager) {
            window.threeJSManager.updateStudentEngagement(
                this.mousePosition.x * 5,
                this.mousePosition.y * 5
            );
        }
    }
    
    updateEngagementUI() {
        // Update attention level
        const attentionLevel = document.getElementById('attention-level');
        const attentionBar = document.getElementById('attention-bar');
        
        if (attentionLevel && attentionBar) {
            const percentage = Math.round(this.attentionLevel * 100);
            attentionLevel.textContent = `${percentage}%`;
            attentionBar.style.width = `${percentage}%`;
            
            // Color coding based on attention level
            if (this.attentionLevel >= this.config.attentionThresholds.high) {
                attentionBar.className = 'bg-green-500 h-3 rounded-full transition-all duration-500';
            } else if (this.attentionLevel >= this.config.attentionThresholds.medium) {
                attentionBar.className = 'bg-yellow-500 h-3 rounded-full transition-all duration-500';
            } else {
                attentionBar.className = 'bg-red-500 h-3 rounded-full transition-all duration-500';
            }
        }
        
        // Update interaction rate
        const interactionRate = document.getElementById('interaction-rate');
        const interactionBar = document.getElementById('interaction-bar');
        
        if (interactionRate && interactionBar) {
            const percentage = Math.round(this.interactionRate * 100);
            interactionRate.textContent = `${percentage}%`;
            interactionBar.style.width = `${percentage}%`;
        }
        
        // Update learning progress
        const learningProgress = document.getElementById('learning-progress');
        const progressBar = document.getElementById('progress-bar');
        
        if (learningProgress && progressBar) {
            const percentage = Math.round(this.learningProgress * 100);
            learningProgress.textContent = `${percentage}%`;
            progressBar.style.width = `${percentage}%`;
        }
    }
    
    checkForAIResponse() {
        // Check if AI should respond based on engagement levels
        const shouldRespond = this.attentionLevel < this.config.attentionThresholds.medium ||
                            this.interactionRate < this.config.attentionThresholds.low;
        
        if (shouldRespond && this.aiResponses.length === 0) {
            setTimeout(() => {
                this.generateAIResponse();
            }, this.config.responseDelay);
        }
    }
    
    generateAIResponse() {
        const responses = [
            "I notice the class attention is dropping. Let me adjust my teaching approach!",
            "Let me add some interactive elements to keep everyone engaged!",
            "I'll slow down the pace and add more examples to help understanding.",
            "Time for a quick activity to boost energy and focus!",
            "Let me use a different teaching method that might work better.",
            "I'll add some cultural examples that might be more relatable!",
            "Let's take a short break and then continue with a fresh approach!",
            "I notice some confusion - let me explain this differently.",
            "Let me add some visual aids to make this clearer!",
            "Time to involve everyone in a group discussion!"
        ];
        
        const actions = this.getRandomAdaptiveActions(3);
        const response = responses[Math.floor(Math.random() * responses.length)];
        
        this.aiResponses = [response];
        this.updateAIResponse();
        this.updateAdaptiveActions(actions);
        
        // Show notification
        this.showEngagementAlert(response);
        
        console.log('🤖 AI response generated with teaching enthusiasm!');
    }
    
    getRandomAdaptiveActions(count = 3) {
        const shuffled = [...this.adaptiveActions].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }
    
    updateAIResponse() {
        const aiResponseElement = document.getElementById('ai-response');
        
        if (aiResponseElement && this.aiResponses.length > 0) {
            aiResponseElement.textContent = this.aiResponses[0];
            
            // Add typing effect
            this.typeText(aiResponseElement, this.aiResponses[0]);
        }
    }
    
    updateAdaptiveActions(actions = null) {
        const actionsElement = document.getElementById('adaptive-actions');
        
        if (actionsElement) {
            const actionsToShow = actions || this.getRandomAdaptiveActions(3);
            
            actionsElement.innerHTML = actionsToShow.map(action => `
                <li><i class="fas fa-check text-green-500 mr-2"></i>${action}</li>
            `).join('');
        }
    }
    
    typeText(element, text) {
        element.textContent = '';
        let i = 0;
        
        const typeInterval = setInterval(() => {
            element.textContent += text.charAt(i);
            i++;
            
            if (i >= text.length) {
                clearInterval(typeInterval);
            }
        }, 50);
    }
    
    showEngagementAlert(message) {
        const alert = document.createElement('div');
        alert.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce';
        alert.innerHTML = `
            <div class="flex items-center space-x-2">
                <i class="fas fa-robot"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(alert);
        
        setTimeout(() => {
            alert.classList.remove('animate-bounce');
            alert.classList.add('animate-fade-out');
            
            setTimeout(() => {
                if (alert.parentNode) {
                    document.body.removeChild(alert);
                }
            }, 500);
        }, 3000);
    }
    
    startTracking() {
        this.isTracking = true;
        console.log('🎯 Engagement tracking started with enthusiasm!');
        
        // Show tracking indicator
        this.showTrackingIndicator();
    }
    
    pauseTracking() {
        this.isTracking = false;
        console.log('⏸️ Engagement tracking paused');
    }
    
    resumeTracking() {
        this.isTracking = true;
        console.log('▶️ Engagement tracking resumed with enthusiasm!');
    }
    
    boostEngagement() {
        // Temporarily boost engagement when user interacts with classroom
        this.attentionLevel = Math.min(1.0, this.attentionLevel + 0.1);
        this.interactionRate = Math.min(1.0, this.interactionRate + 0.05);
        
        console.log('📈 Engagement boosted through interaction!');
    }
    
    normalizeEngagement() {
        // Gradually normalize engagement when interaction stops
        setTimeout(() => {
            this.attentionLevel *= 0.95;
            this.interactionRate *= 0.98;
        }, 1000);
        
        console.log('📉 Engagement normalized after interaction');
    }
    
    showTrackingIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'tracking-indicator';
        indicator.className = 'fixed bottom-4 left-4 bg-green-500 text-white px-4 py-2 rounded-full shadow-lg z-50 animate-pulse';
        indicator.innerHTML = `
            <div class="flex items-center space-x-2">
                <div class="w-2 h-2 bg-white rounded-full animate-ping"></div>
                <span class="text-sm font-medium">Tracking Engagement</span>
            </div>
        `;
        
        document.body.appendChild(indicator);
        
        // Remove after 5 seconds
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.classList.remove('animate-pulse');
                indicator.classList.add('opacity-0', 'transition-opacity', 'duration-500');
                
                setTimeout(() => {
                    if (indicator.parentNode) {
                        document.body.removeChild(indicator);
                    }
                }, 500);
            }
        }, 5000);
    }
    
    // Method to get engagement analytics
    getEngagementAnalytics() {
        const recentHistory = this.engagementHistory.slice(-10);
        
        return {
            currentMetrics: {
                attention: this.attentionLevel,
                interaction: this.interactionRate,
                progress: this.learningProgress
            },
            averageMetrics: {
                attention: this.calculateAverage('attention'),
                interaction: this.calculateAverage('interaction'),
                progress: this.calculateAverage('progress')
            },
            trends: {
                attention: this.calculateTrend('attention'),
                interaction: this.calculateTrend('interaction'),
                progress: this.calculateTrend('progress')
            },
            recommendations: this.generateRecommendations()
        };
    }
    
    calculateAverage(metric) {
        if (this.engagementHistory.length === 0) return 0;
        
        const sum = this.engagementHistory.reduce((acc, entry) => acc + entry[metric], 0);
        return sum / this.engagementHistory.length;
    }
    
    calculateTrend(metric) {
        if (this.engagementHistory.length < 2) return 'stable';
        
        const recent = this.engagementHistory.slice(-5);
        const older = this.engagementHistory.slice(-10, -5);
        
        const recentAvg = recent.reduce((acc, entry) => acc + entry[metric], 0) / recent.length;
        const olderAvg = older.reduce((acc, entry) => acc + entry[metric], 0) / older.length;
        
        const change = recentAvg - olderAvg;
        
        if (change > 0.05) return 'increasing';
        if (change < -0.05) return 'decreasing';
        return 'stable';
    }
    
    generateRecommendations() {
        const recommendations = [];
        
        if (this.attentionLevel < this.config.attentionThresholds.medium) {
            recommendations.push('Consider adding more interactive elements');
            recommendations.push('Use visual aids and examples');
            recommendations.push('Break content into smaller chunks');
        }
        
        if (this.interactionRate < this.config.attentionThresholds.low) {
            recommendations.push('Increase student participation opportunities');
            recommendations.push('Add group activities and discussions');
            recommendations.push('Use more engaging teaching methods');
        }
        
        if (this.learningProgress < 0.6) {
            recommendations.push('Provide more practice opportunities');
            recommendations.push('Use scaffolding techniques');
            recommendations.push('Check for understanding frequently');
        }
        
        return recommendations;
    }
    
    // Method to reset engagement tracking
    resetEngagement() {
        this.attentionLevel = 0.85;
        this.interactionRate = 0.72;
        this.learningProgress = 0.68;
        this.engagementHistory = [];
        this.aiResponses = [];
        
        this.updateEngagementUI();
        this.updateAIResponse();
        this.updateAdaptiveActions();
        
        console.log('🔄 Engagement tracking reset with enthusiasm!');
    }
    
    // Method to export engagement data
    exportEngagementData() {
        const data = {
            timestamp: new Date().toISOString(),
            sessionDuration: Date.now() - (this.engagementHistory[0]?.timestamp || Date.now()),
            analytics: this.getEngagementAnalytics(),
            rawHistory: this.engagementHistory
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `engagement-data-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log('📊 Engagement data exported with enthusiasm!');
    }
}

// Initialize engagement tracker when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.engagementTracker = new EnthusiasticEngagementTracker();
    console.log('👁️ Enthusiastic Engagement Tracker ready to monitor learning!');
});






