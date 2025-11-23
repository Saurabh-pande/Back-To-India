const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isAdminLoggedIn } = require('../middleware/auth');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' }); // temporary folder for images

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
    const [rows] = await pool.query("SELECT COUNT(*) AS count FROM mentorship_requests WHERE accepted = 0");
    return rows[0]?.count || 0;
  } catch (err) {
    console.error("❌ Error fetching mentor requests count:", err);
    return 0;
  }
}

async function getUnacceptedContactCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT COUNT(*) AS count FROM contact_messages WHERE accepted = 0");
    return rows[0]?.count || 0;
  } catch (err) {
    console.error("❌ Error fetching unaccepted contact count:", err);
    return 0;
  }
}

async function getSupportCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT COUNT(*) AS count FROM support_messages WHERE status = "Pending"');
    return rows[0]?.count || 0;
  } catch (err) {
    console.error('❌ Error fetching support count:', err);
    return 0;
  }
}

// ------------------------------
// GET /cmscommunity - Load CMS page
// ------------------------------
router.get('/', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // ✅ Fetch admin data properly
    const admin = await getAdmin(req);

    const [adminCategories] = await pool.query(`SELECT community_id, category FROM admin_community ORDER BY category ASC`);
    const [savedCategories] = await pool.query(`SELECT community_id, category, description, icon, link, button_name, page_header, page_description, bg_image, globalTitle, globalContent, globalSubContent FROM community ORDER BY community_id ASC`);
    const [requestsCount, unacceptedCount, supportCount] = await Promise.all([
      getMentorRequestsCount(),
      getUnacceptedContactCount(),
      getSupportCount()
    ]);

    res.render('cmscommunity', {
      admin,
      categories: adminCategories,
      savedCategories,
      requestsCount,
      unacceptedCount,
      supportCount,
      feedbackCount: 0
    });
  } catch (err) {
    console.error("❌ Error fetching CMS community data:", err);
    res.status(500).send("Server Error");
  }
});

router.get('/get/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid category ID' });

    const pool = await initDatabase();
    const [rows] = await pool.query(
      `SELECT community_id, category, description, icon, link
       FROM admin_community
       WHERE community_id = ?`,
      [id]
    );

    if (!rows.length) return res.status(404).send({ error: 'Page Not Found' });

    const cat = rows[0];

    // ✅ Determine link prefix based on category type
    let prefix = '/forum'; // default
    const categoryLower = (cat.category || '').toLowerCase();

    if (categoryLower.includes('group')) prefix = '/groups';
    else if (categoryLower.includes('mentor') || categoryLower.includes('mentorship')) prefix = '/mentorship';
    else if (categoryLower.includes('story') || categoryLower.includes('stories')) prefix = '/stories';

    // ✅ Generate dynamic link if missing
    if (!cat.link || cat.link.trim() === '') {
      const slug = categoryLower.trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
      cat.link = `${prefix}/${slug}`;
    }

    res.json(cat);
  } catch (err) {
    console.error('❌ Error fetching category by ID:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ------------------------------
// GET / PUT /cmscommunity/modal/:id - Fetch & Update Category
// ------------------------------
router.route('/modal/:id')
  // GET category data for modal
  .get(isAdminLoggedIn, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (!id) return res.status(400).json({ success: false, error: 'Invalid category ID' });

      const pool = await initDatabase();
      const [rows] = await pool.query(`
        SELECT community_id, category, description, icon, link, button_name, page_header, page_description, bg_image,
               globalTitle, globalContent, globalSubContent
        FROM community
        WHERE community_id = ?
      `, [id]);
      console.log(rows);
      

      if (!rows.length) return res.status(404).json({ success: false, error: 'Category not found' });

      res.json({ success: true, category: rows[0] });
    } catch (err) {
      console.error('❌ Error fetching community category by ID:', err);
      res.status(500).json({ success: false, error: 'Server error' });
    }
  })

 // ------------------------------
// PUT /cmscommunity/modal/:id - Update Category (Full Save)
// ------------------------------
router.put('/modal/:id', isAdminLoggedIn, upload.single('bg_image'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ success: false, error: 'Invalid category ID' });

    let { category, description, icon, button_name, page_header, page_description, globalTitle, globalContent, globalSubContent } = req.body;

    // Validate required fields
    if (!category || !description || !icon || !button_name || !page_header || !page_description) {
      return res.status(400).json({ success: false, error: 'Required fields missing' });
    }

    // Default empty strings for optional global fields
    globalTitle = globalTitle?.trim() || '';
    globalContent = globalContent?.trim() || '';
    globalSubContent = globalSubContent?.trim() || '';

    const pool = await initDatabase();

    // Handle optional background image upload
    const bgImage = req.file ? `/uploads/${req.file.filename}` : null;

    // Generate unique slug
    const slugBase = category.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
    let slug = slugBase;
    let counter = 1;

    while (true) {
      const [rows] = await pool.query('SELECT COUNT(*) AS count FROM community WHERE slug = ? AND community_id != ?', [slug, id]);
      if (rows[0].count === 0) break;
      slug = `${slugBase}-${counter++}`;
    }

    // Determine prefix dynamically
    let prefix = '/forum';
    const categoryLower = category.toLowerCase();
    if (categoryLower.includes('group')) prefix = '/groups';
    else if (categoryLower.includes('mentor') || categoryLower.includes('mentorship')) prefix = '/mentorship';
    else if (categoryLower.includes('story') || categoryLower.includes('stories')) prefix = '/stories';

    const link = `${prefix}/${slug}`;

    // Build full update query (✅ includes all fields)
    let query = `
      UPDATE community
      SET category = ?, description = ?, icon = ?, button_name = ?, page_header = ?, 
          page_description = ?, slug = ?, link = ?, globalTitle = ?, globalContent = ?, 
          globalSubContent = ?
    `;
    const params = [
      category.trim(), description.trim(), icon.trim(), button_name.trim(),
      page_header.trim(), page_description.trim(), slug, link,
      globalTitle, globalContent, globalSubContent
    ];

    if (bgImage) {
      query += ', bg_image = ?';
      params.push(bgImage);
    }

    query += ' WHERE community_id = ?';
    params.push(id);

    await pool.query(query, params);

    res.json({
      success: true,
      message: '✅ Category updated successfully (all fields saved)',
      updatedCategory: { category, description, icon, button_name, page_header, page_description, slug, link, globalTitle, globalContent, globalSubContent, bg_image: bgImage }
    });

  } catch (err) {
    console.error('❌ Error updating category:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// ------------------------------
// GET cards JSON by category
// ------------------------------
router.get('/cards/:category', isAdminLoggedIn, async (req, res) => {
  try {
    const category = req.params.category.toLowerCase();
    const pool = await initDatabase();

    if (category === 'forum') {
      return res.json({
        cards: [{
          community_id: 0,
          category: 'Forum',
          description: 'Ask questions, share tips, and support each other in returning home.',
          icon: 'fa-solid fa-comments',
          link: '/forum'
        }]
      });
    }

    const [rows] = await pool.query(`SELECT community_id, category, description, icon, link FROM admin_community WHERE LOWER(category)=?`, [category]);
    if (!rows.length) return res.status(404).json({ error: 'Category not found', cards: [] });

    res.json({ cards: rows });
  } catch (err) {
    console.error('❌ Error fetching category cards:', err);
    res.status(500).json({ error: 'Server error', cards: [] });
  }
});

// ------------------------------
// Add a new community category
// ------------------------------
router.post('/add', isAdminLoggedIn, upload.single('bg_image'), async (req, res) => {
  try {
    let {
      category,
      description,
      icon,
      button_name,
      page_header,
      page_description,
      globalTitle,
      globalContent,
      globalSubContent
    } = req.body;

    // ✅ Validate required fields
    if (!category || !description || !icon || !button_name) {
      return res.status(400).json({ error: 'All required fields must be filled' });
    }

    // ✅ Default values for optional fields
    page_header = page_header?.trim() || `${category} Community`;
    page_description = page_description?.trim() || `Welcome to the ${category} community section.`;
    globalTitle = globalTitle?.trim() || `${category} Insights`;
    globalContent = globalContent?.trim() || `Explore ${category} discussions, updates, and resources.`;
    globalSubContent = globalSubContent?.trim() || `Stay connected and contribute to the ${category} community.`;

    const pool = await initDatabase();

    // ✅ Background image
    const bgImage = req.file ? `/uploads/${req.file.filename}` : '/images/default-bg.jpg';

    // ✅ Slug & link generation
    const baseSlug = category.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
    let slug = baseSlug;
    let counter = 1;
    while (true) {
      const [rows] = await pool.query('SELECT COUNT(*) AS count FROM community WHERE slug = ?', [slug]);
      if (rows[0].count === 0) break;
      slug = `${baseSlug}-${counter++}`;
    }

    let prefix = '/forum';
    const categoryLower = category.toLowerCase();
    if (categoryLower.includes('group')) prefix = '/groups';
    else if (categoryLower.includes('mentor') || categoryLower.includes('mentorship')) prefix = '/mentorship';
    else if (categoryLower.includes('story') || categoryLower.includes('stories')) prefix = '/stories';
    const link = `${prefix}/${slug}`;

    // ✅ Insert into DB
    const [result] = await pool.query(`
      INSERT INTO community 
      (category, description, icon, button_name, page_header, page_description, slug, link, bg_image, globalTitle, globalContent, globalSubContent)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      category.trim(),
      description.trim(),
      icon.trim(),
      button_name.trim(),
      page_header,
      page_description,
      slug,
      link,
      bgImage,
      globalTitle,
      globalContent,
      globalSubContent
    ]);

    res.json({
      success: true,
      message: '✅ Category added successfully',
      newCategory: {
        community_id: result.insertId,
        category,
        description,
        icon,
        button_name,
        page_header,
        page_description,
        slug,
        link,
        bg_image: bgImage,
        globalTitle,
        globalContent,
        globalSubContent
      }
    });

  } catch (err) {
    console.error('❌ Error adding category:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ------------------------------
// PUT /cmscommunity/add/:id - Update Category After Add (Full Save)
// ------------------------------
router.put('/add/:id', isAdminLoggedIn, upload.single('bg_image'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid category ID' });

    let { category, description, icon, button_name, page_header, page_description, globalTitle, globalContent, globalSubContent } = req.body;

    if (!category || !description || !icon || !button_name || !page_header || !page_description) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    globalTitle = globalTitle?.trim() || '';
    globalContent = globalContent?.trim() || '';
    globalSubContent = globalSubContent?.trim() || '';

    const pool = await initDatabase();
    const bgImage = req.file ? `/uploads/${req.file.filename}` : null;

    // Slug generation
    const baseSlug = category.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
    let slug = baseSlug;
    let counter = 1;

    while (true) {
      const [rows] = await pool.query('SELECT COUNT(*) AS count FROM community WHERE slug = ? AND community_id != ?', [slug, id]);
      if (rows[0].count === 0) break;
      slug = `${baseSlug}-${counter++}`;
    }

    // Determine prefix
    let prefix = '/forum';
    const categoryLower = category.toLowerCase();
    if (categoryLower.includes('group')) prefix = '/groups';
    else if (categoryLower.includes('mentor') || categoryLower.includes('mentorship')) prefix = '/mentorship';
    else if (categoryLower.includes('story') || categoryLower.includes('stories')) prefix = '/stories';

    const link = `${prefix}/${slug}`;

    // Full update with all required fields
    let query = `
      UPDATE community
      SET category = ?, description = ?, icon = ?, button_name = ?, page_header = ?, 
          page_description = ?, slug = ?, link = ?, globalTitle = ?, globalContent = ?, 
          globalSubContent = ?
    `;
    const params = [
      category.trim(), description.trim(), icon.trim(), button_name.trim(),
      page_header.trim(), page_description.trim(), slug, link,
      globalTitle, globalContent, globalSubContent
    ];

    if (bgImage) {
      query += ', bg_image = ?';
      params.push(bgImage);
    }

    query += ' WHERE community_id = ?';
    params.push(id);

    await pool.query(query, params);

    res.json({
      success: true,
      message: '✅ Category updated successfully (all fields saved)',
      updatedCategory: { category, description, icon, button_name, page_header, page_description, slug, link, globalTitle, globalContent, globalSubContent, bg_image: bgImage }
    });

  } catch (err) {
    console.error('❌ Error updating category:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/delete/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'Category ID is required' });

    const pool = await initDatabase();
    await pool.query('DELETE FROM community WHERE community_id=?', [id]);
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting category:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ------------------------------
// GET /cmscommunity/:slug - Render page by slug
// ------------------------------
router.get('/:slug', isAdminLoggedIn, async (req, res) => {
  try {
    const slug = req.params.slug;
    const pool = await initDatabase();
    const [rows] = await pool.query(`SELECT * FROM community WHERE slug=?`, [slug]);
    if (!rows.length) return res.status(404).render('404', { pageTitle: 'Page Not Found' });

    const page = rows[0];
    const [supportCount, requestsCount, unacceptedCount] = await Promise.all([
      getSupportCount(),
      getMentorRequestsCount(),
      getUnacceptedContactCount()
    ]);

    res.render('community-page', { page, supportCount, requestsCount, unacceptedCount, feedbackCount: 0 });
  } catch (err) {
    console.error('❌ Error fetching slug page:', err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
