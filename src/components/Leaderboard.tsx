import React, { useEffect } from 'react';
import { useGamificationStore } from '../state/gamificationStore';
import { Trophy, Medal, Star, Flame } from 'lucide-react';
import { cn } from '../lib/utils';

const Leaderboard = () => {
    const { leaderboard, fetchLeaderboard, loading } = useGamificationStore();

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const getRankIcon = (rank: number) => {
        switch (rank) {
            case 1: return <Trophy className="w-6 h-6 text-slate-900 fill-slate-900 animate-bounce" />;
            case 2: return <Medal className="w-6 h-6 text-slate-500 fill-slate-400" />;
            case 3: return <Medal className="w-6 h-6 text-slate-600 fill-slate-500" />;
            default: return <span className="text-sm font-bold text-slate-400">#{rank}</span>;
        }
    };

    const getRowStyle = (rank: number) => {
        if (rank === 1) return "bg-slate-50/80 border-slate-300 hover:bg-slate-100 scale-[1.01] shadow-sm z-10";
        if (rank === 2) return "bg-white border-slate-200 hover:bg-slate-50";
        if (rank === 3) return "bg-white border-slate-200 hover:bg-slate-50";
        return "bg-white border-transparent hover:bg-slate-50 opacity-90";
    };

    return (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-b from-slate-50/50 to-transparent pointer-events-none" />

            <div className="p-6 border-b border-slate-100 relative z-10">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-slate-100 rounded-xl">
                        <Trophy className="w-6 h-6 text-slate-800" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Global Leaderboard</h2>
                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Top Learners this Week</p>
                    </div>
                </div>
            </div>

            <div className="p-4 space-y-3 relative z-10 max-h-[400px] overflow-y-auto">
                {loading ? (
                    <div className="text-center py-10 text-slate-400 animate-pulse">
                        Loading rankings...
                    </div>
                ) : (
                    leaderboard.map((user, index) => (
                        <div
                            key={index}
                            className={cn(
                                "flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 transform cursor-default group",
                                getRowStyle(index + 1)
                            )}
                        >
                            <div className="w-8 flex justify-center shrink-0">
                                {getRankIcon(index + 1)}
                            </div>

                            {/* Avatar / Initial */}
                            <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold shadow-sm shrink-0 border-2 border-slate-100">
                                {user.name.charAt(0)}
                            </div>

                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-slate-800 truncate flex items-center gap-2">
                                    {user.name}
                                    {user.badge && <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 text-slate-600">{user.badge}</span>}
                                </h4>
                                <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                                    <span className="flex items-center gap-1">
                                        <Star className="w-3 h-3 text-slate-400 fill-slate-400" />
                                        Level {user.level || 1}
                                    </span>
                                </div>
                            </div>

                            <div className="text-right">
                                <div className="text-lg font-black text-slate-800 tabular-nums">
                                    {user.totalXP.toLocaleString()}
                                </div>
                                <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">XP Earned</div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* User Rank Sticky Footer (Mock for now, assumes user is not in top 10 maybe) */}
            <div className="p-4 bg-slate-900 text-white relative z-20">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold border-2 border-slate-700">
                        Y
                    </div>
                    <div className="flex-1">
                        <div className="text-sm font-bold">You</div>
                        <div className="text-xs text-slate-400">Keep learning to reach the top!</div>
                    </div>
                    <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition-all border border-slate-700">
                        View Full Stats
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
