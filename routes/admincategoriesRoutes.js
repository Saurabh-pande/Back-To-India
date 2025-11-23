// routes/adminCategories.js
const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isAdminLoggedIn } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ============================
// 📁 Multer setup for image uploads
// ============================
const imagesDir = path.join(__dirname, '../public/images');
if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, imagesDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// ============================
// 👑 Admin helper
// ============================
async function getAdmin(req) {
  if (!req.admin) return null;
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT * FROM admin WHERE admin_id=?', [req.admin.admin_id]);
    return rows[0] || { username: "Admin", profile_photo: "/images/admin-avatar.png" };
  } catch {
    return { username: "Admin", profile_photo: "/images/admin-avatar.png" };
  }
}

// ============================
// 📊 Dashboard counters
// ============================
async function getCount(query) {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(query);
    return rows[0]?.count || 0;
  } catch {
    return 0;
  }
}

const getMentorRequestsCount = () => getCount("SELECT COUNT(*) AS count FROM mentor_requests WHERE status='pending'");
const getSupportCount = () => getCount("SELECT COUNT(*) AS count FROM support_messages WHERE status='Pending'");
const getFeedbackCount = () => getCount("SELECT COUNT(*) AS count FROM feedback WHERE accepted=0");
const getContactCount = () => getCount('SELECT COUNT(*) AS count FROM contact_messages WHERE status="Pending"');

// ============================
// 🔗 Slug generator (category slug)
// ============================
function generateSlug(title) {
  return title.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '');
}

// ============================
// 🗂️ GET: Admin categories page
// ============================
router.get('/', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const admin = await getAdmin(req);

    const [rows] = await pool.query(`
      SELECT c.id, c.title, c.slug, c.link_url, i.filename AS img_filename
      FROM categories c
      LEFT JOIN images i ON c.img_id = i.id
      ORDER BY c.id ASC
    `);

    const categories = rows.map(cat => ({
      id: cat.id,
      title: cat.title,
      slug: cat.slug,
      link_url: cat.link_url,
      img_url: cat.img_filename ? `/images/${cat.img_filename}` : '/images/default.png'
    }));

    const [requestsCount, supportCount, feedbackCount, contactCount] = await Promise.all([
      getMentorRequestsCount(),
      getSupportCount(),
      getFeedbackCount(),
      getContactCount()
    ]);

    res.render('admincategories', { admin, categories, requestsCount, supportCount, feedbackCount, contactCount });
  } catch (err) {
    console.error(err);
    res.status(500).render('admincategories', { admin: await getAdmin(req), categories: [] });
  }
});

// ============================
// 📦 GET JSON categories
// ============================
router.get('/json', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(`
      SELECT c.id, c.title, c.slug, c.link_url, i.filename AS img_filename
      FROM categories c
      LEFT JOIN images i ON c.img_id = i.id
      ORDER BY c.id ASC
    `);
    const categories = rows.map(cat => ({
      id: cat.id,
      title: cat.title,
      slug: cat.slug,
      link_url: cat.link_url,
      img_url: cat.img_filename ? `/images/${cat.img_filename}` : '/images/default.png'
    }));
    res.json({ categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ categories: [] });
  }
});

// ============================
// ➕ POST: Add category + default jobs
// ============================
router.post('/add', isAdminLoggedIn, upload.single('img_file'), async (req, res) => {
  try {
    const pool = await initDatabase();

    const { title, internal_link } = req.body;
    if (!title?.trim()) return res.status(400).json({ success: false, message: 'Title is required' });

    const categorySlug = generateSlug(title);
    const link_url = internal_link?.trim() || `/job/${categorySlug}`;

    // Upload image
    let imgId = null;
    let imgFilename = '';
    if (req.file) {
      const [imgResult] = await pool.query(
        'INSERT INTO images (filename, created_at) VALUES (?, NOW())',
        [req.file.filename]
      );
      imgId = imgResult.insertId;
      imgFilename = req.file.filename;
    }

    // Create category
    const [catResult] = await pool.query(
      `INSERT INTO categories (title, slug, link_url, img_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, NOW(), NOW())`,
      [title.trim(), categorySlug, link_url, imgId]
    );
    const categoryId = catResult.insertId;

    // Default jobs
    const jobsData = [
      { sector: "Information Technology", description: "India’s IT sector is growing.", work_culture_title: "Innovation Culture", work_culture_description: "Encourages creativity." },
      { sector: "Healthcare", description: "Healthcare opportunities across India.", work_culture_title: "Patient Care Focus", work_culture_description: "Prioritize empathy." },
      { sector: "Education", description: "Demand for teachers and tutors.", work_culture_title: "Collaborative Environment", work_culture_description: "Collaborate with peers." },
      { sector: "Manufacturing", description: "Roles in production and operations.", work_culture_title: "Safety & Discipline", work_culture_description: "Focus on safety." },
      { sector: "E-Commerce", description: "Growth in logistics and digital marketing.", work_culture_title: "Dynamic Environment", work_culture_description: "Fast-paced workplaces." },
      { sector: "Finance & Banking", description: "Opportunities in fintech.", work_culture_title: "Ethics & Accuracy", work_culture_description: "Integrity and accuracy." },
      { sector: "Tourism & Hospitality", description: "Jobs in travel and hotels.", work_culture_title: "Service-Oriented", work_culture_description: "Guest experience focus." },
      { sector: "Startups & Entrepreneurship", description: "Vibrant ecosystem with opportunities.", work_culture_title: "Agile & Flexible", work_culture_description: "Focus on innovation." }
    ];

    for (const job of jobsData) {
      await pool.query(
        `INSERT INTO jobs (category_id, sector, description, work_culture_title, work_culture_description, created_at, updated_at)
         SELECT ?, ?, ?, ?, ?, NOW(), NOW()
         FROM DUAL
         WHERE NOT EXISTS (
           SELECT 1 FROM jobs WHERE category_id=? AND sector=?
         )`,
        [categoryId, job.sector, job.description, job.work_culture_title, job.work_culture_description, categoryId, job.sector]
      );
    }

    res.json({
      success: true,
      message: `Category '${title}' created with ${jobsData.length} jobs.`,
      category: { id: categoryId, title, slug: categorySlug, link_url, img_filename: imgFilename, img_url: imgFilename ? `/images/${imgFilename}` : '/images/default.png' }
    });
  } catch (err) {
    console.error('❌ Error adding category:', err);
    res.status(500).json({ success: false, message: err.sqlMessage || 'Server error' });
  }
});

// ============================
// ✏️ POST: Edit category
// ============================
router.post('/edit/:id', isAdminLoggedIn, upload.single('img_file'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { title, internal_link } = req.body;
    if (!title?.trim()) return res.status(400).json({ success: false, message: 'Title is required' });

    const pool = await initDatabase();
    const [rows] = await pool.query(
      `SELECT c.img_id, i.filename AS img_filename 
       FROM categories c 
       LEFT JOIN images i ON c.img_id=i.id 
       WHERE c.id=?`,
      [id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Category not found' });

    let { img_id: oldImgId, img_filename: oldImgFilename } = rows[0];
    let newImgId = oldImgId;
    let imgFilename = oldImgFilename;

    if (req.file) {
      const [imgResult] = await pool.query('INSERT INTO images (filename, created_at) VALUES (?, NOW())', [req.file.filename]);
      newImgId = imgResult.insertId;
      imgFilename = req.file.filename;

      if (oldImgFilename) {
        const oldPath = path.join(imagesDir, oldImgFilename);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        await pool.query('DELETE FROM images WHERE id=?', [oldImgId]);
      }
    }

    const slug = generateSlug(title);
    const link_url = internal_link?.trim() || `/job/${slug}`;

    await pool.query(
      `UPDATE categories SET title=?, slug=?, link_url=?, img_id=?, updated_at=NOW() WHERE id=?`,
      [title.trim(), slug, link_url, newImgId, id]
    );

    res.json({ success: true, category: { id, title, slug, link_url, img_filename: imgFilename, img_url: imgFilename ? `/images/${imgFilename}` : '/images/default.png' } });
  } catch (err) {
    console.error("❌ Edit error:", err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ============================
// 🗑️ POST: Delete category
// ============================
router.post('/delete/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const pool = await initDatabase();

    const [rows] = await pool.query(
      `SELECT c.img_id, i.filename AS img_filename 
       FROM categories c 
       LEFT JOIN images i ON c.img_id=i.id 
       WHERE c.id=?`,
      [id]
    );

    if (rows.length && rows[0].img_filename) {
      const imgPath = path.join(imagesDir, rows[0].img_filename);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      await pool.query('DELETE FROM images WHERE id=?', [rows[0].img_id]);
    }

    await pool.query('DELETE FROM categories WHERE id=?', [id]);
    await pool.query('DELETE FROM jobs WHERE category_id=?', [id]); // Remove jobs too
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Delete error:", err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ============================
// 🌐 GET: Render single category page with jobs
// ============================
router.get('/:slug', isAdminLoggedIn, async (req, res) => {
  try {
    const slug = req.params.slug;
    const pool = await initDatabase();

    const [categoryRows] = await pool.query('SELECT * FROM categories WHERE slug=?', [slug]);
    if (!categoryRows.length) return res.status(404).render('404', { pageTitle: 'Page Not Found' });

    const category = categoryRows[0];

    const [jobs] = await pool.query('SELECT * FROM jobs WHERE category_id=? ORDER BY id ASC', [category.id]);

    const [requestsCount, supportCount, feedbackCount, contactCount] = await Promise.all([
      getMentorRequestsCount(),
      getSupportCount(),
      getFeedbackCount(),
      getContactCount()
    ]);

    res.render('category', { category, jobs, requestsCount, supportCount, feedbackCount, contactCount });
  } catch (err) {
    console.error('❌ Error rendering category page:', err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
