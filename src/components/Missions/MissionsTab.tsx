import React, { useState, useEffect } from 'react';
import { Target, Clock, Star, Coins, CheckCircle, AlertCircle } from 'lucide-react';
import { Mission } from '../../types';
import { useAuth } from '../../context/AuthContext';

const MissionsTab: React.FC = () => {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [userMissions, setUserMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'available' | 'active' | 'completed'>('available');
  const { token, user } = useAuth();

  useEffect(() => {
    fetchMissions();
    fetchUserMissions();
  }, []);

  const fetchMissions = async () => {
    try {
      const response = await fetch('/api/missions');
      if (response.ok) {
        const data = await response.json();
        setMissions(data);
      }
    } catch (error) {
      console.error('Failed to fetch missions:', error);
    }
  };

  const fetchUserMissions = async () => {
    try {
      const response = await fetch('/api/missions/user', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUserMissions(data);
      }
    } catch (error) {
      console.error('Failed to fetch user missions:', error);
    } finally {
      setLoading(false);
    }
  };

  const acceptMission = async (missionId: number) => {
    try {
      const response = await fetch(`/api/missions/${missionId}/accept`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        await fetchUserMissions();
      }
    } catch (error) {
      console.error('Failed to accept mission:', error);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-500/20 text-green-400';
      case 'intermediate': return 'bg-yellow-500/20 text-yellow-400';
      case 'advanced': return 'bg-orange-500/20 text-orange-400';
      case 'expert': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-blue-500/20 text-blue-400';
      case 'completed': return 'bg-green-500/20 text-green-400';
      case 'failed': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const availableMissions = missions.filter(mission => 
    !userMissions.some(um => um.mission_id === mission.id) && 
    mission.required_level <= (user?.level || 1)
  );

  const activeMissions = userMissions.filter(um => um.status === 'active');
  const completedMissions = userMissions.filter(um => um.status === 'completed');

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="text-slate-300 mt-4">Loading missions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">
          Galactic Missions
        </h2>
        <p className="text-slate-300">
          Complete missions to earn XP, credits, and unlock new exploration opportunities
        </p>
      </div>

      {/* Mission Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-2">
          <div className="flex space-x-2">
            {[
              { id: 'available', label: 'Available', count: availableMissions.length },
              { id: 'active', label: 'Active', count: activeMissions.length },
              { id: 'completed', label: 'Completed', count: completedMissions.length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-3 rounded-xl font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mission Content */}
      <div className="space-y-6">
        {activeTab === 'available' && availableMissions.map((mission) => (
          <MissionCard
            key={mission.id}
            mission={mission}
            onAccept={acceptMission}
            showAcceptButton={true}
            userLevel={user?.level || 1}
          />
        ))}

        {activeTab === 'active' && activeMissions.map((mission) => (
          <MissionCard
            key={mission.id}
            mission={mission}
            showProgress={true}
          />
        ))}

        {activeTab === 'completed' && completedMissions.map((mission) => (
          <MissionCard
            key={mission.id}
            mission={mission}
            showCompletedDate={true}
          />
        ))}
      </div>

      {/* Empty States */}
      {activeTab === 'available' && availableMissions.length === 0 && (
        <div className="text-center py-12">
          <Target className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No Available Missions</h3>
          <p className="text-slate-300">
            Level up to unlock more missions or check back later for new opportunities.
          </p>
        </div>
      )}

      {activeTab === 'active' && activeMissions.length === 0 && (
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No Active Missions</h3>
          <p className="text-slate-300">
            Accept some missions to start your exploration journey!
          </p>
        </div>
      )}

      {activeTab === 'completed' && completedMissions.length === 0 && (
        <div className="text-center py-12">
          <CheckCircle className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No Completed Missions</h3>
          <p className="text-slate-300">
            Complete your first mission to see it here!
          </p>
        </div>
      )}
    </div>
  );
};

interface MissionCardProps {
  mission: Mission;
  onAccept?: (missionId: number) => void;
  showAcceptButton?: boolean;
  showProgress?: boolean;
  showCompletedDate?: boolean;
  userLevel?: number;
}

const MissionCard: React.FC<MissionCardProps> = ({
  mission,
  onAccept,
  showAcceptButton = false,
  showProgress = false,
  showCompletedDate = false,
  userLevel = 1
}) => {
  const canAccept = userLevel >= mission.required_level;

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-xl font-bold text-white">{mission.title}</h3>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(mission.difficulty)}`}>
              {mission.difficulty.toUpperCase()}
            </div>
            {mission.status && (
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(mission.status)}`}>
                {mission.status.toUpperCase()}
              </div>
            )}
          </div>
          <p className="text-slate-300 mb-4">{mission.description}</p>
          <div className="bg-slate-700/50 rounded-lg p-4 mb-4">
            <h4 className="font-semibold text-white mb-2">Objective:</h4>
            <p className="text-slate-300">{mission.objective}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-700/50 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-1">
            <Star className="w-4 h-4 text-yellow-400" />
            <span className="text-sm text-slate-300">XP Reward</span>
          </div>
          <div className="text-white font-semibold">
            {mission.reward_xp.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-1">
            <Coins className="w-4 h-4 text-green-400" />
            <span className="text-sm text-slate-300">Credits</span>
          </div>
          <div className="text-white font-semibold">
            {mission.reward_credits.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-1">
            <Target className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-slate-300">Required Level</span>
          </div>
          <div className="text-white font-semibold">
            Level {mission.required_level}
          </div>
        </div>

        {mission.time_limit_hours && (
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-1">
              <Clock className="w-4 h-4 text-orange-400" />
              <span className="text-sm text-slate-300">Time Limit</span>
            </div>
            <div className="text-white font-semibold">
              {mission.time_limit_hours}h
            </div>
          </div>
        )}
      </div>

      {showAcceptButton && (
        <button
          onClick={() => onAccept?.(mission.id)}
          disabled={!canAccept}
          className={`w-full py-3 px-6 rounded-lg font-medium transition-colors ${
            canAccept
              ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700'
              : 'bg-slate-600 text-slate-400 cursor-not-allowed'
          }`}
        >
          {canAccept ? 'Accept Mission' : `Requires Level ${mission.required_level}`}
        </button>
      )}

      {showCompletedDate && mission.completed_at && (
        <div className="text-sm text-slate-400">
          Completed: {new Date(mission.completed_at).toLocaleDateString()}
        </div>
      )}
    </div>
  );
};

export default MissionsTab;