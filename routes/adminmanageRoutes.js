const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const methodOverride = require('method-override');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

// ---------------- Middleware ----------------
router.use(methodOverride('_method'));
router.use(express.json());
router.use(express.urlencoded({ extended: true }));

// ---------------- Multer Setup ----------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../public/uploads/')),
  filename: (req, file, cb) => cb(null, 'user_' + Date.now() + path.extname(file.originalname))
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.test(ext)) cb(null, true);
    else cb(new Error('Only images are allowed'));
  }
});

// ---------------- Admin Auth Middleware ----------------
async function isAdminLoggedIn(req, res, next) {
  try {
    const token = req.cookies?.adminToken || req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized: Please log in as admin' });

    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded.adminId) return res.status(401).json({ success: false, error: 'Invalid token' });

    const pool = await initDatabase();
    const [admin] = await pool.query(
      'SELECT admin_id, username, profile_photo FROM admin WHERE admin_id=?',
      [decoded.adminId]
    );
    if (!admin || admin.length === 0) return res.status(401).json({ success: false, error: 'Admin not found' });

    req.admin = admin[0];
    next();
  } catch (err) {
    console.error('❌ Admin auth error:', err.message);
    res.status(401).json({ success: false, error: 'Unauthorized' });
  }
}

// ---------------- Helper: Get Admin Info ----------------
async function getAdminInfo(adminId) {
  if (!adminId) return null;
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT * FROM admin WHERE admin_id = ?', [adminId]);
    return rows[0] || {
      username: 'Admin',
      profile_photo: '/images/admin-avatar.png',
      full_name: 'Admin',
      email: '',
      phone: '',
      role: 'Administrator'
    };
  } catch (err) {
    console.error("❌ Error fetching admin info:", err);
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

// ---------------- Routes ----------------

// GET: Fetch all users
router.get('/', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [users] = await pool.query(
      'SELECT id, username, email, status, profile_pic, created_at, updated_at FROM users ORDER BY id DESC'
    );

    const admin = await getAdminInfo(req.admin.admin_id);
    res.render('adminmanage', { users, admin });
  } catch (err) {
    console.error('Error fetching users:', err);
    const admin = await getAdminInfo(req.admin.admin_id);
    res.render('adminmanage', { users: [], admin });
  }
});

// POST: Add user
router.post('/add', isAdminLoggedIn, upload.single('profile_pic'), async (req, res) => {
  try {
    const pool = await initDatabase();
    const { username, email, status } = req.body;

    if (!username || !email || !status)
      return res.status(400).json({ success: false, error: 'All fields required' });

    const profilePic = req.file ? '/uploads/' + req.file.filename : '/images/default-avatar.png';
    const [result] = await pool.query(
      'INSERT INTO users (username, email, status, profile_pic) VALUES (?, ?, ?, ?)',
      [username, email, status, profilePic]
    );

    res.json({ success: true, id: result.insertId, profile_pic: profilePic });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// PUT: Update user
router.put('/update/:id', isAdminLoggedIn, upload.single('profile_pic'), async (req, res) => {
  try {
    const pool = await initDatabase();
    const userId = req.params.id;
    const { username, email, status } = req.body;

    if (!username || !email || !status)
      return res.status(400).json({ success: false, error: 'All fields required' });

    let query = 'UPDATE users SET username=?, email=?, status=?';
    const params = [username, email, status];

    if (req.file) {
      query += ', profile_pic=?';
      params.push('/uploads/' + req.file.filename);
    }

    query += ' WHERE id=?';
    params.push(userId);

    const [result] = await pool.query(query, params);
    if (!result.affectedRows)
      return res.status(404).json({ success: false, error: 'User not found' });

    res.json({ success: true, profile_pic: req.file ? '/uploads/' + req.file.filename : null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// DELETE: Delete user
router.delete('/delete/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const userId = req.params.id;

    const [result] = await pool.query('DELETE FROM users WHERE id=?', [userId]);
    if (!result.affectedRows)
      return res.status(404).json({ success: false, error: 'User not found' });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// PUT: Update user status
router.put('/update-status/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const userId = req.params.id;
    const { status } = req.body;

    if (!status) return res.status(400).json({ success: false, error: 'Status required' });

    const [result] = await pool.query('UPDATE users SET status=? WHERE id=?', [status, userId]);

    if (result.affectedRows === 0) {
      return res.json({ success: true, message: 'No change needed (status unchanged or user not found)' });
    }

    res.json({ success: true, message: 'Status updated successfully' });
  } catch (err) {
    console.error('Error updating status:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
