// Generative Teaching AI System
// Enthusiastic lesson creation with cultural relevance and pedagogical excellence!

class EnthusiasticLessonGenerator {
    constructor() {
        this.currentLesson = null;
        this.lessonHistory = [];
        this.isGenerating = false;
        this.culturalContexts = {
            'mathematics': {
                themes: ['village markets', 'festivals', 'farming', 'traditional crafts', 'family gatherings'],
                examples: ['counting mangoes', 'dividing sweets', 'measuring fields', 'calculating festival expenses'],
                culturalElements: ['rupees', 'kilograms', 'traditional units', 'village measurements']
            },
            'science': {
                themes: ['local plants', 'weather patterns', 'traditional farming', 'natural resources', 'environmental wisdom'],
                examples: ['neem tree benefits', 'rainfall patterns', 'soil types', 'water conservation'],
                culturalElements: ['traditional knowledge', 'local biodiversity', 'sustainable practices']
            },
            'english': {
                themes: ['family stories', 'village life', 'festivals', 'traditions', 'community events'],
                examples: ['describing festivals', 'writing letters home', 'telling folk tales', 'explaining traditions'],
                culturalElements: ['regional expressions', 'family relationships', 'cultural celebrations']
            },
            'social-studies': {
                themes: ['local history', 'community leaders', 'traditional governance', 'cultural heritage', 'regional geography'],
                examples: ['village panchayat', 'local heroes', 'traditional festivals', 'regional crafts'],
                culturalElements: ['community values', 'traditional systems', 'cultural identity']
            },
            'history': {
                themes: ['freedom fighters', 'local legends', 'traditional rulers', 'cultural movements', 'regional heritage'],
                examples: ['local freedom fighters', 'traditional kingdoms', 'cultural renaissance', 'regional movements'],
                culturalElements: ['regional pride', 'cultural heritage', 'traditional wisdom']
            },
            'geography': {
                themes: ['local geography', 'regional resources', 'traditional settlements', 'natural features', 'cultural landscapes'],
                examples: ['village layout', 'local rivers', 'regional crops', 'traditional architecture'],
                culturalElements: ['regional identity', 'environmental wisdom', 'cultural geography']
            }
        };
        
        this.gradeLevels = {
            '1': { complexity: 'basic', vocabulary: 'simple', concepts: 'fundamental' },
            '2': { complexity: 'basic', vocabulary: 'simple', concepts: 'fundamental' },
            '3': { complexity: 'intermediate', vocabulary: 'moderate', concepts: 'building' },
            '4': { complexity: 'intermediate', vocabulary: 'moderate', concepts: 'building' },
            '5': { complexity: 'intermediate', vocabulary: 'moderate', concepts: 'building' },
            '6': { complexity: 'advanced', vocabulary: 'complex', concepts: 'abstract' },
            '7': { complexity: 'advanced', vocabulary: 'complex', concepts: 'abstract' },
            '8': { complexity: 'advanced', vocabulary: 'complex', concepts: 'abstract' }
        };
        
        this.initializeLessonGenerator();
    }
    
    initializeLessonGenerator() {
        console.log('🎓 Initializing enthusiastic lesson generator with cultural wisdom!');
        
        this.setupLessonUI();
        this.createEnthusiasticEventListeners();
        this.preloadCulturalExamples();
        
        console.log('✅ Lesson generator ready to create amazing educational content!');
    }
    
    setupLessonUI() {
        // Enhanced subject selector with cultural context
        const subjectSelect = document.getElementById('lesson-subject');
        if (subjectSelect) {
            subjectSelect.innerHTML = '';
            
            Object.entries(this.culturalContexts).forEach(([subject, context]) => {
                const option = document.createElement('option');
                option.value = subject;
                option.textContent = this.formatSubjectName(subject);
                subjectSelect.appendChild(option);
            });
        }
        
        // Setup topic suggestions
        this.setupTopicSuggestions();
    }
    
    setupTopicSuggestions() {
        const topicInput = document.getElementById('lesson-topic');
        if (topicInput) {
            topicInput.addEventListener('focus', () => {
                this.showTopicSuggestions();
            });
            
            topicInput.addEventListener('blur', () => {
                setTimeout(() => {
                    this.hideTopicSuggestions();
                }, 200);
            });
        }
    }
    
    showTopicSuggestions() {
        const subject = document.getElementById('lesson-subject').value;
        const suggestions = this.getTopicSuggestions(subject);
        
        let suggestionBox = document.getElementById('topic-suggestions');
        if (!suggestionBox) {
            suggestionBox = document.createElement('div');
            suggestionBox.id = 'topic-suggestions';
            suggestionBox.className = 'absolute top-full left-0 w-full bg-white border border-gray-300 rounded-lg shadow-lg z-50 mt-1';
            
            const topicInput = document.getElementById('lesson-topic');
            topicInput.parentNode.style.position = 'relative';
            topicInput.parentNode.appendChild(suggestionBox);
        }
        
        suggestionBox.innerHTML = suggestions.map(topic => `
            <div class="suggestion-item p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0" data-topic="${topic}">
                <div class="flex items-center space-x-2">
                    <i class="fas fa-lightbulb text-yellow-500"></i>
                    <span class="text-gray-700">${topic}</span>
                </div>
            </div>
        `).join('');
        
        // Add click handlers
        suggestionBox.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const topic = e.currentTarget.dataset.topic;
                document.getElementById('lesson-topic').value = topic;
                this.hideTopicSuggestions();
            });
        });
        
        suggestionBox.style.display = 'block';
    }
    
    hideTopicSuggestions() {
        const suggestionBox = document.getElementById('topic-suggestions');
        if (suggestionBox) {
            suggestionBox.style.display = 'none';
        }
    }
    
    getTopicSuggestions(subject) {
        const suggestions = {
            'mathematics': [
                'Multiplication tables with mango counting',
                'Division with festival sweets sharing',
                'Addition using village market purchases',
                'Subtraction with farming calculations',
                'Fractions with traditional measurements',
                'Geometry with traditional patterns'
            ],
            'science': [
                'Photosynthesis in neem trees',
                'Water cycle and monsoon patterns',
                'Soil types in different regions',
                'Traditional farming methods',
                'Local medicinal plants',
                'Environmental conservation practices'
            ],
            'english': [
                'Writing about Diwali celebrations',
                'Describing village festivals',
                'Telling family stories',
                'Explaining traditional crafts',
                'Writing letters to family',
                'Describing local traditions'
            ],
            'social-studies': [
                'Village panchayat system',
                'Local freedom fighters',
                'Traditional festivals and their meaning',
                'Regional crafts and artisans',
                'Community cooperation',
                'Cultural heritage preservation'
            ],
            'history': [
                'Local freedom movement heroes',
                'Traditional kingdoms and rulers',
                'Cultural renaissance movements',
                'Regional independence struggles',
                'Traditional governance systems',
                'Cultural exchange and trade'
            ],
            'geography': [
                'Village layout and planning',
                'Local rivers and water resources',
                'Regional crops and farming',
                'Traditional architecture',
                'Natural resources of the region',
                'Climate and weather patterns'
            ]
        };
        
        return suggestions[subject] || ['Enter a topic for your lesson'];
    }
    
    createEnthusiasticEventListeners() {
        // Generate lesson button
        const generateBtn = document.getElementById('generate-lesson');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.generateLesson();
            });
        }
        
        // Subject change handler
        const subjectSelect = document.getElementById('lesson-subject');
        if (subjectSelect) {
            subjectSelect.addEventListener('change', () => {
                this.updateTopicSuggestions();
                this.clearLessonOutput();
            });
        }
        
        // Grade level change handler
        const gradeSelect = document.getElementById('grade-level');
        if (gradeSelect) {
            gradeSelect.addEventListener('change', () => {
                this.updateGradeContext();
            });
        }
    }
    
    async generateLesson() {
        const subject = document.getElementById('lesson-subject').value;
        const topic = document.getElementById('lesson-topic').value.trim();
        const gradeLevel = document.getElementById('grade-level').value;
        
        if (!topic) {
            this.showMessage('Please enter a topic for your lesson!', 'warning');
            return;
        }
        
        if (this.isGenerating) {
            this.showMessage('Lesson generation in progress...', 'info');
            return;
        }
        
        this.isGenerating = true;
        this.showLessonGenerationLoading();
        
        try {
            console.log(`🎓 Generating ${subject} lesson on "${topic}" for grade ${gradeLevel} with cultural enthusiasm!`);
            
            // Create lesson request
            const lessonRequest = {
                subject: subject,
                topic: topic,
                gradeLevel: gradeLevel,
                culturalContext: this.culturalContexts[subject],
                gradeConfig: this.gradeLevels[gradeLevel],
                timestamp: new Date().toISOString()
            };
            
            // Generate lesson content
            const lesson = await this.callLessonGenerationAPI(lessonRequest);
            
            // Store lesson
            this.currentLesson = lesson;
            this.lessonHistory.push(lesson);
            
            // Display lesson
            this.displayGeneratedLesson(lesson);
            
            // Show enthusiastic success
            this.showLessonSuccess();
            
        } catch (error) {
            console.error('Lesson generation error:', error);
            this.showMessage('Lesson generation failed. Please try again!', 'error');
            this.displayFallbackLesson(subject, topic, gradeLevel);
        } finally {
            this.isGenerating = false;
            this.hideLessonGenerationLoading();
        }
    }
    
    async callLessonGenerationAPI(lessonRequest) {
        try {
            const response = await fetch('/api/generate-lesson', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(lessonRequest)
            });
            
            if (!response.ok) {
                throw new Error('Lesson generation API error');
            }
            
            const result = await response.json();
            return result.lesson;
            
        } catch (error) {
            console.log('Using fallback lesson generation...');
            return this.generateFallbackLesson(lessonRequest);
        }
    }
    
    generateFallbackLesson(request) {
        const { subject, topic, gradeLevel, culturalContext, gradeConfig } = request;
        
        // Generate enthusiastic fallback lesson with cultural context
        const lesson = {
            id: Date.now().toString(),
            subject: subject,
            topic: topic,
            gradeLevel: gradeLevel,
            title: `${topic} - ${this.formatSubjectName(subject)} Lesson`,
            objectives: this.generateObjectives(topic, subject, gradeConfig),
            introduction: this.generateIntroduction(topic, subject, culturalContext),
            content: this.generateContent(topic, subject, culturalContext, gradeConfig),
            activities: this.generateActivities(topic, subject, culturalContext),
            assessment: this.generateAssessment(topic, subject, gradeConfig),
            culturalElements: this.getCulturalElements(subject, topic),
            estimatedTime: this.estimateLessonTime(gradeLevel),
            materials: this.generateMaterials(subject, topic),
            createdAt: new Date().toISOString()
        };
        
        return lesson;
    }
    
    generateObjectives(topic, subject, gradeConfig) {
        const objectives = {
            'mathematics': [
                `Students will be able to solve ${topic} problems using real-world examples`,
                `Students will understand the practical applications of ${topic} in daily life`,
                `Students will develop problem-solving skills through cultural contexts`
            ],
            'science': [
                `Students will explore ${topic} through local examples and observations`,
                `Students will understand the scientific principles behind ${topic}`,
                `Students will connect ${topic} with traditional knowledge and modern science`
            ],
            'english': [
                `Students will improve their vocabulary related to ${topic}`,
                `Students will practice writing and speaking about ${topic}`,
                `Students will develop cultural awareness through language learning`
            ],
            'social-studies': [
                `Students will understand the historical and cultural significance of ${topic}`,
                `Students will explore how ${topic} affects their community`,
                `Students will develop appreciation for local traditions and values`
            ]
        };
        
        return objectives[subject] || [
            `Students will learn about ${topic}`,
            `Students will understand the importance of ${topic}`,
            `Students will apply their knowledge of ${topic} in real situations`
        ];
    }
    
    generateIntroduction(topic, subject, culturalContext) {
        const introductions = {
            'mathematics': `Today, we're going to explore ${topic} through the lens of our everyday village life. Have you ever wondered how our ancestors calculated things before calculators? We'll discover how ${topic} helps us in our daily activities, from counting mangoes in the market to dividing sweets during festivals!`,
            'science': `Welcome to our journey into ${topic}! We'll explore this fascinating topic using examples from our own environment. From the neem tree in your school courtyard to the water you drink every day, ${topic} is all around us. Let's discover the science behind the traditions we've grown up with!`,
            'english': `Today's lesson on ${topic} will help us express our thoughts and experiences in English while staying connected to our cultural roots. We'll learn new words, practice writing, and share stories about ${topic} that matter to us and our community.`,
            'social-studies': `Let's embark on a journey to understand ${topic} and its role in shaping our community. We'll explore how our ancestors handled ${topic} and what we can learn from their wisdom. This lesson connects our past, present, and future!`
        };
        
        return introductions[subject] || `Today we're going to learn about ${topic} in a way that connects to our lives and culture. This lesson will help us understand how ${topic} is relevant to our community and traditions.`;
    }
    
    generateContent(topic, subject, culturalContext, gradeConfig) {
        const sections = [];
        
        // Main concept explanation
        sections.push({
            title: "Understanding the Concept",
            content: this.generateConceptExplanation(topic, subject, gradeConfig),
            type: "explanation"
        });
        
        // Cultural examples
        if (culturalContext && culturalContext.themes) {
            sections.push({
                title: "Real-World Examples",
                content: this.generateCulturalExamples(topic, subject, culturalContext),
                type: "examples"
            });
        }
        
        // Interactive elements
        sections.push({
            title: "Let's Explore Together",
            content: this.generateInteractiveContent(topic, subject),
            type: "interactive"
        });
        
        return sections;
    }
    
    generateConceptExplanation(topic, subject, gradeConfig) {
        const explanations = {
            'mathematics': `In mathematics, ${topic} is a fundamental concept that helps us solve problems efficiently. Let's break it down step by step:\n\n1. **What is ${topic}?** - It's a way of working with numbers to find answers.\n2. **Why is it important?** - We use it every day without realizing it!\n3. **How does it work?** - Let's see with simple examples from our daily life.`,
            'science': `Science helps us understand the world around us, and ${topic} is a perfect example of this. Here's what we need to know:\n\n1. **The Science Behind ${topic}** - Let's explore the scientific principles.\n2. **Observing ${topic}** - We can see examples in nature around us.\n3. **Experiments and Discovery** - Let's test our understanding together.`,
            'english': `Language is our bridge to understanding the world, and ${topic} gives us new ways to express our thoughts:\n\n1. **Vocabulary Building** - Let's learn new words related to ${topic}.\n2. **Grammar and Structure** - We'll practice proper sentence formation.\n3. **Creative Expression** - Use your imagination to describe ${topic}.`
        };
        
        return explanations[subject] || `Let's explore ${topic} together! This concept is important because it helps us understand how things work in our world. We'll learn through examples, practice, and discovery.`;
    }
    
    generateCulturalExamples(topic, subject, culturalContext) {
        const examples = [];
        
        culturalContext.themes.slice(0, 3).forEach(theme => {
            examples.push(`**${theme.charAt(0).toUpperCase() + theme.slice(1)} Example:** When we think about ${theme}, ${topic} becomes very practical. For instance, during ${theme}, we often need to ${culturalContext.examples[Math.floor(Math.random() * culturalContext.examples.length)]}. This shows us how ${topic} is part of our daily life!`);
        });
        
        return examples.join('\n\n');
    }
    
    generateInteractiveContent(topic, subject) {
        const interactiveElements = {
            'mathematics': `**Quick Practice:** Let's solve some problems together!\n\n1. If you have 24 mangoes and want to share them equally among 6 friends, how many mangoes does each friend get?\n2. During Diwali, if you buy 3 packets of sweets for ₹150, how much does each packet cost?\n3. Your family's field is 12 meters long and 8 meters wide. What's the area?`,
            'science': `**Observation Activity:** Let's be scientists!\n\n1. Look around your classroom - can you find examples of ${topic}?\n2. Think about your home - where do you see ${topic} in action?\n3. What questions do you have about ${topic}? Let's explore them together!`,
            'english': `**Creative Writing:** Express yourself!\n\n1. Write 3 sentences describing ${topic} using your own experiences.\n2. Imagine you're explaining ${topic} to a younger sibling - what would you say?\n3. Create a short story where ${topic} plays an important role.`
        };
        
        return interactiveElements[subject] || `**Think and Share:**\n\n1. What do you already know about ${topic}?\n2. How does ${topic} relate to your daily life?\n3. What would you like to learn more about regarding ${topic}?`;
    }
    
    generateActivities(topic, subject, culturalContext) {
        const activities = [];
        
        // Individual activity
        activities.push({
            title: "Individual Practice",
            description: this.generateIndividualActivity(topic, subject),
            type: "individual",
            duration: "15 minutes"
        });
        
        // Group activity
        activities.push({
            title: "Group Discussion",
            description: this.generateGroupActivity(topic, subject, culturalContext),
            type: "group",
            duration: "20 minutes"
        });
        
        // Creative activity
        activities.push({
            title: "Creative Expression",
            description: this.generateCreativeActivity(topic, subject),
            type: "creative",
            duration: "25 minutes"
        });
        
        return activities;
    }
    
    generateIndividualActivity(topic, subject) {
        const activities = {
            'mathematics': `Work on practice problems related to ${topic}. Use real examples from your daily life - counting items at home, calculating distances, or measuring ingredients while cooking.`,
            'science': `Create a simple observation journal about ${topic}. Look around your environment and note down examples of ${topic} you can see, hear, or feel.`,
            'english': `Write a short paragraph about ${topic} using the new vocabulary words we learned. Include examples from your own experiences and observations.`
        };
        
        return activities[subject] || `Complete exercises related to ${topic}. Think about how this connects to your daily life and write down your observations.`;
    }
    
    generateGroupActivity(topic, subject, culturalContext) {
        return `In small groups, discuss how ${topic} is used in your community. Share stories about ${topic} from your family traditions or local practices. Each group will present one interesting example to the class.`;
    }
    
    generateCreativeActivity(topic, subject) {
        const creativeActivities = {
            'mathematics': `Create a visual representation of ${topic} using drawings, charts, or models. You can use local materials like sticks, stones, or traditional items to make your model.`,
            'science': `Design a simple experiment to demonstrate ${topic}. Use everyday materials from your environment. Document your experiment with drawings and observations.`,
            'english': `Create a short skit or story about ${topic}. Include characters, dialogue, and a clear beginning, middle, and end. Perform it for your classmates.`
        };
        
        return creativeActivities[subject] || `Create something creative related to ${topic} - a drawing, a model, a story, or a song. Use your imagination and local materials.`;
    }
    
    generateAssessment(topic, subject, gradeConfig) {
        return {
            formative: this.generateFormativeAssessment(topic, subject),
            summative: this.generateSummativeAssessment(topic, subject, gradeConfig),
            selfAssessment: this.generateSelfAssessment(topic, subject)
        };
    }
    
    generateFormativeAssessment(topic, subject) {
        return [
            `Observe student participation during ${topic} discussions`,
            `Check understanding through quick question-answer sessions`,
            `Review student work during individual and group activities`,
            `Provide immediate feedback on student responses`
        ];
    }
    
    generateSummativeAssessment(topic, subject, gradeConfig) {
        const assessments = {
            'mathematics': [
                `Solve 5 practical problems related to ${topic}`,
                `Explain how ${topic} is used in daily life with examples`,
                `Create a word problem involving ${topic} and solve it`
            ],
            'science': [
                `Describe ${topic} with examples from your environment`,
                `Explain the importance of ${topic} in daily life`,
                `Design a simple experiment to demonstrate ${topic}`
            ],
            'english': [
                `Write a short essay about ${topic}`,
                `Use new vocabulary words in sentences about ${topic}`,
                `Present your understanding of ${topic} to the class`
            ]
        };
        
        return assessments[subject] || [
            `Demonstrate understanding of ${topic}`,
            `Apply knowledge of ${topic} in practical situations`,
            `Share insights about ${topic} with classmates`
        ];
    }
    
    generateSelfAssessment(topic, subject) {
        return [
            `Rate your understanding of ${topic} on a scale of 1-5`,
            `List three things you learned about ${topic}`,
            `Identify one question you still have about ${topic}`,
            `Describe how ${topic} relates to your daily life`
        ];
    }
    
    getCulturalElements(subject, topic) {
        return {
            themes: this.culturalContexts[subject]?.themes || [],
            examples: this.culturalContexts[subject]?.examples || [],
            elements: this.culturalContexts[subject]?.culturalElements || [],
            relevance: `This lesson connects ${topic} with our cultural traditions and daily life experiences.`
        };
    }
    
    estimateLessonTime(gradeLevel) {
        const timeEstimates = {
            '1': '30-35 minutes',
            '2': '35-40 minutes',
            '3': '40-45 minutes',
            '4': '45-50 minutes',
            '5': '50-55 minutes',
            '6': '55-60 minutes',
            '7': '60-65 minutes',
            '8': '65-70 minutes'
        };
        
        return timeEstimates[gradeLevel] || '45-50 minutes';
    }
    
    generateMaterials(subject, topic) {
        const commonMaterials = [
            'Notebook and pen/pencil',
            'Drawing materials (crayons, colored pencils)',
            'Local materials for hands-on activities'
        ];
        
        const subjectSpecificMaterials = {
            'mathematics': ['Counting objects (stones, seeds)', 'Measuring tools (ruler, measuring tape)', 'Calculator for checking'],
            'science': ['Magnifying glass', 'Notebook for observations', 'Collection containers'],
            'english': ['Dictionary', 'Story books', 'Picture cards'],
            'social-studies': ['Maps', 'Historical pictures', 'Community information'],
            'history': ['Timeline materials', 'Historical documents', 'Cultural artifacts'],
            'geography': ['Maps', 'Globe', 'Local area photographs']
        };
        
        return [...commonMaterials, ...(subjectSpecificMaterials[subject] || [])];
    }
    
    displayGeneratedLesson(lesson) {
        const outputElement = document.getElementById('lesson-output');
        if (!outputElement) return;
        
        outputElement.innerHTML = `
            <div class="space-y-6">
                <!-- Lesson Header -->
                <div class="bg-gradient-to-r from-purple-500 to-blue-500 text-white p-6 rounded-lg">
                    <h3 class="text-2xl font-bold mb-2">${lesson.title}</h3>
                    <div class="flex flex-wrap gap-4 text-sm">
                        <span><i class="fas fa-clock mr-1"></i>${lesson.estimatedTime}</span>
                        <span><i class="fas fa-users mr-1"></i>Grade ${lesson.gradeLevel}</span>
                        <span><i class="fas fa-book mr-1"></i>${this.formatSubjectName(lesson.subject)}</span>
                    </div>
                </div>
                
                <!-- Learning Objectives -->
                <div class="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-500">
                    <h4 class="text-lg font-bold text-blue-700 mb-3">
                        <i class="fas fa-target mr-2"></i>Learning Objectives
                    </h4>
                    <ul class="space-y-2">
                        ${lesson.objectives.map(obj => `<li class="text-blue-600">• ${obj}</li>`).join('')}
                    </ul>
                </div>
                
                <!-- Introduction -->
                <div class="bg-green-50 p-6 rounded-lg border-l-4 border-green-500">
                    <h4 class="text-lg font-bold text-green-700 mb-3">
                        <i class="fas fa-play mr-2"></i>Introduction
                    </h4>
                    <p class="text-green-600 leading-relaxed">${lesson.introduction}</p>
                </div>
                
                <!-- Main Content -->
                <div class="bg-white p-6 rounded-lg border border-gray-200">
                    <h4 class="text-lg font-bold text-gray-700 mb-4">
                        <i class="fas fa-book-open mr-2"></i>Lesson Content
                    </h4>
                    ${lesson.content.map(section => `
                        <div class="mb-6">
                            <h5 class="text-md font-semibold text-gray-600 mb-2">${section.title}</h5>
                            <div class="text-gray-700 leading-relaxed whitespace-pre-line">${section.content}</div>
                        </div>
                    `).join('')}
                </div>
                
                <!-- Activities -->
                <div class="bg-yellow-50 p-6 rounded-lg border-l-4 border-yellow-500">
                    <h4 class="text-lg font-bold text-yellow-700 mb-3">
                        <i class="fas fa-hands-helping mr-2"></i>Activities
                    </h4>
                    <div class="space-y-4">
                        ${lesson.activities.map(activity => `
                            <div class="bg-white p-4 rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <h5 class="font-semibold text-gray-700">${activity.title}</h5>
                                    <span class="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">${activity.duration}</span>
                                </div>
                                <p class="text-gray-600">${activity.description}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <!-- Cultural Elements -->
                <div class="bg-indigo-50 p-6 rounded-lg border-l-4 border-indigo-500">
                    <h4 class="text-lg font-bold text-indigo-700 mb-3">
                        <i class="fas fa-heart mr-2"></i>Cultural Connection
                    </h4>
                    <p class="text-indigo-600 mb-3">${lesson.culturalElements.relevance}</p>
                    <div class="flex flex-wrap gap-2">
                        ${lesson.culturalElements.themes.slice(0, 3).map(theme => `
                            <span class="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm">${theme}</span>
                        `).join('')}
                    </div>
                </div>
                
                <!-- Materials Needed -->
                <div class="bg-gray-50 p-6 rounded-lg">
                    <h4 class="text-lg font-bold text-gray-700 mb-3">
                        <i class="fas fa-tools mr-2"></i>Materials Needed
                    </h4>
                    <ul class="grid grid-cols-1 md:grid-cols-2 gap-2">
                        ${lesson.materials.map(material => `<li class="text-gray-600">• ${material}</li>`).join('')}
                    </ul>
                </div>
                
                <!-- Action Buttons -->
                <div class="flex flex-wrap gap-3 pt-4">
                    <button class="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600 transition-colors">
                        <i class="fas fa-download mr-2"></i>Download Lesson
                    </button>
                    <button class="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors">
                        <i class="fas fa-share mr-2"></i>Share Lesson
                    </button>
                    <button class="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors">
                        <i class="fas fa-edit mr-2"></i>Customize Lesson
                    </button>
                </div>
            </div>
        `;
        
        // Show lesson generation success
        this.showLessonSuccess();
    }
    
    showLessonGenerationLoading() {
        const generateBtn = document.getElementById('generate-lesson');
        const loadingDiv = document.getElementById('lesson-loading');
        const outputDiv = document.getElementById('lesson-output');
        
        if (generateBtn) {
            generateBtn.innerHTML = '<div class="loading-spinner inline-block mr-2"></div>Generating Amazing Lesson...';
            generateBtn.disabled = true;
        }
        
        if (loadingDiv) {
            loadingDiv.classList.remove('hidden');
        }
        
        if (outputDiv) {
            outputDiv.innerHTML = '<p class="text-gray-600 italic">Your personalized lesson will appear here...</p>';
        }
    }
    
    hideLessonGenerationLoading() {
        const generateBtn = document.getElementById('generate-lesson');
        const loadingDiv = document.getElementById('lesson-loading');
        
        if (generateBtn) {
            generateBtn.innerHTML = '<i class="fas fa-magic mr-2"></i>Generate Amazing Lesson!';
            generateBtn.disabled = false;
        }
        
        if (loadingDiv) {
            loadingDiv.classList.add('hidden');
        }
    }
    
    showLessonSuccess() {
        // Show enthusiastic success message
        this.showMessage('🎉 Amazing lesson generated with cultural enthusiasm!', 'success');
        
        // Add confetti effect
        this.showConfetti();
        
        // Trigger avatar celebration
        this.triggerAvatarCelebration();
    }
    
    showConfetti() {
        // Create enthusiastic confetti animation
        for (let i = 0; i < 30; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'absolute w-3 h-3 rounded-full animate-bounce';
            confetti.style.backgroundColor = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'][i % 5];
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = Math.random() * 100 + '%';
            confetti.style.animationDelay = Math.random() * 2 + 's';
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            
            document.body.appendChild(confetti);
            
            setTimeout(() => {
                if (confetti.parentNode) {
                    document.body.removeChild(confetti);
                }
            }, 4000);
        }
    }
    
    triggerAvatarCelebration() {
        // Trigger avatar celebration animation
        if (window.threeJSManager && window.threeJSManager.avatar) {
            const avatar = window.threeJSManager.avatar;
            
            // Celebration animation
            const originalY = avatar.position.y;
            avatar.position.y = originalY + 0.2;
            
            setTimeout(() => {
                avatar.position.y = originalY;
            }, 1000);
        }
    }
    
    displayFallbackLesson(subject, topic, gradeLevel) {
        const fallbackLesson = this.generateFallbackLesson({
            subject: subject,
            topic: topic,
            gradeLevel: gradeLevel,
            culturalContext: this.culturalContexts[subject],
            gradeConfig: this.gradeLevels[gradeLevel]
        });
        
        this.displayGeneratedLesson(fallbackLesson);
    }
    
    formatSubjectName(subject) {
        const formattedNames = {
            'mathematics': 'Mathematics',
            'science': 'Science',
            'english': 'English',
            'social-studies': 'Social Studies',
            'history': 'History',
            'geography': 'Geography'
        };
        
        return formattedNames[subject] || subject.charAt(0).toUpperCase() + subject.slice(1);
    }
    
    updateTopicSuggestions() {
        // This would update topic suggestions when subject changes
        console.log('📚 Topic suggestions updated with cultural enthusiasm!');
    }
    
    updateGradeContext() {
        // This would update grade-specific context
        console.log('🎓 Grade context updated for optimal learning!');
    }
    
    clearLessonOutput() {
        const outputElement = document.getElementById('lesson-output');
        if (outputElement) {
            outputElement.innerHTML = '<p class="text-gray-600 italic">Your personalized lesson will appear here...</p>';
        }
    }
    
    preloadCulturalExamples() {
        console.log('🌍 Preloading cultural examples with enthusiasm...');
        
        // Preload some common lesson templates
        Object.keys(this.culturalContexts).forEach(subject => {
            this.culturalContexts[subject].themes.forEach(theme => {
                // Simulate preloading cultural examples
                console.log(`Preloading ${subject} examples for ${theme}`);
            });
        });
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
        
        // Animate in
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize lesson generator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.lessonGenerator = new EnthusiasticLessonGenerator();
    console.log('🎓 Enthusiastic Lesson Generator ready to create amazing educational content!');
});






