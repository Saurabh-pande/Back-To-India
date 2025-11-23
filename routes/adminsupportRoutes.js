const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isAdminLoggedIn } = require('../middleware/auth');

// ✅ Add this helper (same as in your working file)
async function getAdmin(req) {
  if (!req.admin) return null;
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT * FROM admin WHERE admin_id = ?', [req.admin.admin_id]);
    return rows[0] || {
      username: "Admin",
      profile_photo: "/images/admin-avatar.png",
      full_name: "Admin",
      email: "",
      phone: "",
      role: "Administrator",
    };
  } catch (err) {
    console.error("❌ Error fetching admin info:", err);
    return {
      username: "Admin",
      profile_photo: "/images/admin-avatar.png",
      full_name: "Admin",
      email: "",
      phone: "",
      role: "Administrator",
    };
  }
}
// ============================
// GET /adminsupport
// Render support management page with all counts
// ============================
router.get('/', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // ✅ Fetch admin data properly
    const admin = await getAdmin(req);

    // Fetch all support messages
    const [supportMessages] = await pool.query(
      'SELECT id, name, email, message, status, created_at FROM support_messages ORDER BY created_at DESC'
    );

    // Count pending support messages
    const supportCount = supportMessages.filter(msg => msg.status === 'Pending').length;

    // Count unaccepted contact messages
    const [contactRequests] = await pool.query(
      'SELECT id FROM contact_messages WHERE accepted = 0'
    );
    const unacceptedCount = contactRequests.length;

    // Count unaccepted mentorship requests
    const [[{ requestsCount }]] = await pool.query(
      'SELECT COUNT(*) AS requestsCount FROM mentorship_requests WHERE accepted = 0'
    );

    res.render('adminsupport', {
      admin,
      supportMessages,
      supportCount,
      unacceptedCount,      // <-- use this for contact badge
      requestsCount
    });

  } catch (err) {
    console.error('❌ Error fetching support messages:', err);
    res.status(500).send('Server Error');
  }
});

// ============================
// GET /adminsupport/count
// Return pending support messages count for badge
// ============================
router.get('/count', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [[{ count }]] = await pool.query(
      'SELECT COUNT(*) AS count FROM support_messages WHERE status = "Pending"'
    );
    res.json({ count });
  } catch (err) {
    console.error('❌ Error fetching support count:', err);
    res.json({ count: 0 });
  }
});

// ============================
// GET /admincontact/count
// Return pending contact messages count for badge
// ============================
router.get('/admincontact/count', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [[{ count }]] = await pool.query(
      'SELECT COUNT(*) AS count FROM contact_messages WHERE accepted = 0'
    );
    res.json({ count });
  } catch (err) {
    console.error('❌ Error fetching contact count:', err);
    res.json({ count: 0 });
  }
});

// ============================
// POST /adminsupport/accept/:id
// Accept a support message
// ============================
router.post('/accept/:id', isAdminLoggedIn, async (req, res) => {
  const id = req.params.id;
  try {
    const pool = await initDatabase();
    const [result] = await pool.query(
      'UPDATE support_messages SET status = "Accepted" WHERE id = ? AND status = "Pending"',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.json({ success: false, msg: 'Message already accepted or not found' });
    }

    // Return updated support count
    const [[{ count }]] = await pool.query(
      'SELECT COUNT(*) AS count FROM support_messages WHERE status = "Pending"'
    );

    res.json({ success: true, newCount: count });
  } catch (err) {
    console.error('❌ Error accepting support message:', err);
    res.json({ success: false, msg: 'Server error' });
  }
});

// ============================
// DELETE /adminsupport/delete/:id
// Delete a support message
// ============================
router.delete('/delete/:id', isAdminLoggedIn, async (req, res) => {
  const id = req.params.id;
  try {
    const pool = await initDatabase();
    const [result] = await pool.query(
      'DELETE FROM support_messages WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.json({ success: false, msg: 'Message not found' });
    }

    // Return updated support count
    const [[{ count }]] = await pool.query(
      'SELECT COUNT(*) AS count FROM support_messages WHERE status = "Pending"'
    );

    res.json({ success: true, newCount: count });
  } catch (err) {
    console.error('❌ Error deleting support message:', err);
    res.json({ success: false, msg: 'Server error' });
  }
});

module.exports = router;
