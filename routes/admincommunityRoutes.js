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
// ------------------------------
// Helper functions for counts
// ------------------------------
async function getMentorRequestsCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT request_id FROM mentorship_requests WHERE accepted = 0");
    return rows.length;
  } catch (err) {
    console.error("❌ Error fetching mentor requests count:", err);
    return 0;
  }
}

async function getUnacceptedContactCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT id FROM contact_messages WHERE accepted = 0");
    return rows.length;
  } catch (err) {
    console.error("❌ Error fetching unaccepted contact count:", err);
    return 0;
  }
}

async function getSupportCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT COUNT(*) AS count FROM support_messages WHERE status = "Pending"');
    return rows[0].count || 0;
  } catch (err) {
    console.error('❌ Error fetching support count:', err);
    return 0;
  }
}

// ------------------------------
// GET /admincommunity - Admin Master Page
// ------------------------------
router.get('/', isAdminLoggedIn, async (req, res) => {
  // ✅ Fetch admin data properly
    const admin = await getAdmin(req);

  try {
    const pool = await initDatabase();
    const [categories] = await pool.query('SELECT * FROM admin_community ORDER BY category ASC');

    const requestsCount = await getMentorRequestsCount();
    const unacceptedCount = await getUnacceptedContactCount();
    const supportCount = await getSupportCount();

    res.render('admincommunity', {
      categories,
      admin,
      requestsCount,
      unacceptedCount,
      supportCount,
      feedbackCount: 0 // set your feedback logic if available
    });
  } catch (err) {
    console.error('❌ Error fetching community data:', err);
    res.status(500).send('Server Error');
  }
});

// ------------------------------
// GET /admincommunity/data - Return categories as JSON
// ------------------------------
router.get('/data', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [categories] = await pool.query('SELECT * FROM admin_community ORDER BY category ASC');
    res.json(categories);
  } catch (err) {
    console.error('❌ Error fetching categories JSON:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ------------------------------
// POST /admincommunity/add - Add new category
// ------------------------------
router.post('/add', isAdminLoggedIn, async (req, res) => {
  const { category, description, icon } = req.body;
  if (!category || !description || !icon)
    return res.json({ success: false, error: 'All fields required.' });

  try {
    const pool = await initDatabase();

    // Save to database; all categories link to forum.ejs
    await pool.query(
      'INSERT INTO admin_community (category, description, icon, link) VALUES (?, ?, ?, ?)',
      [category, description, icon, '/forum']
    );

    res.json({ success: true, message: 'Category added successfully!' });
  } catch (err) {
    console.error('❌ Error adding category:', err);
    res.json({ success: false, error: 'Server error' });
  }
});

// ------------------------------
// GET /community/:category - Render forum.ejs dynamically
// ------------------------------
router.get('/community/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const pool = await initDatabase();

    const [rows] = await pool.query(
      'SELECT * FROM admin_community WHERE LOWER(category) = ?',
      [category.toLowerCase()]
    );

    if (!rows.length) return res.status(404).send('Category not found');

    const cat = rows[0];

    // Render forum.ejs with dynamic data
    res.render('forum', {
      title: cat.category,
      description: cat.description,
      icon: cat.icon,
      admin: req.admin || null
    });

  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// ------------------------------
// DELETE /admincommunity/delete/:id - Delete category
// ------------------------------
router.delete('/delete/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const categoryId = req.params.id;
    if (!categoryId) return res.status(400).json({ error: 'Category ID is required' });

    const pool = await initDatabase();
    await pool.query('DELETE FROM admin_community WHERE community_id = ?', [categoryId]);

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting category:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ------------------------------
// GET /admincommunity/get/:id - Fetch single category
// ------------------------------
router.get('/get/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await initDatabase();

    const [rows] = await pool.query(
      'SELECT * FROM admin_community WHERE community_id = ?',
      [id]
    );

    if (!rows.length) return res.json({ success: false, error: 'Category not found' });

    res.json({ success: true, category: rows[0] });
  } catch (err) {
    console.error('❌ Error fetching category:', err);
    res.json({ success: false, error: 'Server error' });
  }
});

// ------------------------------
// PUT /admincommunity/update/:id - Update Category
// ------------------------------
router.put('/update/:id', isAdminLoggedIn, async (req, res) => {
  const { id } = req.params;
  const { category, description, icon } = req.body;

  if (!id || !category || !description || !icon) {
    return res.json({ success: false, error: 'All fields (category, description, icon) are required.' });
  }

  try {
    const pool = await initDatabase();

    const [result] = await pool.query(
      'UPDATE admin_community SET category = ?, description = ?, icon = ? WHERE community_id = ?',
      [category, description, icon, id]
    );

    if (result.affectedRows === 0) {
      return res.json({ success: false, error: 'No category found with this ID.' });
    }

    return res.json({ success: true, message: 'Category updated successfully!' });
  } catch (err) {
    console.error('Error updating category:', err);
    return res.json({ success: false, error: 'Database error while updating category.' });
  }
});

module.exports = router;
