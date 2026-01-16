import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw } from 'lucide-react';
import { Planet } from '../../types';
import PlanetCard from './PlanetCard';

const PlanetsTab: React.FC = () => {
  const [planets, setPlanets] = useState<Planet[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    planet_type: '',
    min_habitability: '',
    max_distance: '',
    water_presence: ''
  });
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    fetchPlanets(0, true);
  }, [filters]);

  const fetchPlanets = async (currentOffset: number = 0, reset: boolean = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: '20',
        offset: currentOffset.toString(),
        ...filters
      });

      if (searchTerm) {
        params.append('search', searchTerm);
      }

      const response = await fetch(`/api/planets?${params}`);
      if (response.ok) {
        const data = await response.json();
        
        if (reset) {
          setPlanets(data.planets);
        } else {
          setPlanets(prev => [...prev, ...data.planets]);
        }
        
        setHasMore(data.hasMore);
        setOffset(currentOffset + data.planets.length);
      }
    } catch (error) {
      console.error('Failed to fetch planets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setOffset(0);
    fetchPlanets(0, true);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const loadMore = () => {
    fetchPlanets(offset, false);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">
            Exoplanet Database
          </h2>
          <p className="text-slate-300">
            Explore {planets.length} discovered habitable worlds
          </p>
        </div>
        <button
          onClick={() => fetchPlanets(0, true)}
          disabled={loading}
          className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 mb-8">
        <div className="flex items-center space-x-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search planets by name or system..."
              className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button
            onClick={handleSearch}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Search
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Planet Type
            </label>
            <select
              value={filters.planet_type}
              onChange={(e) => handleFilterChange('planet_type', e.target.value)}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Any</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {planets.length > 0 ? (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {planets.map((planet) => (
              <PlanetCard key={planet.id} planet={planet} />
            ))}
          </div>

          {hasMore && (
            <div className="text-center">
              <button
                onClick={loadMore}
                disabled={loading}
                className="bg-slate-700 hover:bg-slate-600 text-white px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12">
          <Filter className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No planets found</h3>
          <p className="text-slate-300">
            Try adjusting your search criteria or filters.
          </p>
        </div>
      )}
    </div>
  );
};

export default PlanetsTab;