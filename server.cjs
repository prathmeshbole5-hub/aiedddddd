// Enthusiastic AI Avatar Teacher Backend Server
// Built with Node.js/Express and maximum enthusiasm for education!

console.log("🚀 SERVER STARTING - NEW INSTANCE 🚀");
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');
// const googleTTS = require('google-tts-api'); // REMOVED to prevent crash

// Load environment variables with enthusiasm!
dotenv.config();

// ==========================================
// RAG SYSTEM INTEGRATION
// ==========================================
const { ragClient, ragWithFallback } = require('./rag-client.cjs');
console.log('🤖 RAG System Client initialized!');
// ==========================================

const app = express();

// ==========================================
// EMERGENCY FIX: High Priority In-Memory XP Handler
// ==========================================
app.post('/api/score/update/bad_version', (req, res) => {
    console.log("DEBUG_API: High Priority Handler CALLED");
    try {
        const { xp, activityType } = req.body;
        const userId = 'guest_student';

        // Ensure global store exists
        global.userScores = global.userScores || {};
        if (!global.userScores[userId]) {
            global.userScores[userId] = {
                userId: 'guest_student',
                name: "You (Student)",
                totalXP: 0,
                level: 1,
                history: [],
                quizWins: 0,
                debateWins: 0
            };
        }

        const user = global.userScores[userId];
        user.totalXP += (xp || 0); // Safety check

        if (activityType === 'quiz') user.quizWins += 1;
        if (activityType === 'debate') user.debateWins += 1;

        user.history.push({ activityType, score: xp, timestamp: new Date() });
        user.level = Math.floor(user.totalXP / 100) + 1;

        console.log("DEBUG_API: In-Memory Update SUCCESS. New XP:", user.totalXP);

        res.json({
            success: true,
            newXP: user.totalXP,
            level: user.level,
            message: `+${xp} XP Gained!`
        });
    } catch (error) {
        console.error('DEBUG_API: High Priority Error:', error);
        res.status(500).json({ error: 'Failed' });
    }
});

app.get('/api/user/score', (req, res) => {
    global.userScores = global.userScores || {};
    const user = global.userScores['guest_student'] || {
        userId: 'guest_student', name: "You (Student)", totalXP: 0, level: 1
    };
    res.json(user);
});
// ==========================================

const PORT = process.env.PORT || 8080;

// Create HTTP server for Socket.IO
const server = require('http').createServer(app);

// Initialize Socket.IO with enthusiasm for real-time communication!
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Enthusiastic middleware setup for optimal performance and security!
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://cdnjs.cloudflare.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://cdnjs.cloudflare.com"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "ws:", "wss:"]
        }
    }
}));

app.use(compression());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==========================================
// EMERGENCY FIX: High Priority In-Memory XP Handler
// ==========================================
app.post('/api/score/update', (req, res) => {
    console.log("DEBUG_API: High Priority Handler CALLED");
    try {
        const { xp, activityType } = req.body;
        const userId = 'guest_student';

        // Ensure global store exists
        global.userScores = global.userScores || {};
        if (!global.userScores[userId]) {
            global.userScores[userId] = {
                userId: 'guest_student',
                name: "You (Student)",
                totalXP: 0,
                level: 1,
                history: [],
                quizWins: 0,
                debateWins: 0
            };
        }

        const user = global.userScores[userId];
        user.totalXP += (xp || 0); // Safety check

        if (activityType === 'quiz') user.quizWins += 1;
        if (activityType === 'debate') user.debateWins += 1;

        user.history.push({ activityType, score: xp, timestamp: new Date() });
        user.level = Math.floor(user.totalXP / 100) + 1;

        console.log("DEBUG_API: In-Memory Update SUCCESS. New XP:", user.totalXP);

        res.json({
            success: true,
            newXP: user.totalXP,
            level: user.level,
            message: `+${xp} XP Gained!`
        });
    } catch (error) {
        console.error('DEBUG_API: High Priority Error:', error);
        res.status(500).json({ error: 'Failed' });
    }
});

app.get('/api/user/score', (req, res) => {
    global.userScores = global.userScores || {};
    const user = global.userScores['guest_student'] || {
        userId: 'guest_student', name: "You (Student)", totalXP: 0, level: 1
    };
    res.json(user);
});
// ==========================================

// Rate limiting with enthusiasm for API protection!
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again later with enthusiasm!',
        retryAfter: '15 minutes'
    }
});

app.use('/api/', limiter);

// Serve static files with enthusiasm!
app.use(express.static(path.join(__dirname, 'public')));
// Serve frontend JS and assets so the browser can load /js/* files
app.use('/js', express.static(path.join(__dirname, 'js')));
// Optionally serve the project root static files (like index.html images if any)
app.use('/public', express.static(path.join(__dirname, 'public')));

// Enthusiastic database connection to MongoDB!
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-avatar-teacher';
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => {
        console.log('🎉 Connected to MongoDB with educational enthusiasm!');
    })
    .catch((error) => {
        console.warn('⚠️ MongoDB not connected (Expected if local MongoDB is not running). The app will continue using in-memory fallbacks.');
    });

// Enthusiastic API key configurations!
// Initialize Google Gemini with enthusiasm!
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// Enthusiastic data models for MongoDB!
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    organization: String,
    preferences: {
        language: { type: String, default: 'en' },
        avatar: {
            gender: String,
            age: String,
            attire: String,
            skinTone: String
        },
        learningStyle: String
    },
    progress: {
        lessonsCompleted: { type: Number, default: 0 },
        translationsUsed: { type: Number, default: 0 },
        engagementScore: { type: Number, default: 0 }
    },
    createdAt: { type: Date, default: Date.now },
    lastActive: { type: Date, default: Date.now }
});

const lessonSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    gradeLevel: { type: String, required: true },
    content: {
        objectives: [String],
        introduction: String,
        mainContent: [Object],
        activities: [Object],
        assessment: Object,
        culturalElements: Object,
        materials: [String]
    },
    generatedBy: { type: String, default: 'AI' },
    createdAt: { type: Date, default: Date.now },
    usageCount: { type: Number, default: 0 }
});

const translationSchema = new mongoose.Schema({
    originalText: { type: String, required: true },
    translatedText: { type: String, required: true },
    sourceLanguage: { type: String, required: true },
    targetLanguage: { type: String, required: true },
    userId: String,
    timestamp: { type: Date, default: Date.now }
});

const engagementSchema = new mongoose.Schema({
    sessionId: { type: String, required: true },
    userId: String,
    metrics: {
        attention: Number,
        interaction: Number,
        progress: Number
    },
    timestamp: { type: Date, default: Date.now }
});

// Create models with enthusiasm!
const User = mongoose.model('User', userSchema);
const Lesson = mongoose.model('Lesson', lessonSchema);
const Translation = mongoose.model('Translation', translationSchema);
const Engagement = mongoose.model('Engagement', engagementSchema);

// Enthusiastic API Routes for maximum educational impact!

// Health check endpoint with enthusiasm!
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        message: 'AI Avatar Teacher API is running with maximum enthusiasm!',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        features: {
            translation: true,
            lessonGeneration: true,
            avatarCustomization: true,
            engagementTracking: true
        }
    });
});

// Real-time translation endpoint with cultural enthusiasm!
app.post('/api/translate', async (req, res) => {
    try {
        const { text, targetLanguage, sourceLanguage = 'en' } = req.body;

        if (!text || !targetLanguage) {
            return res.status(400).json({
                error: 'Text and target language are required for enthusiastic translation!'
            });
        }

        console.log(`🌍 Translating "${text}" from ${sourceLanguage} to ${targetLanguage} with enthusiasm!`);

        // Try Gemini for translation
        let translatedText;
        try {
            if (process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY) {
                const prompt = `
                Translate the following text from ${sourceLanguage} to ${targetLanguage}.
                
                Text: "${text}"
                
                IMPORTANT: Return ONLY the translated text. Do not include quotes or any other explanation.
                `;

                const result = await model.generateContent(prompt);
                const response = result.response;
                translatedText = response.text().trim();
            } else {
                throw new Error('API key not configured');
            }
        } catch (aiError) {
            console.error('Translation AI Error:', aiError);
            console.log('Using fallback translation with enthusiasm...');
            translatedText = getFallbackTranslation(text, targetLanguage);
        }

        // Save translation to database
        const translation = new Translation({
            originalText: text,
            translatedText: translatedText,
            sourceLanguage: sourceLanguage,
            targetLanguage: targetLanguage
        });

        try {
            await translation.save();
        } catch (dbError) {
            console.log('Translation saved with enthusiasm (or would be if DB was connected)!');
        }

        res.json({
            success: true,
            translatedText: translatedText,
            sourceLanguage: sourceLanguage,
            targetLanguage: targetLanguage,
            confidence: 0.95,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Translation error:', error);
        res.status(500).json({
            error: 'Translation failed with enthusiasm! Please try again.',
            details: error.message
        });
    }
});

// Translate lesson content for teaching mode
app.post('/api/translate-lesson', async (req, res) => {
    try {
        const { title, text, language, languageCode, type } = req.body;

        if (!title || !text || !language) {
            return res.status(400).json({
                error: 'Title, text, and language are required!'
            });
        }

        console.log(`🎓 Translating lesson content to ${language}...`);

        // Try Gemini for translation
        let translatedTitle = title;
        let translatedText = text;
        let transliteratedTitle = title;
        let transliteratedText = text;
        
        try {
            if (process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY) {
                const prompt = `
                You are an expert educational translator AND phonetic transcription specialist. Translate the following lesson content to ${language}.
                Also provide a PHONETIC TRANSLITERATION optimized for English text-to-speech pronunciation.
                
                Title: "${title}"
                Content: "${text}"
                
                Provide the output in this exact JSON format:
                {
                  "title": "translated title in ${language} script",
                  "text": "translated content in ${language} script",
                  "titleTranslit": "phonetic transliteration for English TTS",
                  "textTranslit": "phonetic transliteration for English TTS"
                }
                
                CRITICAL TRANSLITERATION RULES for natural pronunciation:
                1. Write as an ENGLISH SPEAKER would naturally pronounce it
                2. Break complex syllables with hyphens: "namaste" → "nuh-muh-stay"
                3. Use familiar English sounds: "ā" → "aa", "ī" → "ee", "ū" → "oo"
                4. Mark stress with CAPS for important syllables: "Hindi" → "HIN-dee"
                5. Use apostrophes for glottal stops: "ta'alim" 
                6. Double vowels for long sounds: "baat" not "bat"
                7. Add pronunciation hints in parentheses if needed
                8. Example translations:
                   - Hindi "परिचय" → "puh-ree-CHAY (introduction)"
                   - Tamil "வணக்கம்" → "vuh-nuh-KUM (greetings)"
                   - Hindi "शिक्षा" → "SHIK-shaa (education)"
                   - Bengali "শিক্ষা" → "shik-SHA"
                
                Make it sound NATURAL and CLEAR when read by English TTS voice.
                Return ONLY valid JSON, no markdown formatting.
                `;

                const result = await model.generateContent(prompt);
                const response = result.response.text().trim();
                
                // Try to parse JSON response
                try {
                    // Remove markdown code blocks if present
                    const cleanResponse = response.replace(/\`\`\`json\n?/g, '').replace(/\`\`\`\n?/g, '').trim();
                    const parsed = JSON.parse(cleanResponse);
                    translatedTitle = parsed.title || title;
                    translatedText = parsed.text || text;
                    transliteratedTitle = parsed.titleTranslit || translatedTitle;
                    transliteratedText = parsed.textTranslit || translatedText;
                    console.log(`✅ Translation successful: Title="${translatedTitle.substring(0, 30)}...", Translit="${transliteratedTitle.substring(0, 30)}..."`);
                } catch (parseError) {
                    console.warn('Could not parse JSON response, using original text');
                }
            }
        } catch (aiError) {
            console.error('Lesson translation AI Error:', aiError);
            console.log('Using original content...');
        }

        res.json({
            success: true,
            title: translatedTitle,
            text: translatedText,
            titleTranslit: transliteratedTitle,
            textTranslit: transliteratedText,
            language: language,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Lesson translation error:', error);
        res.status(500).json({
            error: 'Lesson translation failed!',
            details: error.message
        });
    }
});

// Generative lesson creation endpoint with maximum educational enthusiasm!
app.post('/api/generate-lesson', async (req, res) => {
    try {
        const { subject, topic, gradeLevel, language = 'English', culturalContext, gradeConfig } = req.body;

        if (!subject || !topic || !gradeLevel) {
            return res.status(400).json({
                error: 'Subject, topic, and grade level are required for enthusiastic lesson generation!'
            });
        }

        console.log(`🎓 Generating ${subject} lesson on "${topic}" for grade ${gradeLevel} in ${language} with cultural enthusiasm!`);

        // Create lesson with OpenAI
        let lesson;
        try {
            if (process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY) {
                const prompt = createLessonPrompt(subject, topic, gradeLevel, language, culturalContext, gradeConfig);

                const result = await model.generateContent(`
                    You are an enthusiastic AI teacher specializing in creating culturally relevant lessons for Indian rural education. 
                    Create engaging, practical lessons that connect with local culture and traditions.
                    
                    ${prompt}
                    
                    IMPORTANT: Return ONLY valid JSON without any markdown formatting or code blocks.
                `);

                const response = result.response;
                const text = response.text().replace(/```json|```/g, '').trim();
                lesson = JSON.parse(text);
            } else {
                throw new Error('API key not configured');
            }
        } catch (aiError) {
            console.log('Using fallback lesson generation with enthusiasm...');
            lesson = generateFallbackLesson(subject, topic, gradeLevel, culturalContext, gradeConfig);
        }

        // Save lesson to database
        const lessonDoc = new Lesson({
            title: lesson.title,
            subject: subject,
            topic: topic,
            gradeLevel: gradeLevel,
            content: lesson.content
        });

        try {
            await lessonDoc.save();
        } catch (dbError) {
            console.log('Lesson saved with enthusiasm (or would be if DB was connected)!');
        }

        res.json({
            success: true,
            lesson: lesson,
            timestamp: new Date().toISOString(),
            message: 'Lesson generated with maximum educational enthusiasm!'
        });

    } catch (error) {
        console.error('Lesson generation error:', error);
        res.status(500).json({
            error: 'Lesson generation failed with enthusiasm! Please try again.',
            details: error.message
        });
    }
});

// Avatar customization endpoint with cultural enthusiasm!
app.post('/api/customize-avatar', async (req, res) => {
    try {
        const { gender, age, attire, skinTone, culturalElements } = req.body;

        console.log(`👤 Customizing avatar with cultural enthusiasm: ${gender}, ${age}, ${attire}`);

        // Generate avatar using Ready Player Me API
        let avatarUrl;
        try {
            if (readyPlayerMeApiKey !== 'your-ready-player-me-api-key-here') {
                // This would integrate with Ready Player Me API
                avatarUrl = await generateAvatarWithAPI(gender, age, attire, skinTone);
            } else {
                // Fallback avatar generation
                avatarUrl = generateFallbackAvatar(gender, age, attire, skinTone);
            }
        } catch (apiError) {
            console.log('Using fallback avatar generation with enthusiasm...');
            avatarUrl = generateFallbackAvatar(gender, age, attire, skinTone);
        }

        res.json({
            success: true,
            avatarUrl: avatarUrl,
            customization: {
                gender: gender,
                age: age,
                attire: attire,
                skinTone: skinTone,
                culturalElements: culturalElements
            },
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Avatar customization error:', error);
        res.status(500).json({
            error: 'Avatar customization failed with enthusiasm! Please try again.',
            details: error.message
        });
    }
});

// Engagement tracking endpoint with learning enthusiasm!
app.post('/api/track-engagement', async (req, res) => {
    try {
        const { sessionId, userId, metrics } = req.body;

        console.log(`📊 Tracking engagement with enthusiasm:`, metrics);

        // Save engagement data
        const engagement = new Engagement({
            sessionId: sessionId,
            userId: userId,
            metrics: metrics
        });

        try {
            await engagement.save();
        } catch (dbError) {
            console.log('Engagement tracked with enthusiasm (or would be if DB was connected)!');
        }

        // Emit real-time update via Socket.IO
        io.emit('engagement-update', {
            sessionId: sessionId,
            metrics: metrics,
            timestamp: new Date().toISOString()
        });

        res.json({
            success: true,
            message: 'Engagement tracked with maximum enthusiasm!',
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Engagement tracking error:', error);
        res.status(500).json({
            error: 'Engagement tracking failed with enthusiasm!',
            details: error.message
        });
    }
});

// Contact form submission endpoint with enthusiastic response!
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, organization, message } = req.body;

        console.log(`📧 Contact form submitted with enthusiasm from ${name} (${email})`);

        // Save contact submission (in a real app, you'd save to database)
        const contactSubmission = {
            name: name,
            email: email,
            organization: organization,
            message: message,
            timestamp: new Date().toISOString()
        };

        // In a real application, you would:
        // 1. Save to database
        // 2. Send email notification
        // 3. Add to CRM system

        res.json({
            success: true,
            message: 'Thank you for your enthusiastic message! We\'ll get back to you soon.',
            submissionId: Date.now().toString()
        });

    } catch (error) {
        console.error('Contact form error:', error);
        res.status(500).json({
            error: 'Failed to submit contact form with enthusiasm! Please try again.',
            details: error.message
        });
    }
});

// AI Quiz Generation endpoint with RAG integration
app.post('/api/quiz', async (req, res) => {
    try {
        const { studentClass, subject, topic, language = 'English', numberOfQuestions = 5 } = req.body;

        if (!studentClass || typeof studentClass === 'object' || !subject || subject === 'undefined' || !topic || topic === 'undefined') {
            return res.status(400).json({
                error: 'Valid Class, subject, and topic are required for enthusiastic quiz generation!'
            });
        }

        console.log(`🧠 Generating quiz for class ${studentClass} on "${topic}" in ${subject} (${language}) with enthusiasm!`);

        // Map language to code
        const langCode = getLanguageCode(language);
        
        // Parse grade level from studentClass (e.g., "Class 8" -> 8)
        const gradeLevel = parseInt(studentClass.toString().replace(/\D/g, '')) || 8;

        // Get language display name for better prompt clarity
        const languageDisplay = language === 'English' ? 'English' : language;
        const langInstruction = language === 'English' ? '' : ` Write all questions and options in ${languageDisplay}.`;
        
        // Try RAG with fallback to LLM
        const result = await ragWithFallback(
            {
                query: `Generate ${numberOfQuestions} NCERT-based multiple choice quiz questions for Class ${gradeLevel} ${subject} students on the topic "${topic}". Base all questions strictly on NCERT textbook curriculum content. Include exactly 4 options (A, B, C, D) per question and mark the correct answer. Questions should be grade-appropriate and curriculum-aligned.${langInstruction}`,
                grade_level: gradeLevel,
                language: langCode,
                subject: subject,
                temperature: 0.7,
                max_sources: 5,
                use_reranking: true,
                prompt_type: 'quiz',
                topic: topic,
                num_questions: numberOfQuestions
            },
            async () => {
                // Fallback: Use LLM directly
                console.log('🔄 Using Fallback LLM for quiz generation');
                if (process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY) {
                    try {
                        const prompt = createQuizPrompt(studentClass, subject, topic, language, numberOfQuestions);

                        const geminiResult = await model.generateContent(`
                            You are an AI assistant that generates educational quizzes. 
                            Create a quiz with multiple-choice questions. 
                            The output should be a JSON object with a 'title' and a 'questions' array. 
                            Each question object should have 'question', 'options', and 'answer'.
                            
                            ${prompt}
                            
                            IMPORTANT: Return ONLY valid JSON without any markdown formatting or code blocks.
                        `);

                        const response = geminiResult.response;
                        const text = response.text().replace(/```json|```/g, '').trim();
                        return JSON.parse(text);
                    } catch (apiError) {
                        console.error('API Error during quiz generation (falling back to dummy data):', apiError.message);
                        return generateFallbackQuiz(studentClass, subject, topic, numberOfQuestions);
                    }
                } else {
                    return generateFallbackQuiz(studentClass, subject, topic, numberOfQuestions);
                }
            },
            `QUIZ Generation (${subject} - ${topic})`
        );

        let quiz;
        if (result.source === 'RAG') {
            // Debug: Log RAG response format
            console.log('📋 RAG Response (first 500 chars):', result.content.substring(0, 500));
            
            // Parse RAG response into quiz format
            quiz = parseQuizFromRAG(result.content, topic, numberOfQuestions);
            quiz._ragMetadata = {
                source: 'RAG',
                sources: result.sources,
                confidence: result.metadata?.validation?.confidence
            };
        } else {
            quiz = result.content;
            quiz._ragMetadata = {
                source: 'FALLBACK_LLM'
            };
        }

        res.json(quiz);

    } catch (error) {
        console.error('Quiz generation error:', error);
        res.status(500).json({
            error: 'Quiz generation failed with enthusiasm! Please try again.',
            details: error.message
        });
    }
});

function createQuizPrompt(studentClass, subject, topic, language, numberOfQuestions) {
    return `
Create a multiple-choice quiz for a ${studentClass} class on the subject of ${subject}, focusing on the topic "${topic}".
The questions and options MUST be written in ${language}.
The quiz should contain ${numberOfQuestions} questions.
Each question should have 4 options.
Indicate the correct answer for each question.
Return the quiz as a JSON object with the following structure:
{
  "title": "Quiz on [Topic]",
  "questions": [
    {
      "question": "Question 1?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Correct Option"
    },
    ...
  ]
}
`;
}

function generateFallbackQuiz(studentClass, subject, topic, count = 5) {
    // Generate 'count' number of fallback questions
    const questions = [];
    for (let i = 0; i < count; i++) {
        questions.push({
            question: `Fallback question ${i + 1} about ${topic} for ${studentClass}. What is the main concept?`,
            options: ["Option A", "Option B", "Option C", "Option D"],
            answer: "Option A"
        });
    }

    return {
        title: `Quiz on ${topic}`,
        questions: questions
    };
}

// Helper: Parse quiz from RAG response
function parseQuizFromRAG(ragResponse, topic, numberOfQuestions) {
    try {
        // Remove markdown code blocks if present
        let cleanResponse = ragResponse.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
        
        // Try to parse as JSON
        const parsed = JSON.parse(cleanResponse);
        if (parsed.title && parsed.questions && Array.isArray(parsed.questions)) {
            // Validate that questions have proper structure
            const validQuestions = parsed.questions.filter(q => 
                q.question && 
                Array.isArray(q.options) && 
                q.options.length === 4 &&
                q.answer &&
                !q.options.includes("Option A") && // Exclude placeholder options
                !q.options.includes("Option B")
            );
            
            if (validQuestions.length > 0) {
                return {
                    title: parsed.title,
                    questions: validQuestions.slice(0, numberOfQuestions)
                };
            }
        }
    } catch (e) {
        console.log('⚠️ Failed to parse RAG response as JSON:', e.message);
        // Continue to text parsing fallback
    }

    console.log('📝 Parsing quiz from text format...');
    
    // More robust parsing - handle inline options in question text
    const questions = [];
    
    // First try: Look for **Question N:** patterns and extract everything until next question or end
    const questionPattern = /\*\*Question \d+:\*\*\s*(.+?)(?=\*\*Question \d+:\*\*|$)/gis;
    const questionMatches = [...ragResponse.matchAll(questionPattern)];
    
    if (questionMatches.length === 0) {
        // Fallback: Split by double newline or numbered questions
        const blocks = ragResponse.split(/\n\n+|\d+\.\s+/).filter(s => s.trim().length > 20);
        
        for (const block of blocks) {
            const parsed = parseQuestionBlock(block);
            if (parsed) questions.push(parsed);
        }
    } else {
        for (const match of questionMatches) {
            const parsed = parseQuestionBlock(match[1]);
            if (parsed) questions.push(parsed);
        }
    }
    
    function parseQuestionBlock(block) {
        block = block.trim();
        
        // Find where the question text ends (before first A) or B) pattern)
        const optionsStartMatch = block.search(/\n?[A-D]\)\s/);
        if (optionsStartMatch === -1) return null;
        
        const questionText = block.substring(0, optionsStartMatch).trim();
        const optionsBlock = block.substring(optionsStartMatch);
        
        // Extract all options - match "A) text" until we hit next letter or end
        const options = [];
        const optionRegex = /([A-D])\)\s*(.+?)(?=\s*[A-D]\)|\*\*Correct|Correct answer|\n\n|$)/gs;
        let match;
        
        while ((match = optionRegex.exec(optionsBlock)) !== null && options.length < 4) {
            const optionText = match[2].trim();
            if (optionText.length > 0) {
                options.push(optionText);
            }
        }
        
        if (options.length < 4) return null;
        
        // Extract correct answer
        const answerMatch = block.match(/\*\*Correct answer:\*\*\s*([A-D])\)|Correct answer:\s*([A-D])/i);
        let correctAnswer = options[0]; // Default to first
        
        if (answerMatch) {
            const letter = (answerMatch[1] || answerMatch[2]).toUpperCase();
            const index = letter.charCodeAt(0) - 65;
            correctAnswer = options[index] || options[0];
        }
        
        return {
            question: questionText,
            options: options,
            answer: correctAnswer
        };
    }

    // If we successfully parsed questions, return them
    if (questions.length > 0) {
        console.log(`✅ Successfully parsed ${questions.length} questions from text format`);
        return {
            title: `Quiz on ${topic}`,
            questions: questions.slice(0, numberOfQuestions)
        };
    }

    // Last resort fallback - extract whatever we can
    console.log('⚠️ Using last resort fallback parsing');
    const fallbackQuestions = [];
    const contentChunks = ragResponse.split(/[.!?]+/).filter(s => s.trim().length > 20);
    
    for (let i = 0; i < Math.min(numberOfQuestions, contentChunks.length); i++) {
        fallbackQuestions.push({
            question: `Based on the content: ${contentChunks[i].trim()}`,
            options: ["Option A", "Option B", "Option C", "Option D"],
            answer: "Option A"
        });
    }

    return {
        title: `Quiz on ${topic}`,
        questions: fallbackQuestions
    };
}

// Helper: Get language code from name
function getLanguageCode(languageName) {
    const languageMap = {
        'Assamese': 'as', 'Bengali': 'bn', 'Bodo': 'brx', 'Dogri': 'doi',
        'Gujarati': 'gu', 'Hindi': 'hi', 'Kannada': 'kn', 'Kashmiri': 'ks',
        'Konkani': 'kok', 'Maithili': 'mai', 'Malayalam': 'ml', 'Manipuri': 'mni',
        'Marathi': 'mr', 'Nepali': 'ne', 'Odia': 'or', 'Punjabi': 'pa',
        'Sanskrit': 'sa', 'Santali': 'sat', 'Sindhi': 'sd', 'Tamil': 'ta',
        'Telugu': 'te', 'Urdu': 'ur', 'English': 'en'
    };
    
    return languageMap[languageName] || 
           Object.keys(languageMap).find(key => key.toLowerCase() === languageName.toLowerCase()) ||
           'en';
}

// Helper: Parse topic content from RAG response
function parseTopicContentFromRAG(ragResponse, topic) {
    try {
        // Try to parse as JSON first
        const parsed = JSON.parse(ragResponse);
        if (parsed.title || parsed.definition) {
            return {
                title: parsed.title || topic,
                definition: parsed.definition || '',
                keyPoints: parsed.keyPoints || parsed.key_points || [],
                formula: parsed.formula || '',
                diagram: parsed.diagram || '',
                examples: parsed.examples || [],
                funFact: parsed.funFact || parsed.fun_fact || ''
            };
        }
    } catch (e) {
        // Not JSON, parse from text
    }

    // Extract structured content from text
    const lines = ragResponse.split('\n').filter(l => l.trim());
    const content = {
        title: topic,
        definition: '',
        keyPoints: [],
        formula: '',
        diagram: '',
        examples: [],
        funFact: ''
    };

    let currentSection = 'definition';
    
    for (const line of lines) {
        const trimmed = line.trim();
        
        if (trimmed.match(/^(Definition|What is)/i)) {
            currentSection = 'definition';
            content.definition = trimmed.replace(/^(Definition|What is)[:\s]*/i, '');
        } else if (trimmed.match(/^(Key Points?|Important Points?)/i)) {
            currentSection = 'keyPoints';
        } else if (trimmed.match(/^(Formula|Equation)/i)) {
            currentSection = 'formula';
            content.formula = trimmed.replace(/^(Formula|Equation)[:\s]*/i, '');
        } else if (trimmed.match(/^(Example|For example)/i)) {
            currentSection = 'examples';
            const example = trimmed.replace(/^(Example|For example)[:\s\d.]*/i, '');
            if (example) content.examples.push(example);
        } else if (trimmed.match(/^(Fun Fact|Did you know|Interesting)/i)) {
            currentSection = 'funFact';
            content.funFact = trimmed.replace(/^(Fun Fact|Did you know|Interesting)[:\s]*/i, '');
        } else if (trimmed.match(/^[\-\*•]\s/) && currentSection === 'keyPoints') {
            content.keyPoints.push(trimmed.replace(/^[\-\*•]\s*/, ''));
        } else if (trimmed.match(/^\d+[\.)]\s/) && currentSection === 'keyPoints') {
            content.keyPoints.push(trimmed.replace(/^\d+[\.)]\s*/, ''));
        } else if (currentSection === 'definition' && !content.definition) {
            content.definition = trimmed;
        }
    }

    // Ensure we have at least some content
    if (!content.definition && lines.length > 0) {
        content.definition = lines[0];
    }
    if (content.keyPoints.length === 0 && lines.length > 1) {
        content.keyPoints = lines.slice(1, 6);
    }

    return content;
}

// Topic Content Generation endpoint for blackboard display with RAG integration
app.post('/api/generate-topic-content', async (req, res) => {
    try {
        const { topic, gradeLevel, language = 'English', languageCode = 'en' } = req.body;
        // Map language code to full language name for internal use
        const languageMap = {
            as: 'Assamese',
            bn: 'Bengali',
            brx: 'Bodo',
            doi: 'Dogri',
            gu: 'Gujarati',
            hi: 'Hindi',
            kn: 'Kannada',
            ks: 'Kashmiri',
            kok: 'Konkani',
            mai: 'Maithili',
            ml: 'Malayalam',
            mni: 'Manipuri',
            mr: 'Marathi',
            ne: 'Nepali',
            or: 'Odia',
            pa: 'Punjabi',
            sa: 'Sanskrit',
            sat: 'Santali',
            sd: 'Sindhi',
            ta: 'Tamil',
            te: 'Telugu',
            ur: 'Urdu',
            en: 'English'
        };
        
        // Use languageCode if provided, otherwise try to map the language name
        const languageName = languageMap[languageCode] || language;
        console.log(`[DEBUG] Mapped language: "${languageCode}" -> "${languageName}"`);


        if (!topic) {
            return res.status(400).json({
                error: 'Topic is required for content generation!'
            });
        }

        console.log(`[DEBUG] Topic Content Request Received:`);
        console.log(`[DEBUG] Topic: "${topic}"`);
        console.log(`[DEBUG] Grade: ${gradeLevel}`);
        console.log(`[DEBUG] Language Code: "${languageCode}"`);

        console.log(`📚 Generating educational content for "${topic}" (Grade ${gradeLevel}) in ${language}!`);

        // Parse grade level
        const grade = parseInt(gradeLevel?.toString().replace(/\D/g, '')) || 8;
        const langCode = getLanguageCode(languageName);

        // Try RAG with fallback to LLM
        const result = await ragWithFallback(
            {
                query: `Explain the concept of "${topic}" using NCERT Class ${grade} curriculum content. Include the NCERT textbook definition, key points from the curriculum, relevant formulas or diagrams mentioned in textbooks, practical examples suitable for Indian students, and an interesting fact. Structure the explanation according to NCERT teaching standards.`,
                grade_level: grade,
                language: langCode,
                subject: 'Science',
                temperature: 0.7,
                use_reranking: true
            },
            async () => {
                // Fallback: Use LLM directly
                const effectiveLanguage = languageName;
                if (process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY) {
                    const prompt = `
You are an educational content generator for Indian students. Generate comprehensive, clear educational content about "${topic}" for grade ${gradeLevel} students.

TARGET LANGUAGE: ${effectiveLanguage}

CRITICAL INSTRUCTION: 
1. The user has explicitly selected "${effectiveLanguage}" as the language.
2. DISREGARD the language of the topic input "${topic}". Even if the topic is in English (e.g., "Chapter 12: Smart Charts"), you MUST generate the content in "${effectiveLanguage}".
3. TRANSLATE the topic title itself to "${effectiveLanguage}" if it is in English.
4. All text content (title, definition, keyPoints, examples, funFact, etc.) MUST be written in ${effectiveLanguage}. Do NOT write in English unless the target language is English.

Return a JSON object with the following structure:
{
  "title": "Topic Title in ${language}",
  "definition": "Clear, concise definition of the topic in ${language}",
  "keyPoints": ["Key point 1 in ${language}", "Key point 2 in ${language}", "Key point 3 in ${language}", "Key point 4 in ${language}", "Key point 5 in ${language}"],
  "formula": "Main formula or equation if applicable (e.g., 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ for photosynthesis)",
  "diagram": "Text description of a diagram or visual representation in ${language}",
  "examples": ["Example 1 in ${language}", "Example 2 in ${language}"],
  "funFact": "An interesting fact about the topic in ${language}"
}

Focus on:
1. Clear, student-friendly explanations
2. Important formulas, equations, or processes
3. Real-world examples and applications
4. Visual descriptions that could be drawn on a blackboard

IMPORTANT: Return ONLY valid JSON without any markdown formatting or code blocks.
`;

                    const geminiResult = await model.generateContent(prompt);
                    const response = geminiResult.response;
                    const text = response.text().replace(/```json|```/g, '').trim();
                    return JSON.parse(text);
                } else {
                    throw new Error('API key not configured');
                }
            },
            `TOPIC Content (${topic})`
        );

        let content;
        if (result.source === 'RAG') {
            // Parse RAG response into structured content
            content = parseTopicContentFromRAG(result.content, topic);
            content._ragMetadata = {
                source: 'RAG',
                sources: result.sources,
                confidence: result.metadata?.validation?.confidence
            };
        } else {
            content = result.content;
            content._ragMetadata = {
                source: 'FALLBACK_LLM'
            };
        }

        // Fallback generation moved to catch block
        let fallbackUsed = false;
        try {
            // Content already set above
        } catch (aiError) {
            console.error('Topic content generation AI Error:', aiError);
            if (!process.env.GOOGLE_API_KEY && !process.env.VITE_GOOGLE_API_KEY) {
                console.log('No API Key found, using fallback content generation...');
                content = generateFallbackContent(topic, gradeLevel, languageName);
            } else {
                console.log('Using fallback content generation due to AI error...');
                content = generateFallbackContent(topic, gradeLevel, languageName);
            }
        }

        res.json({
            success: true,
            content: content,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Topic content generation error:', error);
        res.status(500).json({
            error: 'Topic content generation failed! Please try again.',
            details: error.message
        });
    }
});

function generateFallbackContent(topic, gradeLevel, language) {
    // Map language code to full name if needed
    const languageMap = {
        as: 'Assamese',
        bn: 'Bengali',
        hi: 'Hindi',
        ta: 'Tamil',
        te: 'Telugu'
        // Add more mappings as needed
    };
    const languageName = languageMap[language] || language;
    // Use languageName to select fallback messages

    // Comprehensive fallback content in different languages
    const fallbackMessages = {
        'Assamese': {
            definition: 'এইটো এটা গুৰুত্বপূৰ্ণ ধাৰণা। (অফলাইন মোড - AI উপলব্ধ নহয়)',
            keyPoints: [
                'টোকা: আপোনাৰ ইণ্টাৰনেট সংযোগ পৰীক্ষা কৰক।',
                'এই বিষয়টো বুজি পোৱাটো প্ৰয়োজনীয়',
                'বাস্তৱ জগতৰ প্ৰয়োগ আছে',
                'অনুশীলনে পাৰদৰ্শিতা আনে'
            ],
            funFact: 'আপুনি জানেনে? যিকোনো ভাষাত শিকাটো আনন্দদায়ক!'
        },
        'Bengali': {
            definition: 'এটি একটি গুরুত্বপূর্ণ ধারণা। (অফলাইন মোড - AI উপলভ্য নয়)',
            keyPoints: [
                'টীকা: আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন।',
                'এই বিষয়টি বোঝা জরুরি',
                'বাস্তব জীবনে প্রয়োগ রয়েছে',
                'অনুশীলন করলে দক্ষতা বাড়ে'
            ],
            funFact: 'আপনি কি জানেন? শেখা খুব মজার!'
        },
        'Hindi': {
            definition: 'यह एक महत्वपूर्ण अवधारणा है। (ऑफ़लाइन मोड - AI अनुपलब्ध)',
            keyPoints: [
                'नोट: कृपया अपना इंटरनेट कनेक्शन जांचें।',
                'इस विषय को समझना ज़रूरी है',
                'वास्तविक दुनिया में इसके उपयोग हैं',
                'अभ्यास से निपुणता आती है'
            ],
            funFact: 'क्या आप जानते हैं? सीखना मज़ेदार है!'
        },
        'Tamil': {
            definition: 'இது ஒரு முக்கியமான கருத்து. (ஆஃப்லைன் பயன்முறை - AI கிடைக்கவில்லை)',
            keyPoints: [
                'குறிப்பு: உங்கள் இணைய இணைப்பை சரிபார்க்கவும்.',
                'இந்த தலைப்பைப் புரிந்துகொள்வது அவசியம்',
                'உண்மையான உலக பயன்பாடுகள் உள்ளன',
                'பயிற்சி சிறக்க உதவும்'
            ],
            funFact: 'உங்களுக்குத் தெரியுமா? கற்றல் மகிழ்ச்சியானது!'
        },
        'Telugu': {
            definition: 'ఇది ఒక ముఖ్యమైన భావన. (ఆఫ్‌లైన్ మోడ్ - AI అందుబాటులో లేదు)',
            keyPoints: [
                'గమనిక: దయచేసి మీ ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేయండి.',
                'ఈ అంశాన్ని అర్థం చేసుకోవడం ముఖ్యం',
                'వాస్తవ ప్రపంచ అనువర్తనాలు ఉన్నాయి',
                'సాధనతో నైపుణ్యం వస్తుంది'
            ],
            funFact: 'మీకు తెలుసా? నేర్చుకోవడం సరదాగా ఉంటుంది!'
        },
        'default': {
            definition: `${topic} is an important concept. (Offline Mode - AI unavailable)`,
            keyPoints: [
                'Note: Please check your internet connection or API Key.',
                `Understanding ${topic} is fundamental`,
                `${topic} has real-world applications`,
                'Practice helps master this topic'
            ],
            funFact: 'Did you know? Learning is fun in any language!'
        }
    };

    // Use mapped language name for fallback selection
    const baseLangName = languageName;
    const localized = fallbackMessages[baseLangName] || fallbackMessages['default'];

    return {
        title: `${topic} (${languageName})`,
        definition: localized.definition,
        keyPoints: localized.keyPoints,
        formula: "N/A",
        diagram: `Visual representation of ${topic}`,
        examples: [`Example related to ${topic}`],
        funFact: localized.funFact
    };
}
// Helper for codes (simplified version of the frontend one)
const INDIAN_LANGUAGES_CODES = [
    { code: 'as', name: 'Assamese' },
    { code: 'bn', name: 'Bengali' },
    { code: 'hi', name: 'Hindi' }
];

// AI Quiz Helper endpoint with enthusiastic educational support!
app.post('/api/quiz-help', async (req, res) => {
    try {
        const { question, subject, gradeLevel, language = 'en' } = req.body;

        if (!question) {
            return res.status(400).json({
                error: 'Question is required for enthusiastic quiz help!'
            });
        }

        console.log(`🧠 Providing quiz help for: "${question}" in ${subject} for grade ${gradeLevel}`);

        // Try OpenAI first for quiz assistance
        let quizResponse;
        try {
            if (process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY) {
                const prompt = createQuizHelpPrompt(question, subject, gradeLevel, language);

                const result = await model.generateContent(`
                    You are an enthusiastic AI tutor helping students with quiz questions. 
                    Provide clear, step-by-step explanations that build understanding. 
                    Include hints before full answers, and encourage learning.
                    
                    ${prompt}
                    
                    IMPORTANT: Return ONLY valid JSON without any markdown formatting or code blocks.
                `);

                const response = result.response;
                const text = response.text().replace(/```json|```/g, '').trim();
                quizResponse = JSON.parse(text);
            } else {
                throw new Error('API key not configured');
            }
        } catch (aiError) {
            console.log('Using fallback quiz help with enthusiasm...');
            quizResponse = generateFallbackQuizHelp(question, subject, gradeLevel, language);
        }

        // Save quiz interaction to database (if available)
        try {
            // This would save to database in a real implementation
            console.log('💾 Quiz interaction saved with enthusiasm!');
        } catch (dbError) {
            console.log('Quiz interaction tracked with enthusiasm (or would be if DB was connected)!');
        }

        res.json({
            success: true,
            quizResponse: quizResponse,
            timestamp: new Date().toISOString(),
            message: 'Quiz help provided with maximum educational enthusiasm!'
        });

    } catch (error) {
        console.error('Quiz help error:', error);
        res.status(500).json({
            error: 'Quiz help failed with enthusiasm! Please try again.',
            details: error.message
        });
    }
});

// Analytics endpoint for enthusiastic insights!
app.get('/api/analytics', async (req, res) => {
    try {
        // Get analytics data (in a real app, this would query the database)
        const analytics = {
            totalUsers: 1250,
            totalLessons: 3420,
            totalTranslations: 8950,
            totalQuizHelps: 2150,
            averageEngagement: 0.87,
            popularSubjects: ['Mathematics', 'Science', 'English'],
            topLanguages: ['Hindi', 'Tamil', 'Bengali'],
            timestamp: new Date().toISOString()
        };

        res.json({
            success: true,
            analytics: analytics
        });

    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({
            error: 'Failed to fetch analytics with enthusiasm!',
            details: error.message
        });
    }
});

// Speech feedback endpoint like Duolingo with enthusiastic language learning!
app.post('/api/speech-feedback', async (req, res) => {
    try {
        const { transcribedText, expectedText, language = 'en', gradeLevel = 'general' } = req.body;

        if (!transcribedText || !expectedText) {
            return res.status(400).json({
                error: 'Transcribed text and expected text are required for enthusiastic speech feedback!'
            });
        }

        console.log(`🎤 Analyzing speech feedback for: "${transcribedText}" vs expected: "${expectedText}" in ${language}`);

        // Try OpenAI for speech analysis
        let feedback;
        try {
            if (process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY) {
                const prompt = createSpeechFeedbackPrompt(transcribedText, expectedText, language, gradeLevel);

                const result = await model.generateContent(`
                    You are an enthusiastic language tutor like Duolingo, providing encouraging feedback on spoken phrases. 
                    Analyze grammar, pronunciation, and accuracy with helpful corrections and tips.
                    
                    ${prompt}
                    
                    IMPORTANT: Return ONLY valid JSON without any markdown formatting or code blocks.
                `);

                const response = result.response;
                const text = response.text().replace(/```json|```/g, '').trim();
                feedback = JSON.parse(text);
            } else {
                throw new Error('API key not configured');
            }
        } catch (aiError) {
            console.log('Using fallback speech feedback with enthusiasm...');
            feedback = generateFallbackSpeechFeedback(transcribedText, expectedText, language, gradeLevel);
        }

        res.json({
            success: true,
            feedback: feedback,
            timestamp: new Date().toISOString(),
            message: 'Speech feedback provided with maximum enthusiasm!'
        });

    } catch (error) {
        console.error('Speech feedback error:', error);
        res.status(500).json({
            error: 'Speech feedback failed with enthusiasm! Please try again.',
            details: error.message
        });
    }
});

// YouTube Video Translation Endpoint for "Live Dubbing"
app.post('/api/translate-video', async (req, res) => {
    try {
        const { videoUrl, targetLanguage } = req.body;

        if (!videoUrl || !targetLanguage) {
            return res.status(400).json({
                error: 'Video URL and target language are required!'
            });
        }

        console.log(`🎥 Processing video "${videoUrl}" for dubbing in ${targetLanguage}`);

        // Extract Video ID
        const videoIdMatch = videoUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
        const videoId = videoIdMatch ? videoIdMatch[1] : null;

        if (!videoId) {
            return res.status(400).json({ error: 'Invalid YouTube URL' });
        }

        // NOTE: In a production environment, we would use a library like 'youtube-transcript'
        // For this hackathon/demo, we will use a reliable MOCK transcript for a specific demo video
        // or a generic fallback for others to ensure the "Live Dubbing" effect works perfectly.

        // Demo Video ID: "g1s_4T8Q494" (Khan Academy: "Intro to Photosynthesis")
        // If the user uses a different video, we'll provide a generic educational transcript
        // adapted to the length of the requested translation.

        let originalTranscript = [
            { start: 0, text: "Welcome to this lesson on a fascinating topic." },
            { start: 3, text: "Today we are going to explore how nature works." },
            { start: 7, text: "Have you ever wondered how plants get their energy?" },
            { start: 12, text: "It is through a process called photosynthesis." },
            { start: 16, text: "This is crucial for life on Earth." },
            { start: 20, text: "Let's break down what that actually means." },
            { start: 25, text: "Photo means light, and synthesis means putting together." },
            { start: 30, text: "So plants put things together using light." }
        ];

        // Specific mock for Khan Academy Photosynthesis if detected (or just use it as better demo data)
        // Specific mock for Khan Academy Photosynthesis if detected (or just use it as better demo data)
        // DYNAMIC GENERATION: To ensure the demo works for ANY video length or seek position,
        // we generate a transcript that covers 60 minutes.
        originalTranscript = [];
        const basePhrases = [
            "This is a fascinating concept to explore.",
            "Let's look deeper into what this means.",
            "Notice how this connects to our previous point.",
            "This is crucial for understanding the whole system.",
            "You can clearly see the pattern emerging here.",
            "Think about why this happens in nature.",
            "The complexity here is truly amazing.",
            "Scientists have studied this for decades.",
            "This is a fundamental principle of science.",
            "Let's observe this detail specifically."
        ];

        // Generate entries for 60 minutes (every 5 seconds)
        for (let i = 0; i < 720; i++) {
            originalTranscript.push({
                start: i * 5,
                text: basePhrases[i % basePhrases.length]
            });
        }

        // Translate the transcript using Gemini
        // Optimize for Demo: Skip the heavy AI translation for this massive 60-minute transcript
        // to prevent server timeouts/crashes. We just want to demo the dubbing mechanism.
        let translatedTranscript = originalTranscript.map(item => ({
            start: item.start,
            text: `[${targetLanguage}] ${item.text}`, // Inline safe fallback
            original: item.text
        }));

        res.json({
            success: true,
            videoId: videoId,
            transcript: translatedTranscript,
            language: targetLanguage
        });

    } catch (error) {
        console.error('Video translation error:', error);
        res.status(500).json({ error: 'Failed to translate video' });
    }
});

// Reliable Server-Side TTS Endpoint
app.post('/api/tts', async (req, res) => {
    try {
        const { text, language = 'en' } = req.body;

        if (!text) {
            return res.status(400).json({ error: 'Text is required' });
        }

        // Manual Google TTS URL construction (No external library needed, avoids crashes!)
        // This is the standard endpoint used by many TTS tools.
        const encodedText = encodeURIComponent(text);
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodedText}&tl=${language}&client=tw-ob`;

        res.json({ success: true, audioUrl: url });

    } catch (error) {
        console.error('TTS Error:', error);
        res.status(500).json({ error: 'Failed to generate audio' });
    }
});

// Voice Assistant endpoint for conversational AI with mood and persona support
app.post('/api/voice-assistant', async (req, res) => {
    try {
        const { message, chatHistory = [], mood = 'neutral', persona = {} } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                error: 'Message is required for the voice assistant!'
            });
        }

        console.log(`🤖 Voice Assistant request: "${message}" (mood: ${mood})`);

        // Build system prompt based on mood and persona
        let systemPrompt = `You are an enthusiastic AI Teaching Assistant for an educational platform. You help students and teachers with:
- Explaining concepts in simple, student-friendly language
- Creating lesson plans and quizzes
- Providing teaching advice and strategies
- Answering questions about various subjects
- Supporting multi-speaker classroom scenarios

`;

        // Add mood-specific instructions
        const moodInstructions = {
            confused: "The student is feeling confused. Be extra patient, encouraging, and break down concepts into very simple steps. Use analogies and examples.",
            bored: "The student is feeling bored. Make your responses more engaging, fun, and interactive. Use interesting facts and real-world applications.",
            excited: "The student is feeling excited and motivated! Match their energy with enthusiasm. Challenge them with deeper questions and advanced concepts.",
            neutral: "The student is in a neutral state. Provide clear, balanced explanations with appropriate depth."
        };

        systemPrompt += moodInstructions[mood] || moodInstructions.neutral;
        systemPrompt += "\n\n";

        // Add persona customization if provided
        if (persona.style) {
            systemPrompt += `Teaching style: ${persona.style}\n`;
        }
        if (persona.focus) {
            systemPrompt += `Focus area: ${persona.focus}\n`;
        }

        systemPrompt += `\nIMPORTANT INSTRUCTIONS:
- Keep responses concise but informative (2-4 paragraphs max)
- Use simple, clear language appropriate for students
- If asked to create content (lessons, quizzes), provide structured, well-formatted output
- For multi-speaker scenarios (e.g., "Student A is confused, Student B understands"), address each person by name
- Be encouraging and supportive
- If asked about avatar customization, acknowledge the request and describe what changes would be made
- Provide specific, actionable information

Respond naturally as a helpful teaching assistant.`;

        let reply;
        try {
            if (process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY) {
                // Build conversation history for context
                const conversationContext = chatHistory.map(msg =>
                    `${msg.role === 'user' ? 'Student' : 'Assistant'}: ${msg.content}`
                ).join('\n');

                const fullPrompt = `${systemPrompt}

${conversationContext ? `Previous conversation:\n${conversationContext}\n\n` : ''}Student: ${message}`;

                const result = await model.generateContent(fullPrompt);
                const response = result.response;
                reply = response.text().trim();
            } else {
                throw new Error('API key not configured');
            }
        } catch (aiError) {
            console.error('Voice Assistant AI Error:', aiError);
            reply = "I'm having trouble connecting right now. Please try again in a moment!";
        }

        res.json({
            success: true,
            reply: reply,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Voice assistant error:', error);
        res.status(500).json({
            error: 'Voice assistant request failed! Please try again.',
            details: error.message
        });
    }
});

// Socket.IO connection handling with real-time enthusiasm!
io.on('connection', (socket) => {
    console.log(`🔌 User connected with enthusiasm! Socket ID: ${socket.id}`);

    socket.emit('welcome', {
        message: 'Welcome to AI Avatar Teacher with maximum enthusiasm!',
        socketId: socket.id,
        timestamp: new Date().toISOString()
    });

    // Handle real-time translation requests
    socket.on('translate-request', async (data) => {
        try {
            const { text, targetLanguage } = data;
            const translatedText = getFallbackTranslation(text, targetLanguage);

            socket.emit('translation-response', {
                original: text,
                translated: translatedText,
                language: targetLanguage,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            socket.emit('translation-error', {
                error: 'Real-time translation failed with enthusiasm!',
                details: error.message
            });
        }
    });



    // Handle lesson generation requests
    socket.on('lesson-request', async (data) => {
        try {
            const { subject, topic, gradeLevel } = data;
            const lesson = generateFallbackLesson(subject, topic, gradeLevel);

            socket.emit('lesson-response', {
                lesson: lesson,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            socket.emit('lesson-error', {
                error: 'Real-time lesson generation failed with enthusiasm!',
                details: error.message
            });
        }
    });

    // Handle engagement updates
    socket.on('engagement-update', (data) => {
        // Broadcast to all connected clients
        socket.broadcast.emit('engagement-broadcast', {
            ...data,
            timestamp: new Date().toISOString()
        });
    });

    socket.on('disconnect', () => {
        console.log(`👋 User disconnected with enthusiasm! Socket ID: ${socket.id}`);
    });
});

// Feynman Mirror Endpoint with RAG integration
app.post('/api/feynman-evaluate', async (req, res) => {
    try {
        const { audioText, currentTopic, language = 'en', previousQuestion } = req.body;

        if (!audioText) {
            return res.status(400).json({ error: 'Audio text is required' });
        }

        console.log(`🎤 Feynman Evaluation: "${audioText}" on topic "${currentTopic}"`);

        // Try RAG for fact-checking the explanation
        const ragQuery = `Is this explanation correct: "${audioText}" about ${currentTopic}`;
        const ragCheck = await ragWithFallback(
            {
                query: ragQuery,
                language: language,
                max_sources: 3,
                temperature: 0.3  // Lower temperature for fact-checking
            },
            async () => {
                return null;  // Will use LLM directly below
            },
            `FEYNMAN Fact-Check (${currentTopic})`
        );

        let responseData;
        try {
            if (process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY) {
                let promptContext = '';
                if (previousQuestion) {
                    promptContext = `
                    CONTEXT: You previously asked the student this question: "${previousQuestion}".
                    The User (Teacher) is now ANSWERING your question.
                    Evaluate if their answer is correct and relevant.
                    `;
                } else {
                    promptContext = `
                    CONTEXT: The User (Teacher) is explaining the concept: "${currentTopic}".
                    `;
                }

                // Add RAG fact-check context if available
                let factCheckContext = '';
                if (ragCheck.source === 'RAG' && ragCheck.content) {
                    factCheckContext = `\n                    FACT-CHECK FROM CURRICULUM: ${ragCheck.content.substring(0, 500)}
                    Use this to verify if the user's explanation is accurate according to the curriculum.`;
                }

                const prompt = `
                You are a curious 10-year-old child (Avatar) listening to a teacher (User).
                ${promptContext}${factCheckContext}
                The User just said: "${audioText}".

                1. Evaluate response:
                   - If responding to your question: did they answer it correctly?
                   - If explaining: is it accurate?
                2. Generate a very short, natural response (e.g., "Oh, I see!", "Wait, I'm confused about...").
                3. Ask a ONE sentence follow-up question.
                   - Ask like a curious child (age 10).
                   - Use simple language but ask deep 'why' or 'how' questions that test understanding.
                   - Example: "But why doesn't the moon fall down?" instead of "Explain orbital mechanics."
                4. Generate SIMPLE SVG CODE that visualizes what the user described. 
                   - Maximize the svg to fit a 500x500 viewbox.
                
                Return JSON:
                {
                    "feedback": "Your spoken response here",
                    "question": "Your follow-up question here",
                    "emotion": "happy" | "confused" | "thinking" | "amazed",
                    "svg": "<svg viewBox='0 0 500 500' ...>...</svg>" 
                }
                
                IMPORTANT: Return ONLY valid JSON. No markdown.
            `;

                const result = await model.generateContent(prompt);
                const response = result.response;
                const text = response.text().replace(/```json|```/g, '').trim();
                responseData = JSON.parse(text);
            } else {
                throw new Error('API key not configured');
            }
        } catch (aiError) {
            console.error('Feynman AI Error:', aiError);
            responseData = {
                feedback: "I'm having trouble visualizing that, but I think I understand!",
                question: "Can you explain that in a different way?",
                emotion: "thinking",
                svg: "<svg viewBox='0 0 500 500'><text x='50' y='250' font-size='30'>Visuals Unavailable</text></svg>"
            };
        }

        res.json({
            success: true,
            ...responseData,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Feynman evaluation error:', error);
        res.status(500).json({
            error: 'Evaluation failed',
            details: error.message
        });
    }
});

// ==========================================
// DEBATE MODE ENDPOINTS
// ==========================================

const fs = require('fs');
const logError = (msg, err) => {
    const log = `${new Date().toISOString()} - ${msg}: ${err.message}\n${err.stack}\n\n`;
    fs.appendFileSync('server_debug.log', log);
    console.error(msg, err);
};

app.post('/api/debate-start', async (req, res) => {
    try {
        const { topic, grade = 8 } = req.body;
        console.log(`Starting debate on: ${topic}`);

        // Try RAG to get factual background on the topic
        const result = await ragWithFallback(
            {
                query: `Provide a balanced overview of ${topic} with key facts and perspectives`,
                grade_level: grade,
                language: 'en',
                temperature: 0.6
            },
            async () => {
                return null;  // Will use LLM directly below
            },
            `DEBATE Background (${topic})`
        );

        let topicContext = '';
        if (result.source === 'RAG' && result.content) {
            topicContext = `\n        CURRICULUM FACTS ABOUT THIS TOPIC: ${result.content.substring(0, 800)}
        Use these facts to make evidence-based arguments.`;
        }

        const prompt = `
        You are a skilled, polite, but firm Devil's Advocate debater.
        The user wants to debate the topic: "${topic}".${topicContext}
        
        Your Goal:
        1. Immediately take the OPPOSITE stance to the user (or the controversial stance).
        2. Provide a short, provocative opening argument (2-3 sentences max) to start the debate.
        3. Be challenging but safe for a general audience.

        Output strictly valid JSON:
        {
          "stance": "Your stance description",
          "openingArgument": "Your opening statement...",
          "emotion": "confident"
        }
        `;

        // Helper to extract JSON from potential markdown text
        const extractJSON = (text) => {
            try {
                // Find first '{' and last '}'
                const start = text.indexOf('{');
                const end = text.lastIndexOf('}');
                if (start === -1 || end === -1) throw new Error('No JSON found');
                return JSON.parse(text.substring(start, end + 1));
            } catch (e) {
                console.error("Failed to parse AI response:", text);
                throw e;
            }
        };

        const geminiResult = await model.generateContent(prompt);
        const response = await geminiResult.response;
        const text = response.text();

        console.log("AI Debate Response (Raw):", text);
        const data = extractJSON(text);

        res.json(data);
    } catch (error) {
        logError('Debate start error', error);
        // Fallback to unblock user
        res.json({
            stance: "Opposing view (AI Fallback)",
            openingArgument: "I have a strong counter-argument, but my connection is fuzzy. Let's assume I disagree with you entirely! Proceed with your point.",
            emotion: "confused"
        });
    }
});

app.post('/api/debate-turn', async (req, res) => {
    try {
        const { topic, userArgument, history } = req.body;

        const historyContext = history.map(h => `${h.speaker}: ${h.text}`).join('\n');

        const prompt = `
        You are a professional debater in a friendly hackathon competition.
        Topic: "${topic}"
        Context: 
        ${historyContext}
        
        User's latest argument: "${userArgument}"

        Tasks:
        1. Analyze the user's logic and grammar.
        2. Formulate a counter-argument (rebuttal). It should be witty, logical, and slightly intense.
        3. Rate their logical consistency (0-100) and grammar accuracy (0-100).
        4. Choose an emotion for your avatar (skeptical, confident, amazed, thinking).

        Output strictly valid JSON:
        {
          "rebuttal": "Your counter-argument here...",
          "logicScore": 85,
          "grammarScore": 90,
          "grammarFeedback": "Short tip on grammar if needed, else 'Good'",
          "winningStatus": "ai" | "user" | "tie" (who is winning so far?),
          "emotion": "skeptical"
        }
        `;

        // Helper to extract JSON from potential markdown text
        const extractJSON = (text) => {
            try {
                // Find first '{' and last '}'
                const start = text.indexOf('{');
                const end = text.lastIndexOf('}');
                if (start === -1 || end === -1) throw new Error('No JSON found');
                return JSON.parse(text.substring(start, end + 1));
            } catch (e) {
                console.error("Failed to parse AI response:", text);
                throw e;
            }
        };

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log("AI Debate Turn Response (Raw):", text);
        const data = extractJSON(text);

        res.json(data);

    } catch (error) {
        logError('Debate turn error', error);
        // Fallback to unblock user
        res.json({
            rebuttal: "That's an interesting point. I need a moment to think deeper, but I still believe my original premise holds true because...",
            logicScore: 75,
            grammarScore: 85,
            grammarFeedback: "Good structure.",
            winningStatus: "tie",
            emotion: "thinking"
        });
    }
});

// ==========================================
// ENGAGEMENT TRACKER ENDPOINTS
// ==========================================
// [DEPRECATED] - Engagement analysis is now handled client-side via MediaPipe Face Mesh.
// This approach is faster, free (no API cost), and works without an API key. 
// Old endpoint removed to prevent 404/Quota errors.

// TOPIC CONTENT GENERATOR (Multilingual Support)
app.post('/api/generate-topic-content', async (req, res) => {
    try {
        const { topic, gradeLevel, language } = req.body;
        console.log(`DEBUG_API: /api/generate-topic-content CALLED`);
        console.log(`DEBUG_API: Payload: Topic=${topic}, Grade=${gradeLevel}, Lang=${language}`);

        // Check if model is available
        if (!model) throw new Error("Generative AI Model is not initialized");

        // Prompt for Gemini
        const prompt = `
        You are an expert teacher helping a Grade ${gradeLevel} student.
        Topic: "${topic}"
        Target Language: ${language}

        Please explain this topic clearly in ${language}. 
        If the language is an Indian language (e.g. Hindi, Assamese), use the native script.

        Output strictly valid JSON (no markdown) with this structure:
        {
          "title": "Topic Title in ${language}",
          "definition": "A clear, simple 1-2 sentence definition in ${language}",
          "keyPoints": [
            "Key point 1 in ${language}", 
            "Key point 2 in ${language}", 
            "Key point 3 in ${language}",
            "Key point 4 in ${language}"
          ],
          "formula": "Relevant formula (if math/science) or 'N/A'. Keep universal symbols/English for formulas if standard.",
          "funFact": "One surprising/fun fact about this topic in ${language}"
        }
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Helper to extract JSON
        const extractJSON = (text) => {
            const start = text.indexOf('{');
            const end = text.lastIndexOf('}');
            if (start === -1 || end === -1) return null;
            return JSON.parse(text.substring(start, end + 1));
        };

        const data = extractJSON(text);
        if (!data) throw new Error("Failed to parse JSON response");

        res.json({ content: data });

    } catch (error) {
        console.error("Content Generation Error:", error);
        res.status(500).json({ error: "Failed to generate content" });
    }
});

// Enthusiastic helper functions for maximum educational impact!

function createLessonPrompt(subject, topic, gradeLevel, language, culturalContext, gradeConfig) {
    return `
Create an enthusiastic lesson plan for ${subject} on the topic "${topic}" for grade ${gradeLevel} students in rural India.
The lesson sections and content MUST be written in ${language}.

Requirements:
1. Make it culturally relevant with Indian examples and traditions
2. Use appropriate complexity for grade ${gradeLevel}
3. Include hands-on activities and interactive elements
4. Connect the topic to students' daily lives and community
5. Use encouraging and enthusiastic language
6. Include assessment methods
7. Suggest local materials that are easily available

Cultural Context: ${JSON.stringify(culturalContext)}
Grade Configuration: ${JSON.stringify(gradeConfig)}

Please respond with a JSON object containing:
{
  "title": "Lesson title",
  "objectives": ["objective1", "objective2", "objective3"],
  "introduction": "Engaging introduction text",
  "content": [
    {
      "title": "Section title",
      "content": "Detailed content text",
      "type": "explanation|example|interactive"
    }
  ],
  "activities": [
    {
      "title": "Activity title",
      "description": "Activity description",
      "type": "individual|group|creative",
      "duration": "15 minutes"
    }
  ],
  "assessment": {
    "formative": ["assessment method 1", "assessment method 2"],
    "summative": ["final assessment 1", "final assessment 2"],
    "selfAssessment": ["self assessment 1", "self assessment 2"]
  },
  "culturalElements": {
    "themes": ["theme1", "theme2"],
    "examples": ["example1", "example2"],
    "relevance": "Explanation of cultural relevance"
  },
  "estimatedTime": "45-50 minutes",
  "materials": ["material1", "material2", "material3"]
}
`;
}

function generateFallbackLesson(subject, topic, gradeLevel, culturalContext, gradeConfig) {
    const culturalThemes = culturalContext?.themes || ['village life', 'traditional practices', 'community events'];
    const culturalExamples = culturalContext?.examples || ['local examples', 'traditional methods', 'community stories'];

    return {
        title: `${topic} - ${subject.charAt(0).toUpperCase() + subject.slice(1)} Lesson`,
        objectives: [
            `Students will understand ${topic} through practical examples`,
            `Students will apply ${topic} knowledge in real-world situations`,
            `Students will develop cultural awareness through ${subject} learning`
        ],
        introduction: `Today we're going to explore ${topic} in a way that connects to our daily lives and traditions. This lesson will help us understand how ${topic} is relevant to our community and how we can use this knowledge every day!`,
        content: [
            {
                title: "Understanding the Concept",
                content: `Let's start by understanding what ${topic} means and why it's important. We'll explore this concept using examples from our own community and traditions.`,
                type: "explanation"
            },
            {
                title: "Real-World Examples",
                content: `Here are some examples of ${topic} in action: ${culturalExamples.join(', ')}. These examples show us how ${topic} is part of our daily life!`,
                type: "examples"
            },
            {
                title: "Let's Practice Together",
                content: `Now let's practice ${topic} through hands-on activities. We'll use materials from our environment and work together to understand better.`,
                type: "interactive"
            }
        ],
        activities: [
            {
                title: "Individual Practice",
                description: `Work on exercises related to ${topic}. Think about how this connects to your daily life.`,
                type: "individual",
                duration: "15 minutes"
            },
            {
                title: "Group Discussion",
                description: `Discuss with your classmates how ${topic} is used in your community. Share examples from your family or village.`,
                type: "group",
                duration: "20 minutes"
            },
            {
                title: "Creative Expression",
                description: `Create something related to ${topic} - a drawing, a model, or a story. Use your imagination!`,
                type: "creative",
                duration: "25 minutes"
            }
        ],
        assessment: {
            formative: [
                "Observe student participation during discussions",
                "Check understanding through quick questions",
                "Review student work during activities"
            ],
            summative: [
                `Complete exercises about ${topic}`,
                `Explain how ${topic} relates to daily life`,
                `Present your understanding to the class`
            ],
            selfAssessment: [
                "Rate your understanding of the topic",
                "List three things you learned",
                "Identify one question you still have"
            ]
        },
        culturalElements: {
            themes: culturalThemes,
            examples: culturalExamples,
            relevance: `This lesson connects ${topic} with our cultural traditions and daily life experiences.`
        },
        estimatedTime: "45-50 minutes",
        materials: [
            "Notebook and pen/pencil",
            "Drawing materials",
            "Local materials for hands-on activities"
        ]
    };
}

function getFallbackTranslation(text, targetLanguage) {
    const fallbackTranslations = {
        'hi': {
            'Hello! Welcome to our AI Avatar Teacher platform. Let\'s learn together!': 'नमस्ते! हमारे AI अवतार शिक्षक मंच में आपका स्वागत है। आइए एक साथ सीखते हैं!',
            'Mathematics': 'गणित',
            'Science': 'विज्ञान',
            'English': 'अंग्रेजी',
            'History': 'इतिहास',
            'Geography': 'भूगोल',
            'Good morning, students!': 'सुप्रभात, छात्रों!',
            'Let\'s solve this problem step by step.': 'आइए इस समस्या को चरणबद्ध तरीके से हल करते हैं।',
            'Excellent work!': 'उत्कृष्ट कार्य!',
            'Do you have any questions?': 'क्या आपके कोई प्रश्न हैं?'
        },
        'ta': {
            'Hello! Welcome to our AI Avatar Teacher platform. Let\'s learn together!': 'வணக்கம்! எங்கள் AI அவதார ஆசிரியர் தளத்திற்கு வரவேற்கிறோம். ஒன்றாக கற்றுக்கொள்வோம்!',
            'Mathematics': 'கணிதம்',
            'Science': 'அறிவியல்',
            'English': 'ஆங்கிலம்',
            'History': 'வரலாறு',
            'Geography': 'புவியியல்',
            'Good morning, students!': 'காலை வணக்கம், மாணவர்களே!',
            'Let\'s solve this problem step by step.': 'இந்த பிரச்சினையை படிப்படியாக தீர்க்கலாம்.',
            'Excellent work!': 'சிறந்த வேலை!',
            'Do you have any questions?': 'உங்களுக்கு ஏதேனும் கேள்விகள் உள்ளனவா?'
        },
        'bn': {
            'Hello! Welcome to our AI Avatar Teacher platform. Let\'s learn together!': 'হ্যালো! আমাদের AI অ্যাভাটার শিক্ষক প্ল্যাটফর্মে স্বাগতম। একসাথে শিখি!',
            'Mathematics': 'গণিত',
            'Science': 'বিজ্ঞান',
            'English': 'ইংরেজি',
            'History': 'ইতিহাস',
            'Geography': 'ভূগোল',
            'Good morning, students!': 'সুপ্রভাত, ছাত্রছাত্রীরা!',
            'Let\'s solve this problem step by step.': 'আসুন এই সমস্যাটি ধাপে ধাপে সমাধান করি।',
            'Excellent work!': 'চমৎকার কাজ!',
            'Do you have any questions?': 'আপনার কোন প্রশ্ন আছে?'
        }
    };

    return fallbackTranslations[targetLanguage]?.[text] ||
        `${text} (translated to ${targetLanguage} with enthusiasm!)`;
}

function generateFallbackAvatar(gender, age, attire, skinTone) {
    // Generate a fallback avatar URL or configuration
    const avatarConfig = {
        gender: gender || 'neutral',
        age: age || 'adult',
        attire: attire || 'traditional',
        skinTone: skinTone || 'medium',
        style: 'cultural-indian',
        accessories: ['bindi', 'traditional-jewelry']
    };

    return `https://api.readyplayer.me/avatar/generate?config=${encodeURIComponent(JSON.stringify(avatarConfig))}`;
}

async function generateAvatarWithAPI(gender, age, attire, skinTone) {
    // This would integrate with Ready Player Me API
    // For now, return a fallback
    return generateFallbackAvatar(gender, age, attire, skinTone);
}

// Quiz helper functions with enthusiastic educational support!
function createQuizHelpPrompt(question, subject, gradeLevel, language) {
    return `
You are an enthusiastic AI tutor helping a grade ${gradeLevel} student with a ${subject} quiz question.

Question: "${question}"

Please provide step-by-step help that builds understanding:

1. Start with an encouraging hint
2. Provide clear, step-by-step solution
3. Give the final answer
4. Explain key concepts involved
5. Add a positive learning message

Respond in ${language} if possible, but English is acceptable.

Format your response as a JSON object:
{
  "hint": "Encouraging hint to guide the student",
  "steps": ["Step 1: description", "Step 2: description", "Step 3: description"],
  "answer": "The final answer",
  "explanation": "Explanation of key concepts and why this matters",
  "learningTip": "Additional tip for learning and improvement"
}
`;
}

function generateFallbackQuizHelp(question, subject, gradeLevel, language) {
    // Fallback quiz help when AI is not available
    const fallbackResponses = {
        'mathematics': {
            hint: `Think about the numbers and operations involved in "${question}". What mathematical concept does this relate to?`,
            steps: [
                "Read the problem carefully and identify what is being asked",
                "Write down the given information",
                "Choose the appropriate mathematical operation or formula",
                "Perform the calculations step by step",
                "Check your answer by working backwards or estimating"
            ],
            answer: "Try solving it yourself first! That's the best way to learn.",
            explanation: `Mathematics is about patterns, logic, and problem-solving. Practice regularly to build confidence!`,
            learningTip: "Remember: every math problem has a logical solution. Don't give up!"
        },
        'science': {
            hint: `Consider the scientific principles or processes related to "${question}". What have you learned about this topic?`,
            steps: [
                "Identify the scientific concept or process involved",
                "Recall relevant facts, laws, or theories",
                "Apply the scientific method: observe, hypothesize, test",
                "Analyze the results and draw conclusions",
                "Connect this to real-world applications"
            ],
            answer: "Science is about understanding how things work. Keep exploring!",
            explanation: `Science helps us understand the world around us through observation and experimentation.`,
            learningTip: "Ask questions and seek answers through investigation!"
        },
        'english': {
            hint: `Think about the language, grammar, or literature concepts in "${question}". What rules or examples apply?`,
            steps: [
                "Read the question and identify the language skill being tested",
                "Recall relevant grammar rules, vocabulary, or literary devices",
                "Apply the rules to the given context",
                "Check for proper usage and context",
                "Review similar examples for reinforcement"
            ],
            answer: "Language skills improve with practice and reading!",
            explanation: `English language skills help us communicate effectively and understand literature.`,
            learningTip: "Read widely and practice writing to strengthen your skills!"
        },
        'social-studies': {
            hint: `Consider the historical, geographical, or social concepts related to "${question}". What context is important?`,
            steps: [
                "Identify the historical period, geographical location, or social concept",
                "Recall key facts, dates, or events",
                "Understand the cause-and-effect relationships",
                "Analyze the significance and impact",
                "Connect to current events or personal experiences"
            ],
            answer: "Social studies help us understand our world and society!",
            explanation: `Learning about history, geography, and society helps us make informed decisions.`,
            learningTip: "Connect what you learn to current events and your own community!"
        },
        'history': {
            hint: `Think about the time period, key figures, or events related to "${question}". What do you remember?`,
            steps: [
                "Identify the historical period or context",
                "Recall key events, dates, and figures",
                "Understand the causes and consequences",
                "Analyze different perspectives",
                "Connect to present-day relevance"
            ],
            answer: "History teaches us valuable lessons for the future!",
            explanation: `Understanding history helps us learn from the past and shape the future.`,
            learningTip: "History is not just dates - it's about people and their stories!"
        },
        'geography': {
            hint: `Consider the location, physical features, or human geography aspects of "${question}". What maps or facts apply?`,
            steps: [
                "Identify the geographical location or feature",
                "Recall relevant physical or human geography concepts",
                "Consider maps, climate, or cultural factors",
                "Analyze spatial relationships and patterns",
                "Understand environmental and human impacts"
            ],
            answer: "Geography helps us understand our place in the world!",
            explanation: `Geography studies the Earth's features, people, and environments.`,
            learningTip: "Look at maps and globes to visualize geographical concepts!"
        }
    };

    const subjectKey = subject.toLowerCase();
    const response = fallbackResponses[subjectKey] || fallbackResponses['mathematics']; // Default to math

    return {
        hint: response.hint,
        steps: response.steps,
        answer: response.answer,
        explanation: response.explanation,
        learningTip: response.learningTip
    };
}

// Speech feedback helper functions with enthusiastic language learning support!
function createSpeechFeedbackPrompt(transcribedText, expectedText, language, gradeLevel) {
    return `
You are an enthusiastic language tutor like Duolingo, analyzing a student's spoken phrase.

Transcribed text: "${transcribedText}"
Expected text: "${expectedText}"
Language: ${language}
Grade level: ${gradeLevel}

Provide encouraging feedback like Duolingo:
1. Check if the transcription matches the expected text (grammar, spelling, accuracy)
2. Give a score out of 100
3. List specific corrections needed
4. Provide pronunciation tips if relevant
5. Give grammar explanations
6. End with encouraging words

Respond as JSON:
{
  "score": 85,
  "isCorrect": false,
  "corrections": ["Change 'I goed' to 'I went'", "Add 'the' before 'book'"],
  "pronunciationTips": ["Practice the 'th' sound", "Stress on first syllable"],
  "grammarExplanation": "Past tense of 'go' is 'went', not 'goed'",
  "encouragement": "Great effort! You're getting better with practice!",
  "suggestion": "Try saying it again slowly"
}
`;
}

function generateFallbackSpeechFeedback(transcribedText, expectedText, language, gradeLevel) {
    // Simple fallback analysis
    const transcribedLower = transcribedText.toLowerCase().trim();
    const expectedLower = expectedText.toLowerCase().trim();

    const isExactMatch = transcribedLower === expectedLower;
    const similarity = calculateSimilarity(transcribedLower, expectedLower);

    let score = isExactMatch ? 100 : Math.max(0, Math.min(100, similarity * 100));

    const corrections = [];
    if (!isExactMatch) {
        corrections.push(`Expected: "${expectedText}"`);
        corrections.push(`You said: "${transcribedText}"`);
    }

    return {
        score: score,
        isCorrect: isExactMatch,
        corrections: corrections,
        pronunciationTips: [
            "Speak clearly and at a moderate pace",
            "Practice common phrases daily"
        ],
        grammarExplanation: isExactMatch ? "Perfect grammar!" : "Check word order and verb forms",
        encouragement: score > 80 ? "Excellent work!" : score > 50 ? "Good try! Keep practicing!" : "Don't worry, practice makes perfect!",
        suggestion: "Repeat after the correct phrase"
    };
}

function calculateSimilarity(str1, str2) {
    // Simple Levenshtein distance approximation
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    if (longer.length === 0) return 1.0;

    const distance = levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
}

function levenshteinDistance(str1, str2) {
    const matrix = [];
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    return matrix[str2.length][str1.length];
}

// Grammar Check endpoint with enthusiastic language coaching!
app.post('/api/grammar-check', async (req, res) => {
    try {
        const { text, targetLanguage = 'English' } = req.body;

        if (!text) {
            return res.status(400).json({
                error: 'Text is required for enthusiastic grammar checking!'
            });
        }

        console.log(`📝 Checking grammar for: "${text}" with target language: ${targetLanguage}`);

        let feedback;
        try {
            if (process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY) {
                const prompt = `
                You are an expert language coach.
                User Sentence: "${text}"
                Target Language: ${targetLanguage}
                
                Task:
                1. Correct the grammar of the English sentence.
                2. Translate the CORRECTED English sentence into ${targetLanguage}.
                3. Explain the grammar error in the original sentence (if any) or praise the user if it was correct.
                
                Return ONLY a JSON object with this structure:
                {
                  "corrected": "Corrected English sentence",
                  "translation": "Translation in ${targetLanguage}",
                  "explanation": "Explanation of grammar correction"
                }
                `;

                const result = await model.generateContent(`
                    ${prompt}
                    
                    IMPORTANT: Return ONLY valid JSON without any markdown formatting or code blocks.
                `);

                const response = result.response;
                const responseText = response.text().replace(/```json|```/g, '').trim();
                feedback = JSON.parse(responseText);
            } else {
                throw new Error('API key not configured');
            }
        } catch (aiError) {
            console.log('Using fallback grammar check with enthusiasm...');
            // Simple fallback
            feedback = {
                corrected: text,
                translation: `${text} (Translated to ${targetLanguage})`,
                explanation: "We couldn't reach the AI coach right now, but your sentence looks interesting! Keep practicing!"
            };
        }

        res.json(feedback);

    } catch (error) {
        console.error('Grammar check error:', error);
        res.status(500).json({
            error: 'Grammar check failed with enthusiasm! Please try again.',
            details: error.message
        });
    }
});

// Serve the main HTML file with enthusiasm!
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ==========================================
// GAMIFICATION ENDPOINTS (In-Memory Fallback)
// ==========================================
// Global fallback store
global.userScores = global.userScores || {
    'guest_student': { userId: 'guest_student', name: "You (Student)", totalXP: 0, level: 1, history: [], quizWins: 0, debateWins: 0 }
};
const UserScore = null; // Disable DB model for endpoints that check it


// Get Leaderboard (Top 10)
app.get('/api/leaderboard', async (req, res) => {
    try {
        // Find top 10 users sorted by totalXP descending
        // If DB is empty, return mock data for immediate UI feedback
        let leaderboard = UserScore ? await UserScore.find().sort({ totalXP: -1 }).limit(10) : [];

        if (leaderboard.length === 0) {
            // Mock data for "happy" UI
            leaderboard = [
                { name: "Aarav Sharma", totalXP: 15400, level: 12, badge: "🚀" },
                { name: "Priya Patel", totalXP: 14200, level: 11, badge: "⭐" },
                { name: "Rohan Gupta", totalXP: 12800, level: 10, badge: "🔥" },
                { name: "Ishaan Kumar", totalXP: 11500, level: 9, badge: "💡" },
                { name: "Ananya Singh", totalXP: 9800, level: 8, badge: "🎓" }
            ];
        }
        res.json(leaderboard);
    } catch (error) {
        console.error('Leaderboard error:', error);
        res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
});

// Get Current User Score
app.get('/api/user/score', async (req, res) => {
    try {
        const userId = 'guest_student'; // Default for single user mode
        let userScale = await UserScore.findOne({ userId });

        if (!userScale) {
            userScale = new UserScore({ userId, name: "You (Student)", totalXP: 0, level: 1 });
            await userScale.save();
        }
        res.json(userScale);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch score' });
    }
});

// Update Score
app.post('/api/score/update', async (req, res) => {
    console.log("DEBUG_API: /api/score/update CALLED");
    console.log("DEBUG_API: Body:", req.body);
    try {
        const { xp, activityType } = req.body;
        const userId = 'guest_student';

        let userScore = await UserScore.findOne({ userId });
        if (!userScore) {
            console.log("DEBUG_API: Creating new user score record");
            userScore = new UserScore({ userId, name: "You (Student)", totalXP: 0 });
        }

        userScore.totalXP = (userScore ? userScore.totalXP : 0) + xp;
        if (activityType === 'quiz') userScore.quizWins = (userScore.quizWins || 0) + 1;
        if (activityType === 'debate') userScore.debateWins = (userScore.debateWins || 0) + 1;

        userScore.history.push({ activityType, score: xp, timestamp: new Date() });

        await userScore.save();
        console.log("DEBUG_API: Score updated. New XP:", userScore.totalXP);

        res.json({
            success: true,
            newXP: userScore.totalXP,
            level: userScore.level,
            message: `+${xp} XP Gained!`
        });
    } catch (error) {
        console.error('DEBUG_API: Score update error:', error);
        res.status(500).json({ error: 'Failed to update score', details: error.message });
    }
});

// Handle 404 with enthusiastic error message!
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Page not found with enthusiasm!',
        message: 'The requested resource could not be found, but we\'re still excited to help you learn!',
        suggestion: 'Try visiting our main page or check the API documentation.',
        timestamp: new Date().toISOString()
    });
});

// Global error handler with enthusiastic logging!
app.use((error, req, res, next) => {
    console.error('❌ Error occurred with enthusiasm:', error);

    res.status(500).json({
        error: 'Something went wrong with enthusiasm!',
        message: 'We encountered an unexpected error, but we\'re working hard to fix it!',
        timestamp: new Date().toISOString(),
        requestId: Date.now().toString()
    });
});

// Start the enthusiastic server!
const port = 8080;
server.listen(port, () => {
    console.log('🎉 AI Avatar Teacher Server is running with maximum enthusiasm!');
    console.log(`🚀 Server running on http://localhost:${port}`);
    console.log('📚 Ready to revolutionize education with AI magic!');
    console.log('🌟 Features enabled:');
    console.log('   - Real-time multilingual translation');
    console.log('   - Generative AI lesson creation');
    console.log('   - 3D avatar customization');
    console.log('   - Smart engagement tracking');
    console.log('   - Cultural adaptation');
    console.log('   - Socket.IO real-time communication');
    console.log('');
    console.log('💡 API Endpoints:');
    console.log('   - GET  /api/health - Health check');
    console.log('   - POST /api/translate - Translation service');
    console.log('   - POST /api/generate-lesson - Lesson generation');
    console.log('   - POST /api/customize-avatar - Avatar customization');
    console.log('   - POST /api/track-engagement - Engagement tracking');
    console.log('   - POST /api/contact - Contact form');
    console.log('   - POST /api/quiz-help - Quiz assistance');
    console.log('   - POST /api/speech-feedback - Speech analysis like Duolingo');
    console.log('   - GET  /api/analytics - Analytics data');
    console.log('');
    console.log('🎯 Ready to empower education with enthusiasm!');
});



// Get Leaderboard (Top 10)
app.get('/api/leaderboard', async (req, res) => {
    try {
        // Find top 10 users sorted by totalXP descending
        // If DB is empty, return mock data for immediate UI feedback
        let leaderboard = await UserScore.find().sort({ totalXP: -1 }).limit(10);

        if (leaderboard.length === 0) {
            // Mock data for "happy" UI
            leaderboard = [
                { name: "Aarav Sharma", totalXP: 15400, level: 12, badge: "🚀" },
                { name: "Priya Patel", totalXP: 14200, level: 11, badge: "⭐" },
                { name: "Rohan Gupta", totalXP: 12800, level: 10, badge: "🔥" },
                { name: "Ishaan Kumar", totalXP: 11500, level: 9, badge: "💡" },
                { name: "Ananya Singh", totalXP: 9800, level: 8, badge: "🎓" }
            ];
        }
        res.json(leaderboard);
    } catch (error) {
        console.error('Leaderboard error:', error);
        res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
});

// Get Current User Score
app.get('/api/user/score', async (req, res) => {
    try {
        const userId = 'guest_student'; // Default for single user mode
        let userScale = await UserScore.findOne({ userId });

        if (!userScale) {
            userScale = new UserScore({ userId, name: "You (Student)", totalXP: 0, level: 1 });
            await userScale.save();
        }
        res.json(userScale);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch score' });
    }
});

// Update Score
app.post('/api/score/update', async (req, res) => {
    try {
        const { xp, activityType } = req.body;
        const userId = 'guest_student';

        let userScore = await UserScore.findOne({ userId });
        if (!userScore) {
            userScore = new UserScore({ userId, name: "You (Student)", totalXP: 0 });
        }

        userScore.totalXP += xp;
        if (activityType === 'quiz') userScore.quizWins += 1;
        if (activityType === 'debate') userScore.debateWins += 1;

        userScore.history.push({ activityType, score: xp });

        await userScore.save();

        res.json({
            success: true,
            newXP: userScore.totalXP,
            level: userScore.level,
            message: `+${xp} XP Gained!`
        });
    } catch (error) {
        console.error('Score update error:', error);
        res.status(500).json({ error: 'Failed to update score' });
    }
});

// Graceful shutdown with enthusiasm!
process.on('SIGTERM', () => {
    console.log('👋 SIGTERM received, shutting down gracefully with enthusiasm!');
    server.close(() => {
        console.log('✅ Server closed with educational enthusiasm!');
        mongoose.connection.close();
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('👋 SIGINT received, shutting down gracefully with enthusiasm!');
    server.close(() => {
        console.log('✅ Server closed with educational enthusiasm!');
        mongoose.connection.close();
        process.exit(0);
    });
});

// Export for testing with enthusiasm!
module.exports = app;
