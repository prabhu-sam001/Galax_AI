import React, { useState } from 'react';
import { Search, Brain, Filter, Loader2 } from 'lucide-react';
import { Planet } from '../../types';
import PlanetCard from '../Planets/PlanetCard';
import { useAuth } from '../../context/AuthContext';

const ExploreTab: React.FC = () => {
  const [query, setQuery] = useState('');
  const [recommendations, setRecommendations] = useState<Planet[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    planet_type: '',
    min_habitability: '',
    max_distance: '',
    water_presence: ''
  });
  const { token } = useAuth();

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/planets/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query,
          preferences: filters
        })
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const exampleQueries = [
    "Find me an Earth-like planet with water",
    "Show me cold planets with low gravity",
    "Discover nearby terrestrial worlds",
    "Find hot planets suitable for mining"
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-white mb-4">
          AI-Powered Planet Discovery
        </h2>
        <p className="text-xl text-slate-300 max-w-2xl mx-auto">
          Describe your ideal world in natural language, and let our AI find the perfect planets for you.
        </p>
      </div>

      {/* Search Interface */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 mb-8">
        <div className="flex items-center space-x-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., 'Find me a planet with Earth-like gravity but colder temperature'"
              className="w-full pl-12 pr-4 py-4 bg-slate-700 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={loading || !query.trim()}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Brain className="w-5 h-5" />
            )}
            <span>{loading ? 'Searching...' : 'Search'}</span>
          </button>
        </div>

        {/* Advanced Filters */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span>Advanced Filters</span>
          </button>
          
          <div className="flex flex-wrap gap-2">
            {exampleQueries.map((example, index) => (
              <button
                key={index}
                onClick={() => setQuery(example)}
                className="text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white px-3 py-1 rounded-full transition-colors"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mt-6 p-6 bg-slate-700/50 rounded-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Planet Type
                </label>
                <select
                  value={filters.planet_type}
                  onChange={(e) => handleFilterChange('planet_type', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Types</option>
                  <option value="terrestrial">Terrestrial</option>
                  <option value="gas_giant">Gas Giant</option>
                  <option value="ice_giant">Ice Giant</option>
                  <option value="desert">Desert</option>
                  <option value="ocean">Ocean</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Min Habitability
                </label>
                <input
                  type="number"
                  min="0"
                  max="1"
                  step="0.1"
                  value={filters.min_habitability}
                  onChange={(e) => handleFilterChange('min_habitability', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.0 - 1.0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Max Distance (ly)
                </label>
                <input
                  type="number"
                  min="0"
                  value={filters.max_distance}
                  onChange={(e) => handleFilterChange('max_distance', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Light years"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Water Presence
                </label>
                <select
                  value={filters.water_presence}
                  onChange={(e) => handleFilterChange('water_presence', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Any</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {recommendations.length > 0 && (
        <div>
          <h3 className="text-2xl font-bold text-white mb-6">
            AI Recommendations ({recommendations.length} found)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((planet) => (
              <PlanetCard key={planet.id} planet={planet} showAIExplanation />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && recommendations.length === 0 && query && (
        <div className="text-center py-12">
          <Brain className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No planets found</h3>
          <p className="text-slate-300">
            Try adjusting your search query or filters to find more planets.
          </p>
        </div>
      )}
    </div>
  );
};

export default ExploreTab;