import React from 'react';
import { User, Star, Coins, Globe, Target, TrendingUp, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ProfileTab: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="text-center">
          <p className="text-slate-300">Loading profile...</p>
        </div>
      </div>
    );
  }

  const getNextLevelXP = (level: number) => level * 1000;
  const nextLevelXP = getNextLevelXP(user.level);
  const progressToNextLevel = ((user.experience % 1000) / 1000) * 100;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4">
          <User className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">
          {user.username}
        </h2>
        <p className="text-slate-300">Galactic Explorer</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <TrendingUp className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{user.level}</div>
              <div className="text-sm text-slate-300">Level</div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-300">Progress</span>
              <span className="text-white">{progressToNextLevel.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressToNextLevel}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-yellow-500/20 rounded-xl">
              <Star className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{user.experience.toLocaleString()}</div>
              <div className="text-sm text-slate-300">Experience</div>
            </div>
          </div>
          <div className="text-sm text-slate-400">
            {(nextLevelXP - user.experience).toLocaleString()} XP to next level
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-green-500/20 rounded-xl">
              <Coins className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{user.credits.toLocaleString()}</div>
              <div className="text-sm text-slate-300">Credits</div>
            </div>
          </div>
          <div className="text-sm text-slate-400">
            Universal currency
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <Calendar className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">Explorer</div>
              <div className="text-sm text-slate-300">Rank</div>
            </div>
          </div>
          <div className="text-sm text-slate-400">
            Active member
          </div>
        </div>
      </div>

      {/* Activity Stats */}
      {user.stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-cyan-500/20 rounded-xl">
                <Globe className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{user.stats.discoveries}</div>
                <div className="text-sm text-slate-300">Discoveries</div>
              </div>
            </div>
            <div className="text-sm text-slate-400">
              Planets discovered
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-green-500/20 rounded-xl">
                <Target className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{user.stats.completedMissions}</div>
                <div className="text-sm text-slate-300">Missions Completed</div>
              </div>
            </div>
            <div className="text-sm text-slate-400">
              Successful expeditions
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-orange-500/20 rounded-xl">
                <Target className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{user.stats.activeMissions}</div>
                <div className="text-sm text-slate-300">Active Missions</div>
              </div>
            </div>
            <div className="text-sm text-slate-400">
              Ongoing expeditions
            </div>
          </div>
        </div>
      )}

      {/* Achievements Section */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700/50">
        <h3 className="text-2xl font-bold text-white mb-6">Achievements</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Sample achievements */}
          <div className="bg-slate-700/50 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 bg-yellow-500/20 rounded-lg">
                <Star className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <div className="font-semibold text-white">First Steps</div>
                <div className="text-sm text-slate-300">Complete your first mission</div>
              </div>
            </div>
          </div>

          <div className="bg-slate-700/50 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Globe className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <div className="font-semibold text-white">Explorer</div>
                <div className="text-sm text-slate-300">Discover 10 planets</div>
              </div>
            </div>
          </div>

          <div className="bg-slate-700/50 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <div className="font-semibold text-white">Rising Star</div>
                <div className="text-sm text-slate-300">Reach level 5</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileTab;