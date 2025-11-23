const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { initDatabase } = require("../db");
const { isAdminLoggedIn, isAdminLoggedOut } = require("../middleware/auth");

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";

// ------------------------------
// Helper: Fetch admin object (session + JWT aware)
// ------------------------------
async function getAdmin(session, req) {
  try {
    console.log("Session in getAdmin:", session);

    let adminId = session?.adminId;

    // ✅ Fetch adminId from JWT if session missing
    if (!adminId && req?.cookies?.adminToken) {
      try {
        const decoded = jwt.verify(req.cookies.adminToken, JWT_SECRET);
        adminId = decoded.adminId;
        console.log("✅ Admin ID fetched from JWT:", adminId);
      } catch (err) {
        console.warn("⚠️ Invalid or expired JWT token:", err.message);
      }
    }

    if (!adminId) {
      console.warn("❌ session.adminId missing, returning default admin object");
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
    console.error("❌ Error fetching admin:", err);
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

// ------------------------------
// Helper: Fetch pending mentor requests count
// ------------------------------
async function getMentorRequestsCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS count FROM mentorship_requests WHERE accepted = 0"
    );
    return rows[0].count || 0;
  } catch (err) {
    console.error("❌ Error fetching mentor requests count:", err);
    return 0;
  }
}

// ------------------------------
// Helper: Fetch unaccepted contact messages count
// ------------------------------
async function getUnacceptedContactCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS count FROM contact_messages WHERE accepted = 0"
    );
    return rows[0].count || 0;
  } catch (err) {
    console.error("❌ Error fetching contact requests count:", err);
    return 0;
  }
}

// ------------------------------
// Helper: Fetch pending support messages count
// ------------------------------
async function getSupportCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS count FROM support_messages WHERE status = "Pending"'
    );
    return rows[0].count || 0;
  } catch (err) {
    console.error("❌ Error fetching support count:", err);
    return 0;
  }
}

// ------------------------------
// Get pending unaccepted mentor requests count (API)
// ------------------------------
router.get("/adminmentor/requests/count", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS count FROM mentorship_requests WHERE accepted = 0"
    );
    res.json({ count: rows[0].count || 0 });
  } catch (err) {
    console.error("❌ Error fetching mentor requests count:", err);
    res.json({ count: 0 });
  }
});

router.get("/adminmentor/requests/unseen", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [requests] = await pool.query(
      "SELECT request_id FROM mentorship_requests WHERE accepted = 0"
    );
    if (!req.session.seenRequests) req.session.seenRequests = [];
    const unseenIds = requests
      .filter(r => !req.session.seenRequests.includes(r.request_id))
      .map(r => r.request_id);
    res.json({ ids: unseenIds });
  } catch (err) {
    console.error("❌ Error fetching unseen mentor requests:", err);
    res.json({ ids: [] });
  }
});

router.post("/adminmentor/seen", isAdminLoggedIn, async (req, res) => {
  try {
    const { currentRequestIds } = req.body;
    if (!req.session.seenRequests) req.session.seenRequests = [];

    if (Array.isArray(currentRequestIds)) {
      req.session.seenRequests = Array.from(new Set([
        ...req.session.seenRequests,
        ...currentRequestIds.map(id => parseInt(id))
      ]));
    } else {
      req.session.seenRequests = 'all_seen';
    }

    res.json({ success: true });
  } catch (err) {
    console.error("❌ Error marking requests as seen:", err);
    res.status(500).json({ success: false });
  }
});

// ------------------------------
// Dashboard counts (API)
// ------------------------------
router.get("/adminmanage/count", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT COUNT(*) AS total FROM users");
    const [weeklyRows] = await pool.query("SELECT COUNT(*) AS weekly FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)");
    res.json({ total: rows[0].total || 0, weekly: weeklyRows[0].weekly || 0 });
  } catch (err) {
    console.error(err);
    res.json({ total: 0, weekly: 0 });
  }
});

router.get("/admincategories/count", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT COUNT(*) AS total FROM categories");
    const [weeklyRows] = await pool.query("SELECT COUNT(*) AS weekly FROM categories WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)");
    res.json({ total: rows[0].total || 0, weekly: weeklyRows[0].weekly || 0 });
  } catch (err) {
    console.error(err);
    res.json({ total: 0, weekly: 0 });
  }
});

router.get("/adminquestions/count", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT COUNT(*) AS total FROM questions");
    const [todayRows] = await pool.query("SELECT COUNT(*) AS today FROM questions WHERE DATE(created_at) = CURDATE()");
    res.json({ total: rows[0].total || 0, today: todayRows[0].today || 0 });
  } catch (err) {
    console.error(err);
    res.json({ total: 0, today: 0 });
  }
});

router.get("/adminfeedback/count", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT COUNT(*) AS total FROM feedback");
    const [newRows] = await pool.query("SELECT COUNT(*) AS new FROM feedback WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)");
    res.json({ total: rows[0].total || 0, new: newRows[0].new || 0 });
  } catch (err) {
    console.error(err);
    res.json({ total: 0, new: 0 });
  }
});

// ------------------------------
// Page rendering
// ------------------------------
router.get("/adminlogin", isAdminLoggedOut, (req, res) => {
  const signupMessage = req.session.signupMessage;
  delete req.session.signupMessage;
  const loginMessage = req.session.loginMessage;
  delete req.session.loginMessage;
  res.render("adminlogin", { signupMessage, loginMessage });
});

router.get("/adminsignup", isAdminLoggedOut, (req, res) => {
  const signupMessage = req.session.signupMessage;
  delete req.session.signupMessage;
  res.render("adminsignup", { signupMessage });
});

router.get("/adminforgetpassword", isAdminLoggedOut, (req, res) => {
  res.render("adminforgetpassword");
});

// ------------------------------
// Admin dashboard and pages
// ------------------------------
router.get("/admin", isAdminLoggedIn, async (req, res) => {
  const admin = await getAdmin(req.session, req);
  const requestsCount = await getMentorRequestsCount(req.session);
  const unacceptedCount = await getUnacceptedContactCount(req.session);
  const supportCount = await getSupportCount();
  res.render("admin", { admin, requestsCount, unacceptedCount, supportCount });
});

router.get("/adminprofile", isAdminLoggedIn, async (req, res) => {
  try {
    const admin = await getAdmin(req.session, req);
    const requestsCount = await getMentorRequestsCount();
    const unacceptedCount = await getUnacceptedContactCount();
    const supportCount = await getSupportCount();

    res.render("adminprofile", {
      admin,
      requestsCount,
      unacceptedCount,
      supportCount,
    });
  } catch (err) {
    console.error("❌ Admin authentication failed in /adminprofile:", err.message);
    res.clearCookie("adminToken"); // clear expired token
    return res.redirect("/adminlogin");
  }
});


router.get("/admincategories", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(`
      SELECT c.id, c.title, c.link_url, i.filename AS img_filename
      FROM categories c
      LEFT JOIN images i ON c.img_id = i.id
    `);
    const categories = rows.map(cat => ({
      ...cat,
      img_url: cat.img_filename ? `/images/${cat.img_filename}` : "/images/default.png"
    }));
    const admin = await getAdmin(req.session, req);
    const requestsCount = await getMentorRequestsCount(req.session);
    const unacceptedCount = await getUnacceptedContactCount(req.session);
    const supportCount = await getSupportCount();
    res.render("admincategories", { categories, admin, requestsCount, unacceptedCount, supportCount });
  } catch (err) {
    console.error(err);
    const admin = await getAdmin(req.session, req);
    const requestsCount = await getMentorRequestsCount(req.session);
    const supportCount = await getSupportCount();
    res.render("admincategories", { categories: [], admin, requestsCount, unacceptedCount: 0, supportCount });
  }
});

router.get("/adminmanage", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT * FROM users");
    const admin = await getAdmin(req.session, req);
    const requestsCount = await getMentorRequestsCount();
    const unacceptedCount = await getUnacceptedContactCount();
    const supportCount = await getSupportCount();
    res.render("adminmanage", { users: rows, admin, requestsCount, unacceptedCount, supportCount });
  } catch (err) {
    console.error(err);
    const admin = await getAdmin(req.session, req);
    const requestsCount = await getMentorRequestsCount();
    const unacceptedCount = await getUnacceptedContactCount();
    const supportCount = await getSupportCount();
    res.render("adminmanage", { users: [], admin, requestsCount, unacceptedCount, supportCount });
  }
});


router.get("/adminquestions", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [questions] = await pool.query(`
      SELECT q.*, c.title AS category_title
      FROM questions q
      LEFT JOIN categories c ON q.category = c.id
      ORDER BY q.id DESC
    `);
    const [categories] = await pool.query("SELECT * FROM categories ORDER BY id DESC");
    const admin = await getAdmin(req.session, req);
    const requestsCount = await getMentorRequestsCount(req.session);
    const unacceptedCount = await getUnacceptedContactCount(req.session);
    const supportCount = await getSupportCount();
    res.render("adminquestions", { questions, categories, admin, requestsCount, unacceptedCount, supportCount });
  } catch (err) {
    console.error("❌ Error loading admin questions:", err);
    const admin = await getAdmin(req.session, req);
    const requestsCount = await getMentorRequestsCount(req.session);
    const supportCount = await getSupportCount();
    res.status(500).render("adminquestions", { questions: [], categories: [], admin, requestsCount, supportCount });
  }
});

router.get("/adminfeedback", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT * FROM feedback");

    const admin = await getAdmin(req.session, req);
    const requestsCount = await getMentorRequestsCount(req.session);
    const unacceptedCount = await getUnacceptedContactCount(req.session);

    const [[{ supportCount }]] = await pool.query(
      'SELECT COUNT(*) AS supportCount FROM support_messages WHERE status = "Pending"'
    );

    res.render("adminfeedback", {
      feedbacks: rows,
      admin,
      requestsCount,
      unacceptedCount,
      supportCount
    });
  } catch (err) {
    console.error("❌ Error loading adminfeedback:", err);
    const admin = await getAdmin(req.session, req);
    const requestsCount = await getMentorRequestsCount(req.session);
    res.render("adminfeedback", {
      feedbacks: [],
      admin,
      requestsCount,
      unacceptedCount: 0,
      supportCount: 0
    });
  }
});

router.get("/blockedusers", isAdminLoggedIn, async (req, res) => {
  const admin = await getAdmin(req.session, req);
  const requestsCount = await getMentorRequestsCount(req.session);
  const unacceptedCount = await getUnacceptedContactCount(req.session);
  const supportCount = await getSupportCount();
  res.render("blockedusers", { admin, requestsCount, unacceptedCount, supportCount });
});

// ------------------------------
// Contact messages count API
// ------------------------------
router.get("/admincontact/count", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS count FROM contact_messages WHERE accepted = 0"
    );
    res.json({ count: rows[0].count || 0 });
  } catch (err) {
    console.error("❌ Error fetching contact count:", err);
    res.json({ count: 0 });
  }
});
// ------------------------------
// Logout route
// ------------------------------
router.get("/adminlogout", (req, res) => {
  // Clear JWT cookie with proper options
  res.clearCookie("adminToken", { path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production" });

  // Destroy session if it exists
  if (req.session) {
    req.session.destroy(err => {
      if (err) console.error("❌ Session destroy error:", err);
      // Redirect after session destruction
      return res.redirect("/adminlogin");
    });
  } else {
    // No session → just redirect
    return res.redirect("/adminlogin");
  }
});


module.exports = router;
