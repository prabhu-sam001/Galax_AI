import express from 'express';
import { getDb } from '../database/init.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all missions
router.get('/', async (req, res) => {
  try {
    const db = getDb();
    const [missions] = await db.execute(`
      SELECT * FROM missions 
      WHERE is_active = true 
      ORDER BY required_level ASC, difficulty ASC
    `);

    res.json(missions);
  } catch (error) {
    console.error('Get missions error:', error);
    res.status(500).json({ message: 'Failed to fetch missions' });
  }
});

// Get user's missions
router.get('/user', authenticateToken, async (req, res) => {
  try {
    const db = getDb();
    const [userMissions] = await db.execute(`
      SELECT um.*, m.title, m.description, m.objective, m.difficulty, 
             m.reward_xp, m.reward_credits, m.time_limit_hours
      FROM user_missions um
      JOIN missions m ON um.mission_id = m.id
      WHERE um.user_id = ?
      ORDER BY um.created_at DESC
    `, [req.user.id]);

    res.json(userMissions);
  } catch (error) {
    console.error('Get user missions error:', error);
    res.status(500).json({ message: 'Failed to fetch user missions' });
  }
});

// Accept a mission
router.post('/:id/accept', authenticateToken, async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;

    // Check if mission exists and user meets requirements
    const [missions] = await db.execute(
      'SELECT * FROM missions WHERE id = ? AND is_active = true',
      [id]
    );

    if (missions.length === 0) {
      return res.status(404).json({ message: 'Mission not found' });
    }

    const mission = missions[0];
    if (req.user.level < mission.required_level) {
      return res.status(400).json({ message: 'Level requirement not met' });
    }

    // Check if user already has this mission
    const [existing] = await db.execute(
      'SELECT id FROM user_missions WHERE user_id = ? AND mission_id = ?',
      [req.user.id, id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: 'Mission already accepted' });
    }

    // Accept mission
    await db.execute(
      'INSERT INTO user_missions (user_id, mission_id) VALUES (?, ?)',
      [req.user.id, id]
    );

    res.json({ message: 'Mission accepted successfully' });
  } catch (error) {
    console.error('Accept mission error:', error);
    res.status(500).json({ message: 'Failed to accept mission' });
  }
});

// Complete a mission
router.post('/:id/complete', authenticateToken, async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { progress_data } = req.body;

    // Get mission and user mission
    const [userMissions] = await db.execute(`
      SELECT um.*, m.reward_xp, m.reward_credits
      FROM user_missions um
      JOIN missions m ON um.mission_id = m.id
      WHERE um.user_id = ? AND um.mission_id = ? AND um.status = 'active'
    `, [req.user.id, id]);

    if (userMissions.length === 0) {
      return res.status(404).json({ message: 'Active mission not found' });
    }

    const userMission = userMissions[0];

    // Update mission status
    await db.execute(
      'UPDATE user_missions SET status = ?, progress_data = ?, completed_at = NOW() WHERE id = ?',
      ['completed', JSON.stringify(progress_data), userMission.id]
    );

    // Award XP and credits
    await db.execute(
      'UPDATE users SET experience = experience + ?, credits = credits + ? WHERE id = ?',
      [userMission.reward_xp, userMission.reward_credits, req.user.id]
    );

    // Check for level up
    const [updatedUser] = await db.execute(
      'SELECT level, experience FROM users WHERE id = ?',
      [req.user.id]
    );

    let newLevel = updatedUser[0].level;
    const newXP = updatedUser[0].experience;
    const xpForNextLevel = newLevel * 1000; // 1000 XP per level

    if (newXP >= xpForNextLevel) {
      newLevel++;
      await db.execute(
        'UPDATE users SET level = ? WHERE id = ?',
        [newLevel, req.user.id]
      );
    }

    res.json({
      message: 'Mission completed successfully',
      rewards: {
        xp: userMission.reward_xp,
        credits: userMission.reward_credits,
        levelUp: newLevel > updatedUser[0].level
      }
    });
  } catch (error) {
    console.error('Complete mission error:', error);
    res.status(500).json({ message: 'Failed to complete mission' });
  }
});

export default router;