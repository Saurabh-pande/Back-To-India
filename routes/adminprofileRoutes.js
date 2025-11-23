const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

// ------------------- Multer setup for profile photo -------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../public/uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, 'admin_' + Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });
const uploadNone = multer().none();

// ------------------- Notification Helper -------------------
function pushNotification(req, message, type = 'info') {
  if (!req.session.notifications) req.session.notifications = [];
  req.session.notifications.push({
    message,
    type,
    time: new Date().toISOString()
  });
}

// ------------------- Middleware -------------------
async function isAdminLoggedIn(req, res, next) {
  if (!req.session?.adminId && !req.cookies?.adminToken) return res.redirect('/adminlogin');

  // If session missing but JWT exists, decode it
  if (!req.session?.adminId && req.cookies?.adminToken) {
    try {
      const decoded = jwt.verify(req.cookies.adminToken, JWT_SECRET);
      req.session.adminId = decoded.adminId;
    } catch (err) {
      console.warn('⚠️ Invalid JWT:', err.message);
      return res.redirect('/adminlogin');
    }
  }
  next();
}

function isAdminLoggedOut(req, res, next) {
  if (req.session?.adminId) return res.redirect('/adminprofile');
  next();
}

// ------------------- Helper: Fetch admin -------------------
async function getAdmin(req) {
  try {
    let adminId = req.session?.adminId;

    if (!adminId && req.cookies?.adminToken) {
      const decoded = jwt.verify(req.cookies.adminToken, JWT_SECRET);
      adminId = decoded.adminId;
      req.session.adminId = adminId;
    }

    if (!adminId) {
      return {
        username: 'Admin',
        profile_photo: '/images/admin-avatar.png',
        full_name: 'Admin',
        email: '',
        phone: '',
        role: 'Administrator'
      };
    }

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
    console.error('❌ Error fetching admin:', err);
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

// ------------------- Helper: Support Count -------------------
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

// ------------------- Admin Login -------------------
router.get('/adminlogin', isAdminLoggedOut, (req, res) => {
  res.render('adminlogin', { error: null });
});

router.post('/adminlogin', isAdminLoggedOut, async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.render('adminlogin', { error: 'All fields are required' });

    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT * FROM admin WHERE username = ? OR email = ?', [username, username]);

    if (!rows.length) return res.render('adminlogin', { error: 'Invalid username or password' });

    const admin = rows[0];
    const match = await bcrypt.compare(password, admin.password);
    if (!match) return res.render('adminlogin', { error: 'Invalid username or password' });

    // Save session
    req.session.adminId = admin.admin_id;
    req.session.adminUsername = admin.username;
    req.session.profile_photo = admin.profile_photo;

    // Save JWT for future
    const token = jwt.sign({ adminId: admin.admin_id }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('adminToken', token, { httpOnly: true });

    await pool.query('UPDATE admin SET last_login = NOW() WHERE admin_id = ?', [admin.admin_id]);

    pushNotification(req, 'Welcome back, ' + admin.username + '!', 'success');
    res.redirect('/adminprofile');
  } catch (err) {
    console.error('❌ Error during admin login:', err);
    res.status(500).send('Server Error');
  }
});

// ------------------- Admin Logout -------------------
router.get('/adminlogout', isAdminLoggedIn, (req, res) => {
  pushNotification(req, 'You have been logged out successfully.', 'info');
  res.clearCookie('adminToken');
  req.session.destroy(err => {
    if (err) console.error(err);
    res.redirect('/adminlogin');
  });
});

// ------------------- Admin Profile -------------------
router.get('/adminprofile', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const admin = await getAdmin(req);

    const [mentorCountRows] = await pool.query(
      'SELECT COUNT(*) AS requestsCount FROM mentorship_requests WHERE accepted = 0'
    );
    const requestsCount = mentorCountRows[0].requestsCount || 0;

    const [contactCountRows] = await pool.query(
      'SELECT COUNT(*) AS msgCount FROM contact_messages WHERE accepted = 0'
    );
    const contactCount = contactCountRows[0].msgCount || 0;

    const supportCount = await getSupportCount();

    res.render('adminprofile', { admin, requestsCount, contactCount, supportCount });
  } catch (err) {
    console.error('❌ Error fetching admin profile:', err);
    res.status(500).send('Server Error');
  }
});

// ------------------- Update Profile Info -------------------
router.post('/adminprofile/update-info', isAdminLoggedIn, uploadNone, async (req, res) => {
  try {
    const { full_name, email, phone } = req.body;
    if (!full_name || !email) return res.status(400).json({ success: false, message: 'Full name and email are required' });

    const pool = await initDatabase();
    await pool.query(
      'UPDATE admin SET full_name = ?, email = ?, phone = ? WHERE admin_id = ?',
      [full_name, email, phone || null, req.session.adminId]
    );

    pushNotification(req, 'Profile updated successfully!', 'success');
    res.json({ success: true, message: 'Profile updated successfully!' });
  } catch (err) {
    console.error('❌ Error updating profile info:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// ------------------- Update Profile Photo -------------------
router.post('/adminprofile/update-photo', isAdminLoggedIn, upload.single('profile_pic'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).send('No file uploaded');

    const profile_photo = '/uploads/' + req.file.filename;
    const pool = await initDatabase();
    await pool.query('UPDATE admin SET profile_photo = ? WHERE admin_id = ?', [profile_photo, req.session.adminId]);

    req.session.profile_photo = profile_photo;
    pushNotification(req, 'Profile photo updated!', 'success');
    res.send(profile_photo);
  } catch (err) {
    console.error('❌ Error updating profile photo:', err);
    res.status(500).send('Server Error');
  }
});

// ------------------- Change Password -------------------
router.post('/adminprofile/change-password', isAdminLoggedIn, uploadNone, async (req, res) => {
  try {
    const { current_password, new_password, confirm_password } = req.body;
    if (!current_password || !new_password || !confirm_password)
      return res.status(400).json({ success: false, message: 'All password fields are required' });
    if (new_password !== confirm_password)
      return res.status(400).json({ success: false, message: 'Passwords do not match' });

    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT password FROM admin WHERE admin_id = ?', [req.session.adminId]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Admin not found' });

    const match = await bcrypt.compare(current_password, rows[0].password);
    if (!match) return res.status(400).json({ success: false, message: 'Current password is incorrect' });

    const hashed = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE admin SET password = ? WHERE admin_id = ?', [hashed, req.session.adminId]);

    pushNotification(req, 'Password changed successfully!', 'success');
    res.json({ success: true, message: 'Password updated successfully!' });
  } catch (err) {
    console.error('❌ Error changing password:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// ------------------- GET: Contact Requests -------------------
router.get('/admincontact', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    const [messages] = await pool.query(`
      SELECT id, name, email, subject, message, created_at, accepted
      FROM contact_messages
      ORDER BY accepted ASC, created_at DESC
    `);

    if (!req.session.seenContacts) req.session.seenContacts = [];
    const seenContacts = req.session.seenContacts;

    const [mentorCountRows] = await pool.query(
      'SELECT COUNT(*) AS requestsCount FROM mentorship_requests WHERE accepted = 0'
    );
    const requestsCount = mentorCountRows[0].requestsCount || 0;

    res.render('admincontact', { messages, seenContacts, requestsCount });
  } catch (err) {
    console.error('❌ Error fetching contact messages:', err);
    res.status(500).send('Server Error');
  }
});

// ------------------- POST: Mark Contact Messages as Seen -------------------
router.post('/admincontact/seen', isAdminLoggedIn, async (req, res) => {
  try {
    const { currentContactIds } = req.body;
    if (!req.session.seenContacts) req.session.seenContacts = [];

    if (Array.isArray(currentContactIds)) {
      req.session.seenContacts = Array.from(new Set([
        ...req.session.seenContacts,
        ...currentContactIds.map(id => parseInt(id))
      ]));
    }

    res.json({ success: true });
  } catch (err) {
    console.error('❌ Error marking contact messages as seen:', err);
    res.status(500).json({ success: false });
  }
});

module.exports = router;
