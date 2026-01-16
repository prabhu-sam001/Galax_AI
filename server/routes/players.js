import express from 'express';
import { getDb } from '../database/init.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const db = getDb();
    
    // Get user stats
    const [discoveries] = await db.execute(
      'SELECT COUNT(*) as count FROM discoveries WHERE user_id = ?',
      [req.user.id]
    );

    const [completedMissions] = await db.execute(
      'SELECT COUNT(*) as count FROM user_missions WHERE user_id = ? AND status = "completed"',
      [req.user.id]
    );

    const [activeMissions] = await db.execute(
      'SELECT COUNT(*) as count FROM user_missions WHERE user_id = ? AND status = "active"',
      [req.user.id]
    );

    res.json({
      ...req.user,
      stats: {
        discoveries: discoveries[0].count,
        completedMissions: completedMissions[0].count,
        activeMissions: activeMissions[0].count
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const db = getDb();
    const [players] = await db.execute(`
      SELECT u.id, u.username, u.level, u.experience, u.credits,
             COUNT(DISTINCT d.id) as discoveries,
             COUNT(DISTINCT um.id) as missions_completed
      FROM users u
      LEFT JOIN discoveries d ON u.id = d.user_id
      LEFT JOIN user_missions um ON u.id = um.user_id AND um.status = 'completed'
      GROUP BY u.id
      ORDER BY u.experience DESC, u.level DESC
      LIMIT 50
    `);

    res.json(players);
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: 'Failed to fetch leaderboard' });
  }
});

// Record a discovery
router.post('/discoveries', authenticateToken, async (req, res) => {
  try {
    const db = getDb();
    const { planet_id, discovery_type, discovery_data } = req.body;

    // Calculate XP and credits based on discovery type
    let xp_awarded = 50;
    let credits_awarded = 100;

    switch (discovery_type) {
      case 'first_discovery':
        xp_awarded = 200;
        credits_awarded = 500;
        break;
      case 'detailed_scan':
        xp_awarded = 100;
        credits_awarded = 200;
        break;
      case 'life_signs':
        xp_awarded = 300;
        credits_awarded = 750;
        break;
      case 'resource_find':
        xp_awarded = 150;
        credits_awarded = 300;
        break;
    }

    // Record discovery
    await db.execute(`
      INSERT INTO discoveries (user_id, planet_id, discovery_type, discovery_data, xp_awarded, credits_awarded)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [req.user.id, planet_id, discovery_type, JSON.stringify(discovery_data), xp_awarded, credits_awarded]);

    // Award XP and credits
    await db.execute(
      'UPDATE users SET experience = experience + ?, credits = credits + ? WHERE id = ?',
      [xp_awarded, credits_awarded, req.user.id]
    );

    res.json({
      message: 'Discovery recorded successfully',
      rewards: { xp: xp_awarded, credits: credits_awarded }
    });
  } catch (error) {
    console.error('Record discovery error:', error);
    res.status(500).json({ message: 'Failed to record discovery' });
  }
});

export default router;