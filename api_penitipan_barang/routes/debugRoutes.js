const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/database');

const router = express.Router();

// Debug endpoint - hapus setelah selesai debug
router.get('/debug-users', async (req, res) => {
  try {
    const [users] = await db.query('SELECT * FROM user');
    
    // Test password untuk setiap user
    const usersWithPasswordTest = await Promise.all(
      users.map(async (user) => {
        const isPasswordValid = await bcrypt.compare('password', user.password);
        return {
          ...user,
          passwordTestResult: isPasswordValid
        };
      })
    );
    
    res.json({
      totalUsers: users.length,
      users: usersWithPasswordTest
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Fix admin password
router.post('/fix-admin-password', async (req, res) => {
  try {
    const newPassword = 'password';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await db.query('UPDATE user SET password = ? WHERE role = "admin"', [hashedPassword]);
    
    res.json({ 
      message: 'Password admin berhasil diupdate',
      newHash: hashedPassword
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;