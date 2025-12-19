import React, { useEffect } from 'react';
import { useGamificationStore } from '../state/gamificationStore';
import EngagementTracker from './EngagementTracker';
import Leaderboard from './Leaderboard';
import { Zap, Crown, TrendingUp, Target } from 'lucide-react';
import { Progress } from './ui/progress';
import { Card, CardContent } from './ui/card';

const AnalyticsDashboard = () => {
    const { totalXP, level, fetchUserScore } = useGamificationStore();

    useEffect(() => {
        fetchUserScore();
    }, []);

    // XP needed for next level (simple heuristic)
    const xpForNextLevel = (level * level) * 100;
    const progress = Math.min(100, (totalXP / xpForNextLevel) * 100);

    return (
        <div className="min-h-screen bg-slate-50 pt-28 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header Section */}
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Your Learning Analytics</h1>
                    <p className="text-slate-500 mt-2">Track your growth, engagement, and global ranking.</p>
                </div>

                {/* Score Cards Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Total XP Card */}
                    <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 transition-transform">
                            <Zap className="w-24 h-24 text-slate-900" />
                        </div>
                        <CardContent className="p-6 relative z-10">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-slate-100 rounded-xl">
                                    <Zap className="w-5 h-5 text-slate-700 fill-slate-700" />
                                </div>
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total XP</span>
                            </div>
                            <div className="text-4xl font-black text-slate-900 mb-1 tracking-tight">
                                {totalXP.toLocaleString()}
                            </div>
                            <p className="text-sm text-slate-500 font-medium">Lifetime Experience Points</p>
                        </CardContent>
                    </Card>

                    {/* Current Level Card */}
                    <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 transition-transform">
                            <Crown className="w-24 h-24 text-slate-900" />
                        </div>
                        <CardContent className="p-6 relative z-10">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-slate-100 rounded-xl">
                                    <Crown className="w-5 h-5 text-slate-700 fill-slate-700" />
                                </div>
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Current Level</span>
                            </div>
                            <div className="flex items-end gap-2 mb-2">
                                <div className="text-4xl font-black text-slate-900 tracking-tight">Lvl {level}</div>
                                <div className="text-sm font-bold text-slate-500 mb-1.5 px-2 py-0.5 bg-slate-100 rounded-full">Scholar</div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <span>Progress</span>
                                    <span>{Math.floor(progress)}%</span>
                                </div>
                                <Progress value={progress} className="h-1.5 bg-slate-100" indicatorClassName="bg-slate-900" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Engagement Score */}
                    <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 transition-transform">
                            <Target className="w-24 h-24 text-slate-900" />
                        </div>
                        <CardContent className="p-6 relative z-10">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-slate-100 rounded-xl">
                                    <Target className="w-5 h-5 text-slate-700" />
                                </div>
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Focus Score</span>
                            </div>
                            <div className="text-4xl font-black text-slate-900 mb-1 tracking-tight">
                                85%
                            </div>
                            <p className="text-sm text-slate-500 font-medium">Average Session Attention</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Leaderboard (2 Cols) */}
                    <div className="lg:col-span-2 space-y-6">
                        <Leaderboard />
                    </div>

                    {/* Right: Engagement Tracker (1 Col, Sticky) */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-8 space-y-6">
                            <div className="bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
                                <EngagementTracker />
                            </div>
                            {/* Tips Card */}
                            <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <TrendingUp className="w-24 h-24 text-white" />
                                </div>
                                <div className="relative z-10">
                                    <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                                        <TrendingUp className="w-5 h-5" />
                                        Pro Tip
                                    </h3>
                                    <p className="text-slate-300 text-sm leading-relaxed">
                                        Completing a quiz with 100% accuracy awards a <strong className="text-white">2x XP Multiplier</strong>. Try the "Advanced Math" quiz next!
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
