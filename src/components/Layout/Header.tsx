import React from 'react';
import { LogOut, User, Star, Coins } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Star className="w-8 h-8 text-yellow-400" />
            <h1 className="text-2xl font-bold text-white">GalaxAI</h1>
          </div>
          <div className="hidden md:block text-slate-300">
            Habitable Worlds Explorer
          </div>
        </div>

        {user && (
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1 bg-slate-800 px-3 py-1 rounded-full">
                <User className="w-4 h-4 text-blue-400" />
                <span className="text-white">Level {user.level}</span>
              </div>
              <div className="flex items-center space-x-1 bg-slate-800 px-3 py-1 rounded-full">
                <Star className="w-4 h-4 text-yellow-400" />
                <span className="text-white">{user.experience.toLocaleString()} XP</span>
              </div>
              <div className="flex items-center space-x-1 bg-slate-800 px-3 py-1 rounded-full">
                <Coins className="w-4 h-4 text-green-400" />
                <span className="text-white">{user.credits.toLocaleString()}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-white">{user.username}</span>
              <button
                onClick={logout}
                className="flex items-center space-x-1 text-slate-300 hover:text-white transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;