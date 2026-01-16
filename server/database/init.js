import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let db;

export async function initializeDatabase() {
  try {
    // Create SQLite database
    const dbPath = join(__dirname, '..', 'galaxai_explorer.db');
    db = new Database(dbPath);
    
    // Enable foreign keys
    db.pragma('foreign_keys = ON');
    
    // Create tables
    await createTables();
    
    // Seed initial data
    await seedInitialData();
    
    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

async function createTables() {
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      level INTEGER DEFAULT 1,
      experience INTEGER DEFAULT 0,
      credits INTEGER DEFAULT 1000,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const createPlanetsTable = `
    CREATE TABLE IF NOT EXISTS planets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      system TEXT NOT NULL,
      distance_ly REAL NOT NULL,
      mass_earth REAL NOT NULL,
      radius_earth REAL NOT NULL,
      gravity REAL NOT NULL,
      temperature_kelvin INTEGER NOT NULL,
      atmosphere TEXT,
      water_presence BOOLEAN DEFAULT FALSE,
      habitability_score REAL NOT NULL,
      discovered_by INTEGER,
      discovery_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      planet_type TEXT CHECK(planet_type IN ('terrestrial', 'gas_giant', 'ice_giant', 'desert', 'ocean')) NOT NULL,
      star_type TEXT NOT NULL,
      orbital_period_days REAL NOT NULL,
      FOREIGN KEY (discovered_by) REFERENCES users(id)
    )
  `;

  const createMissionsTable = `
    CREATE TABLE IF NOT EXISTS missions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      objective TEXT NOT NULL,
      difficulty TEXT CHECK(difficulty IN ('beginner', 'intermediate', 'advanced', 'expert')) NOT NULL,
      reward_xp INTEGER NOT NULL,
      reward_credits INTEGER NOT NULL,
      required_level INTEGER DEFAULT 1,
      time_limit_hours INTEGER,
      is_active BOOLEAN DEFAULT TRUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const createUserMissionsTable = `
    CREATE TABLE IF NOT EXISTS user_missions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      mission_id INTEGER NOT NULL,
      status TEXT CHECK(status IN ('active', 'completed', 'failed')) DEFAULT 'active',
      progress_data TEXT,
      completed_at DATETIME NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (mission_id) REFERENCES missions(id),
      UNIQUE(user_id, mission_id)
    )
  `;

  const createDiscoveriesTable = `
    CREATE TABLE IF NOT EXISTS discoveries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      planet_id INTEGER NOT NULL,
      discovery_type TEXT CHECK(discovery_type IN ('first_discovery', 'detailed_scan', 'life_signs', 'resource_find')) NOT NULL,
      discovery_data TEXT,
      xp_awarded INTEGER NOT NULL,
      credits_awarded INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (planet_id) REFERENCES planets(id)
    )
  `;

  const tables = [
    createUsersTable,
    createPlanetsTable,
    createMissionsTable,
    createUserMissionsTable,
    createDiscoveriesTable
  ];

  for (const table of tables) {
    db.exec(table);
  }
}

async function seedInitialData() {
  // Check if planets already exist
  const existing = db.prepare('SELECT COUNT(*) as count FROM planets').get();
  if (existing.count > 0) return;

  const samplePlanets = [
    {
      name: 'Kepler-442b',
      system: 'Kepler-442',
      distance_ly: 1206.0,
      mass_earth: 2.34,
      radius_earth: 1.34,
      gravity: 1.3,
      temperature_kelvin: 233,
      atmosphere: 'Dense CO2 with trace N2',
      water_presence: true,
      habitability_score: 0.84,
      planet_type: 'terrestrial',
      star_type: 'K-type',
      orbital_period_days: 112.3
    },
    {
      name: 'Proxima Centauri b',
      system: 'Proxima Centauri',
      distance_ly: 4.24,
      mass_earth: 1.27,
      radius_earth: 1.1,
      gravity: 1.0,
      temperature_kelvin: 234,
      atmosphere: 'Thin N2 with O2 traces',
      water_presence: true,
      habitability_score: 0.87,
      planet_type: 'terrestrial',
      star_type: 'M-dwarf',
      orbital_period_days: 11.2
    },
    {
      name: 'TRAPPIST-1e',
      system: 'TRAPPIST-1',
      distance_ly: 40.7,
      mass_earth: 0.77,
      radius_earth: 0.92,
      gravity: 0.9,
      temperature_kelvin: 251,
      atmosphere: 'Dense N2 with H2O vapor',
      water_presence: true,
      habitability_score: 0.90,
      planet_type: 'terrestrial',
      star_type: 'M-dwarf',
      orbital_period_days: 6.1
    },
    {
      name: 'K2-18b',
      system: 'K2-18',
      distance_ly: 124.0,
      mass_earth: 8.63,
      radius_earth: 2.3,
      gravity: 1.6,
      temperature_kelvin: 265,
      atmosphere: 'H2 with H2O and CH4',
      water_presence: true,
      habitability_score: 0.73,
      planet_type: 'terrestrial',
      star_type: 'M-dwarf',
      orbital_period_days: 33.0
    },
    {
      name: 'Gliese 667Cc',
      system: 'Gliese 667C',
      distance_ly: 23.6,
      mass_earth: 3.8,
      radius_earth: 1.5,
      gravity: 1.7,
      temperature_kelvin: 277,
      atmosphere: 'CO2 with N2 and Ar',
      water_presence: false,
      habitability_score: 0.68,
      planet_type: 'terrestrial',
      star_type: 'M-dwarf',
      orbital_period_days: 28.1
    }
  ];

  const sampleMissions = [
    {
      title: 'First Steps into the Galaxy',
      description: 'Welcome to GalaxAI! Your first mission is to explore and discover your first habitable exoplanet.',
      objective: 'Discover and analyze 1 potentially habitable planet',
      difficulty: 'beginner',
      reward_xp: 100,
      reward_credits: 500,
      required_level: 1,
      time_limit_hours: 24
    },
    {
      title: 'The Search for Earth 2.0',
      description: 'Find planets with Earth-like conditions that could support human colonization.',
      objective: 'Find 3 terrestrial planets with habitability score above 0.8',
      difficulty: 'intermediate',
      reward_xp: 250,
      reward_credits: 1000,
      required_level: 2,
      time_limit_hours: 48
    },
    {
      title: 'Water World Hunter',
      description: 'Locate planets with confirmed water presence for potential life discovery.',
      objective: 'Discover 5 planets with confirmed water presence',
      difficulty: 'intermediate',
      reward_xp: 300,
      reward_credits: 1200,
      required_level: 3,
      time_limit_hours: 72
    },
    {
      title: 'Proxima Centauri Expedition',
      description: 'Plan an expedition to our nearest star system and evaluate its planets.',
      objective: 'Complete detailed analysis of all planets in the Proxima Centauri system',
      difficulty: 'advanced',
      reward_xp: 500,
      reward_credits: 2000,
      required_level: 5,
      time_limit_hours: 168
    }
  ];

  // Insert sample planets
  const planetStmt = db.prepare(`
    INSERT INTO planets (name, system, distance_ly, mass_earth, radius_earth, gravity, 
                        temperature_kelvin, atmosphere, water_presence, habitability_score, 
                        planet_type, star_type, orbital_period_days)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const planet of samplePlanets) {
    planetStmt.run(
      planet.name, planet.system, planet.distance_ly, planet.mass_earth,
      planet.radius_earth, planet.gravity, planet.temperature_kelvin,
      planet.atmosphere, planet.water_presence, planet.habitability_score,
      planet.planet_type, planet.star_type, planet.orbital_period_days
    );
  }

  // Insert sample missions
  const missionStmt = db.prepare(`
    INSERT INTO missions (title, description, objective, difficulty, reward_xp, 
                         reward_credits, required_level, time_limit_hours)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const mission of sampleMissions) {
    missionStmt.run(
      mission.title, mission.description, mission.objective, mission.difficulty,
      mission.reward_xp, mission.reward_credits, mission.required_level,
      mission.time_limit_hours
    );
  }

  console.log('✅ Initial data seeded successfully');
}

export function getDb() {
  return db;
}