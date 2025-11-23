const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isAdminLoggedIn } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ============================
// 🔧 Multer setup
// ============================
const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// ============================
// 🗂 Static categories
// ============================
const staticCategories = {
  job: { table: 'jobs', idField: 'job_id', fields: ['sector','description','work_culture_title','work_culture_description'] },
  housing: { table: 'housing', idField: 'id', fields: ['sector','description','work_culture_title','work_culture_description'] },
  school: { table: 'schools', idField: 'id', fields: ['sector','description','work_culture_title','work_culture_description'] },
  health: { table: 'healthcare', idField: 'id', fields: ['sector','description','work_culture_title','work_culture_description'] },
  education: { table: 'higher_education', idField: 'id', fields: ['sector','description','work_culture_title','work_culture_description'] },
  hills: { table: 'hills', idField: 'id', fields: ['sector','description','work_culture_title','work_culture_description'] },
  tax: { table: 'tax', idField: 'id', fields: ['sector','description','work_culture_title','work_culture_description'] },
  map: { table: 'map_locations', idField: 'location_id', fields: ['name','address','city','state','country','latitude','longitude','description'] }
};

// ============================
// 👤 Admin helper
// ============================
async function getAdmin(req) {
  if (!req.admin) return null;
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT * FROM admin WHERE admin_id=?', [req.admin.admin_id]);
    return rows[0] || { username:"Admin", profile_photo:"/images/admin-avatar.png", full_name:"Admin", email:"", phone:"", role:"Administrator" };
  } catch(err) {
    console.error(err);
    return { username:"Admin", profile_photo:"/images/admin-avatar.png", full_name:"Admin", email:"", phone:"", role:"Administrator" };
  }
}

// ============================
// 📊 Navbar counts
// ============================
async function getNavbarCounts() {
  const pool = await initDatabase();
  const [[supportRows]] = await pool.query('SELECT COUNT(*) AS count FROM support_messages WHERE status="Pending"');
  const [[requestRows]] = await pool.query('SELECT COUNT(*) AS count FROM mentorship_requests WHERE accepted=0');
  const [[contactRows]] = await pool.query('SELECT COUNT(*) AS count FROM contact_messages WHERE accepted=0');
  return {
    supportCount: supportRows.count || 0,
    requestsCount: requestRows.count || 0,
    unacceptedCount: contactRows.count || 0,
    feedbackCount: 0
  };
}

// ============================
// Helper: Fetch data for a category
// ============================
async function fetchCategoryData(slug) {
  if(!staticCategories[slug]) throw new Error('Category not found');
  const cfg = staticCategories[slug];
  const pool = await initDatabase();
  const [rows] = await pool.query(`SELECT * FROM ${cfg.table} ORDER BY ${cfg.idField} DESC`);
  return { data: rows, fields: cfg.fields, idField: cfg.idField };
}

// ============================
// 📄 GET /updatecategory
// ============================
router.get('/', isAdminLoggedIn, async (req,res)=>{
  try {
    const admin = await getAdmin(req);
    const pool = await initDatabase();
    const [categories] = await pool.query('SELECT id,title,link_url,slug FROM categories ORDER BY id DESC');
    const counts = await getNavbarCounts();

    res.render('updatecategory', {
      admin,
      username:req.admin?.username || '',
      profilePic:req.admin?.profile_photo || '/images/default-admin.png',
      userId:req.admin?.id || null,
      categories,
      ...counts
    });
  } catch(err){
    console.error(err);
    res.status(500).send('Server error');
  }
});

// ============================
// 📥 GET /manageData/:category
// ============================
router.get('/manageData/:category', isAdminLoggedIn, async (req,res)=>{
  try {
    const slug = req.params.category.toLowerCase();
    const result = await fetchCategoryData(slug);
    res.json({ success:true, ...result });
  } catch(err){
    console.error(err);
    res.status(500).json({ success:false, error:err.message });
  }
});

// ============================
// POST /manageData/:category
// ============================
router.post('/manageData/:category', isAdminLoggedIn, upload.single('image'), async (req,res)=>{
  try {
    const slug = req.params.category.toLowerCase();
    if(!staticCategories[slug]) return res.status(400).json({ success:false, error:'Invalid category' });

    const cfg = staticCategories[slug];
    const pool = await initDatabase();

    const values = cfg.fields.map(f => req.body[f] || null);
    if(cfg.fields.includes('image') && req.file) values[cfg.fields.indexOf('image')] = req.file.filename;

    const placeholders = cfg.fields.map(()=>'?').join(',');
    const [result] = await pool.query(`INSERT INTO ${cfg.table} (${cfg.fields.join(',')}) VALUES (${placeholders})`, values);
    const [rows] = await pool.query(`SELECT * FROM ${cfg.table} WHERE ${cfg.idField}=?`, [result.insertId]);

    res.json({ success:true, message:'Entry added successfully', data:rows[0] });
  } catch(err){
    console.error(err);
    res.status(500).json({ success:false, error:err.message });
  }
});

// ============================
// PUT /manageData/:category/:id
// ============================
router.put('/manageData/:category/:id', isAdminLoggedIn, upload.single('image'), async (req,res)=>{
  try {
    const slug = req.params.category.toLowerCase();
    const id = req.params.id;
    if(!staticCategories[slug]) return res.status(400).json({ success:false, error:'Invalid category' });

    const cfg = staticCategories[slug];
    const pool = await initDatabase();

    const values = cfg.fields.map(f => req.body[f] || null);
    if(cfg.fields.includes('image') && req.file) values[cfg.fields.indexOf('image')] = req.file.filename;

    const setQuery = cfg.fields.map(f=>`${f}=?`).join(',');
    values.push(id);

    await pool.query(`UPDATE ${cfg.table} SET ${setQuery} WHERE ${cfg.idField}=?`, values);
    const [rows] = await pool.query(`SELECT * FROM ${cfg.table} WHERE ${cfg.idField}=?`, [id]);

    res.json({ success:true, message:'Entry updated successfully', data:rows[0] });
  } catch(err){
    console.error(err);
    res.status(500).json({ success:false, error:err.message });
  }
});

// ============================
// DELETE /manageData/:category/:id
// ============================
router.delete('/manageData/:category/:id', isAdminLoggedIn, async (req,res)=>{
  try {
    const slug = req.params.category.toLowerCase();
    const id = req.params.id;
    if(!staticCategories[slug]) return res.status(400).json({ success:false, error:'Invalid category' });

    const cfg = staticCategories[slug];
    const pool = await initDatabase();

    await pool.query(`DELETE FROM ${cfg.table} WHERE ${cfg.idField}=?`, [id]);
    res.json({ success:true, message:'Entry deleted successfully' });
  } catch(err){
    console.error(err);
    res.status(500).json({ success:false, error:err.message });
  }
});

// ============================
// 🌐 GET category page by slug
// Handles /job, /job/:slug, /housing, etc.
// ============================
router.get('/:category/:slug', async (req,res)=>{
  try {
    const { category, slug } = req.params;
    const slugLower = category.toLowerCase();
    const cfg = staticCategories[slugLower];
    const pool = await initDatabase();

    if(!cfg) return res.status(404).send('Category not found');

    // Map locations
    if(slugLower === 'map'){
      if(!slug) return res.status(404).send('Map page not found');
      const [rows] = await pool.query(`SELECT * FROM ${cfg.table} WHERE name=?`, [slug]);
      if(!rows.length) return res.status(404).send('Page not found');
      return res.render('categoryPage', { page: rows[0], category });
    }

    // Jobs
    if(slugLower === 'job'){
      let category_id;
      if(slug){
        const [catRows] = await pool.query('SELECT id,title,slug FROM categories WHERE slug=?', [slug]);
        
        if(!catRows.length) return res.status(404).send('Category not found');
        category_id = catRows[0].id;
      } else {
        const [catRows] = await pool.query('SELECT id,title,slug FROM categories ORDER BY id ASC LIMIT 1');
        if(!catRows.length) return res.status(404).send('No categories found');
        category_id = catRows[0].id;
      }

      const [jobRows] = await pool.query('SELECT * FROM jobs WHERE category_id=? ORDER BY job_id DESC', [category_id]);
      if(!jobRows.length) return res.status(404).send('No jobs found for this category');

      return res.render('categoryPage', { page: jobRows, category: { id: category_id } });
    }

    // Other static categories
    const [rows] = await pool.query(`SELECT * FROM ${cfg.table} ORDER BY ${cfg.idField} DESC`);
    if(!rows.length) return res.status(404).send('No entries found for this category');

    res.render('categoryPage', { page: rows, category });
  } catch(err){
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
