const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isAdminLoggedIn } = require('../middleware/auth');

// ================= Helper: get admin info =================
async function getAdmin(session) {
  if (!session.adminId) return null;
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT * FROM admin WHERE admin_id=?', [session.adminId]);
    return rows[0] || {
      username: 'Admin',
      profile_photo: '/images/admin-avatar.png',
      full_name: 'Admin',
      email: '',
      phone: '',
      role: 'Administrator'
    };
  } catch (err) {
    console.error('❌ Error fetching admin info:', err);
    return {
      username: 'Admin',
      profile_photo: '/images/admin-avatar.png',
      full_name: 'Admin',
      email: '',
      phone: '',
      role: 'Administrator'
    };
  }
}

// ================= GET /blockedusers =================
router.get("/blockedusers", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const supportCount = await getSupportCount();  // ✅ add
    // Fetch blocked users with join on blocked_users table
    const [blockedUsers] = await pool.query(`
      SELECT 
        u.id, 
        u.username, 
        u.email, 
        u.status,
        b.reason,
        b.blocked_at
      FROM users u
      INNER JOIN blocked_users b ON u.id = b.user_id
      WHERE u.status = 'Blocked'
      ORDER BY b.blocked_at DESC
    `);

    // Fetch admin info
    const admin = await getAdmin(req.session);

    // Render EJS template
    res.render("blockedusers", { users: blockedUsers, admin, supportCount });
  } catch (err) {
    console.error("❌ Error fetching blocked users:", err);
    res.status(500).send("Server Error");
  }
});

// ================= Helper: Fetch pending support messages count =================
async function getSupportCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS count FROM support_messages WHERE status = "Pending"'
    );
    return rows[0].count || 0;
  } catch (err) {
    console.error('❌ Error fetching support count:', err);
    return 0;
  }
}

// ================= PUT /unblock/:id =================
router.put("/unblock/:id", isAdminLoggedIn, async (req, res) => {
  const userId = req.params.id;

  try {
    const pool = await initDatabase();

    // Update user status to Active
    const [updateResult] = await pool.query(
      "UPDATE users SET status='Active' WHERE id=?",
      [userId]
    );

    // Delete from blocked_users table
    await pool.query("DELETE FROM blocked_users WHERE user_id=?", [userId]);

    if (updateResult.affectedRows > 0) {
      return res.json({ success: true, message: "User successfully unblocked" });
    } else {
      return res.status(404).json({ success: false, message: "User not found" });
    }
  } catch (err) {
    console.error("❌ Error unblocking user:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
