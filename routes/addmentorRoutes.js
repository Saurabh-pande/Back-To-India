const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isAdminLoggedIn } = require('../middleware/auth');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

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
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS count FROM mentorship_requests WHERE accepted = 0'
    );
    return rows[0]?.count || 0;
  } catch (err) {
    console.error('❌ Error fetching mentor requests count:', err);
    return 0;
  }
}

async function getUnacceptedContactCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS count FROM contact_messages WHERE accepted = 0'
    );
    return rows[0]?.count || 0;
  } catch (err) {
    console.error('❌ Error fetching unaccepted contact count:', err);
    return 0;
  }
}

async function getSupportCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS count FROM support_messages WHERE status = "Pending"'
    );
    return rows[0]?.count || 0;
  } catch (err) {
    console.error('❌ Error fetching support count:', err);
    return 0;
  }
}

// ------------------------------
// GET /addmentor - Render page
// ------------------------------
router.get('/', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // ✅ Fetch admin data properly
    const admin = await getAdmin(req);

    const [requestsCount, unacceptedCount, supportCount] = await Promise.all([
      getMentorRequestsCount(),
      getUnacceptedContactCount(),
      getSupportCount()
    ]);

    // Fetch mentorship pages for dropdown
    const [communities] = await pool.query(
      "SELECT community_id, category, link AS slug FROM community WHERE link LIKE '/mentorship%' ORDER BY category ASC"
    );

    const selectedLink = req.query.page || '';
    let mentors = [];
    if (selectedLink) {
      const [rows] = await pool.query(
        "SELECT mentor_id, name, expertise, city, slug, bio FROM mentors WHERE slug = ? ORDER BY created_at DESC",
        [selectedLink]
      );
      mentors = rows;
    }

    res.render('addmentor', {
      pageTitle: 'Add Mentor',
      admin,
      username: req.admin?.username || '',
      profilePic: req.admin?.profile_photo || '/images/default-admin.png',
      userId: req.admin?.id || null,
      successMessage: null,
      errorMessage: null, // always include this
      requestsCount,
      unacceptedCount,
      supportCount,
      feedbackCount: 0,
      communities,
      mentors,
      selectedLink
    });

  } catch (err) {
    console.error('❌ Error loading Add Mentor page:', err);
    res.status(500).render('addmentor', {
      pageTitle: 'Add Mentor',
      admin,
      username: req.admin?.username || '',
      profilePic: req.admin?.profile_photo || '/images/default-admin.png',
      userId: req.admin?.id || null,
      successMessage: null,
      errorMessage: null, // always include this
      requestsCount: 0,
      unacceptedCount: 0,
      supportCount: 0,
      feedbackCount: 0,
      communities: [],
      mentors: [],
      selectedLink: ''
    });
  }
});

// ------------------------------
// POST /addmentor/add - Insert mentor
// ------------------------------
router.post('/add', isAdminLoggedIn, upload.none(), async (req, res) => {
  const { name, expertise, city, community_id, bio, bg_image } = req.body;
  let pool;

  try {
    pool = await initDatabase();

    const [requestsCount, unacceptedCount, supportCount] = await Promise.all([
      getMentorRequestsCount(),
      getUnacceptedContactCount(),
      getSupportCount()
    ]);

    if (!name?.trim() || !expertise?.trim() || !city?.trim() || !community_id?.trim() || !bio?.trim()) {
      const [communities] = await pool.query(
        "SELECT community_id, category, link AS slug FROM community WHERE link LIKE '/mentorship%' ORDER BY category ASC"
      );
      return res.render('addmentor', {
        pageTitle: 'Add Mentor',
        admin: req.admin || null,
        username: req.admin?.username || '',
        profilePic: req.admin?.profile_photo || '/images/default-admin.png',
        userId: req.admin?.id || null,
        successMessage: null,
        errorMessage: 'All fields are required.',
        requestsCount,
        unacceptedCount,
        supportCount,
        feedbackCount: 0,
        communities
      });
    }

    // Use the community slug directly
    const [communityRows] = await pool.query(
      "SELECT link FROM community WHERE community_id = ? LIMIT 1",
      [community_id]
    );
    if (!communityRows.length) throw new Error('Selected community not found');
    const communitySlug = communityRows[0].link;

    // Check for duplicate mentor
    const [existingMentor] = await pool.query(
      "SELECT * FROM mentors WHERE name = ? AND slug = ? LIMIT 1",
      [name.trim(), communitySlug]
    );
    if (existingMentor.length > 0) {
      const [communities] = await pool.query(
        "SELECT community_id, category, link AS slug FROM community WHERE link LIKE '/mentorship%' ORDER BY category ASC"
      );
      return res.render('addmentor', {
        pageTitle: 'Add Mentor',
        admin: req.admin || null,
        username: req.admin?.username || '',
        profilePic: req.admin?.profile_photo || '/images/default-admin.png',
        userId: req.admin?.id || null,
        successMessage: null,
        errorMessage: '',
        requestsCount,
        unacceptedCount,
        supportCount,
        feedbackCount: 0,
        communities
      });
    }

    // Insert mentor
    await pool.query(
      `INSERT INTO mentors (name, slug, expertise, city, bio, bg_image)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name.trim(), communitySlug, expertise.trim(), city.trim(), bio.trim(), bg_image || '/images/mentorship.webp']
    );

    const [communities] = await pool.query(
      "SELECT community_id, category, link AS slug FROM community WHERE link LIKE '/mentorship%' ORDER BY category ASC"
    );

    res.render('addmentor', {
      pageTitle: 'Add Mentor',
      admin: req.admin || null,
      username: req.admin?.username || '',
      profilePic: req.admin?.profile_photo || '/images/default-admin.png',
      userId: req.admin?.id || null,
      successMessage: '✅ Mentor added successfully!',
      errorMessage: null,
      requestsCount,
      unacceptedCount,
      supportCount,
      feedbackCount: 0,
      communities
    });

  } catch (err) {
    console.error('❌ Error adding mentor:', err);

    let communities = [];
    try {
      if (pool) {
        const [rows] = await pool.query(
          "SELECT community_id, category, link AS slug FROM community WHERE link LIKE '/mentorship%' ORDER BY category ASC"
        );
        communities = rows;
      }
    } catch (e) {
      console.error('❌ Error fetching communities in catch block:', e);
    }

    res.status(500).render('addmentor', {
      pageTitle: 'Add Mentor',
      admin: req.admin || null,
      username: req.admin?.username || '',
      profilePic: req.admin?.profile_photo || '/images/default-admin.png',
      userId: req.admin?.id || null,
      successMessage: null,
      errorMessage: 'Failed to add mentor. Please try again later.',
      requestsCount: 0,
      unacceptedCount: 0,
      supportCount: 0,
      feedbackCount: 0,
      communities
    });
  }
});

// ------------------------------
// API: Get Mentors by Page Link
// ------------------------------
router.get('/api/mentors', async (req, res) => {
  const { link } = req.query;
  if (!link) return res.json([]);
  try {
    const pool = await initDatabase();
    const [mentors] = await pool.query(
      "SELECT mentor_id, name, expertise, city, bio, slug FROM mentors WHERE slug = ? ORDER BY created_at DESC",
      [link]
    );
    res.json(mentors);
  } catch (err) {
    console.error('❌ Error fetching mentors:', err);
    res.status(500).json([]);
  }
});

// ------------------------------
// DELETE Mentor
// ------------------------------
router.delete('/delete/:id', isAdminLoggedIn, async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ success: false, message: 'Mentor ID is required' });
  }

  try {
    const pool = await initDatabase();
    const [result] = await pool.query("DELETE FROM mentors WHERE mentor_id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Mentor not found' });
    }

    // Return JSON for AJAX requests
    res.json({ success: true, message: 'Mentor deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting mentor:', err);
    res.status(500).json({ success: false, message: 'Failed to delete mentor' });
  }
});

// ------------------------------
// Update Mentor Info
// ------------------------------
router.post('/update/:id', isAdminLoggedIn, async (req, res) => {
  const { id } = req.params;
  const { name, expertise, city, bio } = req.body;

  // Validate required fields
  if (!name || !expertise || !city || !bio) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  try {
    const pool = await initDatabase();

    // Update only the specified fields, slug remains unchanged
    await pool.query(
      "UPDATE mentors SET name = ?, expertise = ?, city = ?, bio = ? WHERE mentor_id = ?",
      [name.trim(), expertise.trim(), city.trim(), bio.trim(), id]
    );

    res.json({ success: true, message: 'Mentor updated successfully' });
  } catch (err) {
    console.error('❌ Error updating mentor:', err);
    res.status(500).json({ success: false, message: 'Failed to update mentor' });
  }
});

module.exports = router;  