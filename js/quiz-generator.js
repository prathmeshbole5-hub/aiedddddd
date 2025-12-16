// AI Quiz Generator System

class AIQuizGenerator {
    constructor() {
        this.isGenerating = false;
        this.initialize();
    }

    initialize() {
        console.log('🤖 AI Quiz Generator initialized!');
        this.addEventListeners();
    }

    addEventListeners() {
        const generateBtn = document.getElementById('generate-quiz');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.handleQuizGeneration();
            });
        }
    }

    async handleQuizGeneration() {
        if (this.isGenerating) {
            this.showMessage('Quiz generation is already in progress.', 'info');
            return;
        }

        const classEl = document.getElementById('quiz-class');
        const subjectEl = document.getElementById('quiz-subject');
        const topicEl = document.getElementById('quiz-topic');

        const studentClass = classEl.value.trim();
        const subject = subjectEl.value;
        const topic = topicEl.value.trim();

        if (!studentClass || !subject || !topic) {
            this.showMessage('Please fill in all fields: Class, Subject, and Topic.', 'warning');
            return;
        }

        this.isGenerating = true;
        this.showLoading(true);

        try {
            const quiz = await this.fetchQuizFromAI(studentClass, subject, topic);
            this.displayQuiz(quiz);
        } catch (error) {
            console.error('Error generating quiz:', error);
            this.showMessage('Failed to generate quiz. Please try again later.', 'error');
            this.displayError();
        } finally {
            this.isGenerating = false;
            this.showLoading(false);
        }
    }

    async fetchQuizFromAI(studentClass, subject, topic) {
        console.log(`Fetching quiz for Class: ${studentClass}, Subject: ${subject}, Topic: ${topic}`);
        
        const response = await fetch('/api/quiz', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ studentClass, subject, topic }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to fetch quiz from AI');
        }

        return response.json();
    }

    displayQuiz(quiz) {
        const quizResponseEl = document.getElementById('quiz-response');
        if (!quizResponseEl) return;

        this.quiz = quiz; // Store quiz data

        let html = `<h3 class="text-xl font-bold mb-4">${quiz.title}</h3>`;
        html += '<div id="quiz-questions" class="space-y-4">';

        quiz.questions.forEach((q, index) => {
            html += `
                <div class="p-4 border rounded-lg">
                    <p class="font-semibold mb-2">${index + 1}. ${q.question}</p>
                    <div class="space-y-2">
                        ${q.options.map(opt => `
                            <label class="flex items-center">
                                <input type="radio" name="question-${index}" value="${opt}" class="mr-2">
                                <span>${opt}</span>
                            </label>
                        `).join('')}
                    </div>
                </div>
            `;
        });

        html += '</div>';
        html += '<button id="submit-quiz" class="w-full bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors mt-4">Submit Quiz</button>';
        html += '<div id="quiz-score" class="mt-4 text-center text-2xl font-bold"></div>';
        quizResponseEl.innerHTML = html;

        document.getElementById('submit-quiz').addEventListener('click', () => this.checkAnswers());
    }

    checkAnswers() {
        if (!this.quiz) return;

        let score = 0;
        const totalQuestions = this.quiz.questions.length;

        this.quiz.questions.forEach((q, index) => {
            const selectedOption = document.querySelector(`input[name="question-${index}"]:checked`);
            if (selectedOption && selectedOption.value === q.answer) {
                score++;
            }
        });

        const scoreEl = document.getElementById('quiz-score');
        scoreEl.textContent = `You scored ${score} out of ${totalQuestions}!`;
    }

    displayError() {
        const quizResponseEl = document.getElementById('quiz-response');
        if (quizResponseEl) {
            quizResponseEl.innerHTML = '<p class="text-red-500">Could not generate the quiz. Please check the console for errors and try again.</p>';
        }
    }

    showLoading(isLoading) {
        const loadingEl = document.getElementById('quiz-loading');
        const generateBtn = document.getElementById('generate-quiz');

        if (isLoading) {
            loadingEl.classList.remove('hidden');
            if (generateBtn) {
                generateBtn.disabled = true;
                generateBtn.innerHTML = '<div class="loading-spinner mx-auto"></div>';
            }
        } else {
            loadingEl.classList.add('hidden');
            if (generateBtn) {
                generateBtn.disabled = false;
                generateBtn.innerHTML = '<i class="fas fa-magic mr-2"></i>Generate Quiz';
            }
        }
    }

    showMessage(message, type = 'info') {
        // A simple console log for now, can be replaced with a proper toast notification
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.quizGenerator = new AIQuizGenerator();
});
