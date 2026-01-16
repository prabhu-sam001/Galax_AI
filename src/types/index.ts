export interface User {
  id: number;
  username: string;
  email: string;
  level: number;
  experience: number;
  credits: number;
  stats?: {
    discoveries: number;
    completedMissions: number;
    activeMissions: number;
  };
}

export interface Planet {
  id: number;
  name: string;
  system: string;
  distance_ly: number;
  mass_earth: number;
  radius_earth: number;
  gravity: number;
  temperature_kelvin: number;
  atmosphere: string;
  water_presence: boolean;
  habitability_score: number;
  planet_type: 'terrestrial' | 'gas_giant' | 'ice_giant' | 'desert' | 'ocean';
  star_type: string;
  orbital_period_days: number;
  discoverer?: string;
  discovery_date?: string;
  ai_explanation?: string;
  match_score?: number;
}

export interface Mission {
  id: number;
  title: string;
  description: string;
  objective: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  reward_xp: number;
  reward_credits: number;
  required_level: number;
  time_limit_hours?: number;
  is_active: boolean;
  status?: 'active' | 'completed' | 'failed';
  progress_data?: any;
  completed_at?: string;
  created_at?: string;
}

export interface Discovery {
  id: number;
  user_id: number;
  planet_id: number;
  discovery_type: 'first_discovery' | 'detailed_scan' | 'life_signs' | 'resource_find';
  discovery_data: any;
  xp_awarded: number;
  credits_awarded: number;
  created_at: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string | null;
}