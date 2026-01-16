import React, { useState, useEffect } from 'react';
import { Trophy, Star, Coins, Globe, Target, Crown } from 'lucide-react';
import { User } from '../../types';

interface LeaderboardUser extends User {
  discoveries: number;
  missions_completed: number;
}

const LeaderboardTab: React.FC = () => {
  const [players, setPlayers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/players/leaderboard');
      if (response.ok) {
        const data = await response.json();
        setPlayers(data);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-yellow-400" />;
      case 2: return <Trophy className="w-6 h-6 text-gray-400" />;
      case 3: return <Trophy className="w-6 h-6 text-orange-400" />;
      default: return <div className="w-6 h-6 flex items-center justify-center text-slate-400 font-bold">#{rank}</div>;
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1: return 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/30';
      case 2: return 'bg-gradient-to-r from-gray-500/20 to-slate-500/20 border-gray-500/30';
      case 3: return 'bg-gradient-to-r from-orange-500/20 to-red-500/20 border-orange-500/30';
      default: return 'bg-slate-800/50 border-slate-700/50';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="text-slate-300 mt-4">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-white mb-4">
          Galactic Leaderboard
        </h2>
        <p className="text-xl text-slate-300">
          Top explorers ranked by experience and discoveries
        </p>
      </div>

      {/* Top 3 Podium */}
      {players.length >= 3 && (
        <div className="flex justify-center items-end space-x-4 mb-12">
          {/* 2nd Place */}
          <div className="text-center">
            <div className="bg-gradient-to-r from-gray-500/20 to-slate-500/20 border border-gray-500/30 rounded-2xl p-6 mb-4">
              <div className="flex justify-center mb-4">
                <Trophy className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{players[1].username}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-center space-x-2">
                  <Star className="w-4 h-4 text-yellow-400" />
                  <span className="text-white">{players[1].experience.toLocaleString()} XP</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Globe className="w-4 h-4 text-blue-400" />
                  <span className="text-slate-300">{players[1].discoveries} discoveries</span>
                </div>
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-400">#2</div>
          </div>

          {/* 1st Place */}
          <div className="text-center">
            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-2xl p-8 mb-4 transform scale-110">
              <div className="flex justify-center mb-4">
                <Crown className="w-16 h-16 text-yellow-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">{players[0].username}</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-center space-x-2">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <span className="text-white text-lg">{players[0].experience.toLocaleString()} XP</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Globe className="w-5 h-5 text-blue-400" />
                  <span className="text-slate-300">{players[0].discoveries} discoveries</span>
                </div>
              </div>
            </div>
            <div className="text-3xl font-bold text-yellow-400">#1</div>
          </div>

          {/* 3rd Place */}
          <div className="text-center">
            <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-2xl p-6 mb-4">
              <div className="flex justify-center mb-4">
                <Trophy className="w-12 h-12 text-orange-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{players[2].username}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-center space-x-2">
                  <Star className="w-4 h-4 text-yellow-400" />
                  <span className="text-white">{players[2].experience.toLocaleString()} XP</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Globe className="w-4 h-4 text-blue-400" />
                  <span className="text-slate-300">{players[2].discoveries} discoveries</span>
                </div>
              </div>
            </div>
            <div className="text-2xl font-bold text-orange-400">#3</div>
          </div>
        </div>
      )}

      {/* Full Leaderboard */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6">
        <div className="space-y-3">
          {players.map((player, index) => (
            <div
              key={player.id}
              className={`${getRankBg(index + 1)} backdrop-blur-sm rounded-xl p-4 border transition-all duration-200 hover:bg-slate-700/50`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-12 h-12 bg-slate-700/50 rounded-full">
                    {getRankIcon(index + 1)}
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-bold text-white">{player.username}</h3>
                    <div className="flex items-center space-x-4 text-sm text-slate-300">
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        <span>Level {player.level}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-8">
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <Star className="w-4 h-4 text-yellow-400" />
                      <span className="text-white font-semibold">
                        {player.experience.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">Experience</div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <Globe className="w-4 h-4 text-blue-400" />
                      <span className="text-white font-semibold">
                        {player.discoveries}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">Discoveries</div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <Target className="w-4 h-4 text-green-400" />
                      <span className="text-white font-semibold">
                        {player.missions_completed}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">Missions</div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <Coins className="w-4 h-4 text-green-400" />
                      <span className="text-white font-semibold">
                        {player.credits.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">Credits</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {players.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No Rankings Yet</h3>
          <p className="text-slate-300">
            Be the first explorer to make it to the leaderboard!
          </p>
        </div>
      )}
    </div>
  );
};

export default LeaderboardTab;