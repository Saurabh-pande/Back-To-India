const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isAdminLoggedIn } = require('../middleware/auth');

// ================= Helper: get admin info using JWT =================
async function getAdmin(req) {
  if (!req.admin) return null; // ✅ fetch admin from JWT middleware
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT * FROM admin WHERE admin_id=?', [req.admin.admin_id]);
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

// ================= GET /admin/mentor-requests =================
router.get('/', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // Fetch real admin info using JWT
    const admin = await getAdmin(req);

    // Fetch all mentorship requests
    const [requests] = await pool.query(`
      SELECT request_id, requester_name, requester_email, city, needs, mobile, created_at, accepted
      FROM mentorship_requests
      ORDER BY accepted ASC, created_at DESC
    `);

    // Count unaccepted mentor requests
    const requestsCount = requests.filter(r => r.accepted === 0).length;

    // Count pending support messages
    const supportCount = await getSupportCount();

    // Count unaccepted contact messages
    const [contactRequests] = await pool.query('SELECT id FROM contact_messages WHERE accepted = 0');
const unacceptedCount = contactRequests.length;

res.render('adminmentor', {
  admin,               
  requests,
  requestsCount,       
  supportCount, 
  unacceptedCount,        
  seenRequests: []     
});

  } catch (err) {
    console.error('❌ Error fetching mentorship requests:', err);
    res.status(500).send('Database error');
  }
});

// ================= POST /admin/mentor-requests/accept/:id =================
router.post('/accept/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const { id } = req.params;

    const [result] = await pool.query(
      'UPDATE mentorship_requests SET accepted = 1 WHERE request_id = ?',
      [id]
    );

    res.json({ success: result.affectedRows > 0 });
  } catch (err) {
    console.error('❌ Error accepting mentorship request:', err);
    res.status(500).json({ success: false, message: 'Database update failed' });
  }
});

// ================= DELETE /admin/mentor-requests/delete/:id =================
router.delete('/delete/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const { id } = req.params;

    const [result] = await pool.query(
      'DELETE FROM mentorship_requests WHERE request_id = ?',
      [id]
    );

    res.json({ success: result.affectedRows > 0 });
  } catch (err) {
    console.error('❌ Error deleting mentorship request:', err);
    res.status(500).json({ success: false, message: 'Database delete failed' });
  }
});

// ================= GET /admin/mentor-requests/count =================
router.get('/requests/count', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [requests] = await pool.query(
      'SELECT request_id FROM mentorship_requests WHERE accepted = 0'
    );

    res.json({ count: requests.length });
  } catch (err) {
    console.error('❌ Error fetching unaccepted mentorship request count:', err);
    res.status(500).json({ count: 0 });
  }
});

module.exports = router;
