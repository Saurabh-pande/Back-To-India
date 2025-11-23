const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isAdminLoggedIn } = require('../middleware/auth');

// ===============================
// Helper: Fetch admin info using JWT
async function getAdmin(req) {
  if (!req.admin) return null; // ✅ use req.admin populated by JWT middleware
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(
      'SELECT username, profile_photo FROM admin WHERE admin_id = ?',
      [req.admin.admin_id]
    );
    return rows[0] || { username: "Admin", profile_photo: "/images/admin-avatar.png" };
  } catch (err) {
    console.error("❌ Error fetching admin info:", err);
    return { username: "Admin", profile_photo: "/images/admin-avatar.png" };
  }
}

// ===============================
// Helper: Mentor requests count
async function getMentorRequestsCount(req) {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT request_id FROM mentorship_requests WHERE accepted = 0");
    return rows.length; // total unaccepted mentor requests
  } catch (err) {
    console.error("❌ Error fetching mentor requests count:", err);
    return 0;
  }
}

// ===============================
// Helper: Count unaccepted contact messages
async function getUnacceptedContactCount(req) {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT id FROM contact_messages WHERE accepted = 0");
    return rows.length;
  } catch (err) {
    console.error("❌ Error fetching unaccepted contact count:", err);
    return 0;
  }
}

// ===============================
// Helper: Fetch pending support messages count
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

// ===============================
// GET /admincontact - List all contact messages
router.get('/', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    
    // Order by accepted first (0 = unaccepted, 1 = accepted), then newest first
    const [messages] = await pool.query(
      'SELECT * FROM contact_messages ORDER BY accepted ASC, created_at DESC'
    );

    const requestsCount = await getMentorRequestsCount(req);
    const unacceptedCount = await getUnacceptedContactCount(req);
    const supportCount = await getSupportCount();
    const admin = await getAdmin(req); // ✅ fetch real admin from JWT

    res.render('admincontact', { messages, admin, requestsCount, unacceptedCount, supportCount });
  } catch (err) {
    console.error("❌ Error in /admincontact:", err);
    res.status(500).send('Server Error');
  }
});

// ===============================
// DELETE /admincontact/delete/:id - Delete a message
router.delete('/delete/:id', isAdminLoggedIn, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await initDatabase();
    const [result] = await pool.query('DELETE FROM contact_messages WHERE id = ?', [id]);
    res.json({ success: result.affectedRows > 0 });
  } catch (err) {
    console.error(err);
    res.json({ success: false });
  }
});

// ===============================
// POST /admincontact/accept/:id - Accept a message
router.post('/accept/:id', isAdminLoggedIn, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await initDatabase();

    // Update accepted column
    const [result] = await pool.query(
      'UPDATE contact_messages SET accepted = 1 WHERE id = ? AND accepted = 0',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.json({ success: false, msg: 'Message already accepted or not found' });
    }

    // Fetch updated unaccepted count
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS count FROM contact_messages WHERE accepted = 0'
    );
    const newCount = rows[0].count;

    res.json({ success: true, newCount });
  } catch (err) {
    console.error(err);
    res.json({ success: false, msg: 'Server error' });
  }
});


// ===============================
// GET /admincontact/count - Unaccepted messages count
router.get('/count', isAdminLoggedIn, async (req, res) => {
  try {
    const count = await getUnacceptedContactCount(req);
    res.json({ count });
  } catch (err) {
    console.error("❌ Error fetching unaccepted contact count:", err);
    res.json({ count: 0 });
  }
});

module.exports = router;
