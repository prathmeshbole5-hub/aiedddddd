const mongoose = require('mongoose');

const userScoreSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true }, // Simple ID for now (e.g., 'guest_student')
    name: { type: String, default: 'Student' },
    totalXP: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    quizWins: { type: Number, default: 0 },
    debateWins: { type: Number, default: 0 },
    history: [{
        activityType: { type: String, enum: ['quiz', 'debate', 'lesson'] },
        score: Number,
        timestamp: { type: Date, default: Date.now }
    }],
    lastActive: { type: Date, default: Date.now }
});

// Simple level calculation: Level = floor(sqrt(XP / 100)) + 1
// or just linear: Level up every 1000 XP
userScoreSchema.pre('save', function (next) {
    this.level = Math.floor(Math.sqrt(this.totalXP / 100)) + 1;
    this.lastActive = new Date();
    next();
});

module.exports = mongoose.model('UserScore', userScoreSchema);
