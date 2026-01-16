import React from 'react';
import { Droplets, Thermometer, Zap, Globe, Star, MapPin } from 'lucide-react';
import { Planet } from '../../types';

interface PlanetCardProps {
  planet: Planet;
  showAIExplanation?: boolean;
}

const PlanetCard: React.FC<PlanetCardProps> = ({ planet, showAIExplanation = false }) => {
  const getHabitabilityColor = (score: number) => {
    if (score >= 0.8) return 'text-green-400';
    if (score >= 0.6) return 'text-yellow-400';
    if (score >= 0.4) return 'text-orange-400';
    return 'text-red-400';
  };

  const getHabitabilityBg = (score: number) => {
    if (score >= 0.8) return 'bg-green-500/20';
    if (score >= 0.6) return 'bg-yellow-500/20';
    if (score >= 0.4) return 'bg-orange-500/20';
    return 'bg-red-500/20';
  };

  const getPlanetTypeColor = (type: string) => {
    switch (type) {
      case 'terrestrial': return 'bg-green-500/20 text-green-400';
      case 'gas_giant': return 'bg-purple-500/20 text-purple-400';
      case 'ice_giant': return 'bg-blue-500/20 text-blue-400';
      case 'desert': return 'bg-yellow-500/20 text-yellow-400';
      case 'ocean': return 'bg-cyan-500/20 text-cyan-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 hover:bg-slate-800/70 transition-all duration-300 hover:scale-105 border border-slate-700/50">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-white mb-1">{planet.name}</h3>
          <div className="flex items-center space-x-2 text-slate-300">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">{planet.system}</span>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getHabitabilityBg(planet.habitability_score)} ${getHabitabilityColor(planet.habitability_score)}`}>
          {(planet.habitability_score * 100).toFixed(0)}% Habitable
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Globe className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-slate-300">Distance</span>
          </div>
          <div className="text-white font-semibold">
            {planet.distance_ly.toFixed(1)} ly
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-sm text-slate-300">Gravity</span>
          </div>
          <div className="text-white font-semibold">
            {planet.gravity.toFixed(1)}g
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Thermometer className="w-4 h-4 text-red-400" />
            <span className="text-sm text-slate-300">Temperature</span>
          </div>
          <div className="text-white font-semibold">
            {planet.temperature_kelvin}K
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Droplets className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-slate-300">Water</span>
          </div>
          <div className={`font-semibold ${planet.water_presence ? 'text-green-400' : 'text-red-400'}`}>
            {planet.water_presence ? 'Present' : 'Absent'}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getPlanetTypeColor(planet.planet_type)}`}>
          {planet.planet_type.replace('_', ' ').toUpperCase()}
        </div>
        <div className="flex items-center space-x-1 text-slate-300">
          <Star className="w-4 h-4" />
          <span className="text-sm">{planet.star_type}</span>
        </div>
      </div>

      {showAIExplanation && planet.ai_explanation && (
        <div className="bg-slate-700/50 rounded-lg p-4 mb-4">
          <h4 className="text-sm font-semibold text-blue-400 mb-2">AI Analysis</h4>
          <p className="text-sm text-slate-300">{planet.ai_explanation}</p>
        </div>
      )}

      <div className="text-xs text-slate-400 space-y-1">
        <div>Mass: {planet.mass_earth.toFixed(2)} Earth masses</div>
        <div>Radius: {planet.radius_earth.toFixed(2)} Earth radii</div>
        <div>Orbital Period: {planet.orbital_period_days.toFixed(1)} days</div>
        {planet.discoverer && (
          <div>Discovered by: {planet.discoverer}</div>
        )}
      </div>
    </div>
  );
};

export default PlanetCard;