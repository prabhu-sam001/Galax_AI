import express from 'express';
import { getDb } from '../database/init.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all planets with optional filters
router.get('/', async (req, res) => {
  try {
    const db = getDb();
    const {
      search,
      planet_type,
      min_habitability,
      max_distance,
      water_presence,
      min_gravity,
      max_gravity,
      limit = 20,
      offset = 0
    } = req.query;

    let query = `
      SELECT p.*, u.username as discoverer
      FROM planets p
      LEFT JOIN users u ON p.discovered_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (p.name LIKE ? OR p.system LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (planet_type) {
      query += ' AND p.planet_type = ?';
      params.push(planet_type);
    }

    if (min_habitability) {
      query += ' AND p.habitability_score >= ?';
      params.push(parseFloat(min_habitability));
    }

    if (max_distance) {
      query += ' AND p.distance_ly <= ?';
      params.push(parseFloat(max_distance));
    }

    if (water_presence !== undefined) {
      query += ' AND p.water_presence = ?';
      params.push(water_presence === 'true');
    }

    if (min_gravity) {
      query += ' AND p.gravity >= ?';
      params.push(parseFloat(min_gravity));
    }

    if (max_gravity) {
      query += ' AND p.gravity <= ?';
      params.push(parseFloat(max_gravity));
    }

    query += ' ORDER BY p.habitability_score DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [planets] = await db.execute(query, params);

    // Get total count for pagination
    const countQuery = query.replace(/SELECT p\.\*, u\.username as discoverer.*?ORDER BY/, 'SELECT COUNT(*) as total');
    const countParams = params.slice(0, -2); // Remove limit and offset
    const [countResult] = await db.execute(countQuery, countParams);

    res.json({
      planets,
      total: countResult[0].total,
      hasMore: parseInt(offset) + planets.length < countResult[0].total
    });
  } catch (error) {
    console.error('Get planets error:', error);
    res.status(500).json({ message: 'Failed to fetch planets' });
  }
});

// Get planet by ID
router.get('/:id', async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;

    const [planets] = await db.execute(`
      SELECT p.*, u.username as discoverer
      FROM planets p
      LEFT JOIN users u ON p.discovered_by = u.id
      WHERE p.id = ?
    `, [id]);

    if (planets.length === 0) {
      return res.status(404).json({ message: 'Planet not found' });
    }

    res.json(planets[0]);
  } catch (error) {
    console.error('Get planet error:', error);
    res.status(500).json({ message: 'Failed to fetch planet' });
  }
});

// AI-powered planet recommendations
router.post('/recommendations', authenticateToken, async (req, res) => {
  try {
    const db = getDb();
    const { query, preferences } = req.body;
    
    // Simulate AI processing of natural language query
    const aiQuery = parseNaturalLanguageQuery(query, preferences);
    
    let sqlQuery = `
      SELECT p.*, u.username as discoverer,
             (${aiQuery.scoringFormula}) as ai_score
      FROM planets p
      LEFT JOIN users u ON p.discovered_by = u.id
      WHERE 1=1
    `;
    const params = [];

    // Apply AI-derived filters
    if (aiQuery.filters) {
      for (const filter of aiQuery.filters) {
        sqlQuery += ` AND ${filter.condition}`;
        params.push(...filter.params);
      }
    }

    sqlQuery += ' ORDER BY ai_score DESC LIMIT 10';

    const [recommendations] = await db.execute(sqlQuery, params);

    // Generate explanations for each recommendation
    const results = recommendations.map(planet => ({
      ...planet,
      ai_explanation: generateAIExplanation(planet, query),
      match_score: planet.ai_score
    }));

    res.json({
      query,
      recommendations: results,
      total_found: results.length
    });
  } catch (error) {
    console.error('AI recommendations error:', error);
    res.status(500).json({ message: 'Failed to generate recommendations' });
  }
});

// Helper function to parse natural language queries
function parseNaturalLanguageQuery(query, preferences = {}) {
  const lowerQuery = query.toLowerCase();
  let scoringFormula = 'habitability_score';
  const filters = [];

  // Earth-like conditions
  if (lowerQuery.includes('earth-like') || lowerQuery.includes('earth like')) {
    scoringFormula = '(habitability_score * 0.4 + (CASE WHEN ABS(gravity - 1.0) < 0.2 THEN 0.3 ELSE 0 END) + (CASE WHEN temperature_kelvin BETWEEN 250 AND 320 THEN 0.3 ELSE 0 END))';
  }

  // Gravity preferences
  if (lowerQuery.includes('low gravity') || lowerQuery.includes('light gravity')) {
    filters.push({ condition: 'gravity < 0.8', params: [] });
  }
  if (lowerQuery.includes('high gravity') || lowerQuery.includes('heavy gravity')) {
    filters.push({ condition: 'gravity > 1.2', params: [] });
  }

  // Temperature preferences
  if (lowerQuery.includes('cold') || lowerQuery.includes('cool')) {
    filters.push({ condition: 'temperature_kelvin < 250', params: [] });
  }
  if (lowerQuery.includes('warm') || lowerQuery.includes('hot')) {
    filters.push({ condition: 'temperature_kelvin > 300', params: [] });
  }

  // Water presence
  if (lowerQuery.includes('water') || lowerQuery.includes('ocean')) {
    filters.push({ condition: 'water_presence = true', params: [] });
  }

  // Distance preferences
  if (lowerQuery.includes('nearby') || lowerQuery.includes('close')) {
    filters.push({ condition: 'distance_ly < 50', params: [] });
  }
  if (lowerQuery.includes('distant') || lowerQuery.includes('far')) {
    filters.push({ condition: 'distance_ly > 100', params: [] });
  }

  // Planet type
  if (lowerQuery.includes('terrestrial') || lowerQuery.includes('rocky')) {
    filters.push({ condition: 'planet_type = ?', params: ['terrestrial'] });
  }

  return { scoringFormula, filters };
}

// Generate AI explanation for planet recommendations
function generateAIExplanation(planet, query) {
  const explanations = [];
  
  explanations.push(`${planet.name} has a habitability score of ${planet.habitability_score.toFixed(2)}.`);
  
  if (planet.gravity < 0.8) {
    explanations.push(`With ${planet.gravity.toFixed(1)}g gravity, this planet offers easier movement than Earth.`);
  } else if (planet.gravity > 1.2) {
    explanations.push(`The ${planet.gravity.toFixed(1)}g gravity provides a challenging but potentially beneficial environment.`);
  }

  if (planet.water_presence) {
    explanations.push(`Water has been detected, making this planet highly suitable for life.`);
  }

  if (planet.temperature_kelvin < 250) {
    explanations.push(`The cold temperature (${planet.temperature_kelvin}K) may require advanced heating systems.`);
  } else if (planet.temperature_kelvin > 300) {
    explanations.push(`The warm temperature (${planet.temperature_kelvin}K) provides a comfortable environment.`);
  }

  explanations.push(`Located ${planet.distance_ly.toFixed(1)} light-years away in the ${planet.system} system.`);

  return explanations.join(' ');
}

export default router;