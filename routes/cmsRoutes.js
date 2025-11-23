const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isAdminLoggedIn } = require("../middleware/auth"); // ✅ JWT-based admin
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ================= Ensure /public/images Directory Exists =================
const imagesDir = path.join(__dirname, "../public/images");
if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });

// ================= Multer Storage Setup =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, imagesDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// ================= Helper: Fetch Admin Info Using JWT =================
async function getAdmin(req) {
  if (!req.admin) return null; // ✅ use req.admin populated by JWT middleware
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT * FROM admin WHERE admin_id = ?", [req.admin.admin_id]);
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

// ================= Helper: Count Unaccepted Mentor Requests =================
async function getMentorRequestsCount(req) {
  try {
    const pool = await initDatabase();
    const [requests] = await pool.query("SELECT request_id FROM mentorship_requests WHERE accepted = 0");
    if (!req.session.seenRequests || !Array.isArray(req.session.seenRequests)) req.session.seenRequests = [];
    return requests.filter(r => !req.session.seenRequests.includes(r.request_id)).length;
  } catch (err) {
    console.error("❌ Error fetching unaccepted mentor requests count:", err);
    return 0;
  }
}

// ================= Helper: Count Unaccepted Contact Messages =================
async function getContactRequestsCount(req) {
  try {
    const pool = await initDatabase();
    const [messages] = await pool.query("SELECT id FROM contact_messages WHERE accepted = 0");
    if (!req.session.seenContacts || !Array.isArray(req.session.seenContacts)) req.session.seenContacts = [];
    return messages.filter(m => !req.session.seenContacts.includes(m.id)).length;
  } catch (err) {
    console.error("❌ Error fetching contact requests count:", err);
    return 0;
  }
}

// ================= Helper: Count Pending Support Messages =================
async function getSupportCount() {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT COUNT(*) AS count FROM support_messages WHERE status = "Pending"');
    return rows[0].count || 0;
  } catch (err) {
    console.error("❌ Error fetching support count:", err);
    return 0;
  }
}

// ================= CMS Dashboard =================
router.get("/cms", isAdminLoggedIn, async (req, res) => {
  try {
    const admin = await getAdmin(req); // ✅ fetch real admin from JWT
    const pool = await initDatabase();

    // Hero Section
    const [heroResult] = await pool.query("SELECT * FROM cms_hero LIMIT 1");
    const hero = heroResult[0] || {};
    const heroId = hero.hero_id || 1;

    // Fetch only 3 images for the hero section
    const [heroImages] = await pool.query(
      "SELECT * FROM cms_hero_images WHERE hero_id = ? ORDER BY image_id ASC LIMIT 3",
      [heroId]
    );

    
    // Footer Section
    const [footerRows] = await pool.query("SELECT * FROM cms_footer LIMIT 1");
    const cmsFooter = footerRows[0] || { footer_text: '© 2025 Back To India. All rights reserved.' };

    // Footer / CMS Links
    const [socialLinks] = await pool.query("SELECT * FROM social_links ORDER BY id ASC");
    const [supportLinks] = await pool.query("SELECT * FROM support_links ORDER BY id ASC");
    const [visitInfoResult] = await pool.query("SELECT * FROM visit_info ORDER BY id DESC LIMIT 1");
    const visitInfo = visitInfoResult[0] || {};
    // Contact Info ⚡ Fetch from DB
    const [contactRows] = await pool.query("SELECT * FROM contact_details LIMIT 1");
    const contact = contactRows[0] || null;

    // Counts
    const requestsCount = await getMentorRequestsCount(req);
    const contactCount = await getContactRequestsCount(req);
    const supportCount = await getSupportCount();

    res.render("cms", {
      admin,
      hero,
      heroImages,
      requestsCount,
      unacceptedCount: contactCount,
      supportCount,
      contactCount,
      socialLinks,
      supportLinks,
      visitInfo,
      contact,
      cmsFooter
    });
  } catch (err) {
    console.error("❌ CMS Dashboard Error:", err);
    res.status(500).send("Server error");
  }
});

// ================= Update Hero Text =================
router.post("/update-hero", isAdminLoggedIn, async (req, res) => {
  try {
    const { field, value } = req.body;
    if (!["main_heading", "subheading", "typed_words"].includes(field)) return res.json({ success: false });

    const pool = await initDatabase();
    await pool.query(`UPDATE cms_hero SET ${field} = ? WHERE hero_id = 1`, [value]);
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Update Hero Error:", err);
    res.json({ success: false });
  }
});

// ================= Hero Images Routes =================
// Add Hero Image
router.post("/add-hero-image", isAdminLoggedIn, upload.single("heroImage"), async (req, res) => {
  try {
    const pool = await initDatabase();
    const { image_url, caption } = req.body;
    const finalUrl = req.file ? `/images/${req.file.filename}` : image_url;

    if (!finalUrl) return res.json({ success: false });
    await pool.query("INSERT INTO cms_hero_images (hero_id, image_url, caption) VALUES (1, ?, ?)", [finalUrl, caption || ""]);
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Add Hero Image Error:", err);
    res.json({ success: false });
  }
});

// Edit Hero Image
router.post("/edit-hero-image", isAdminLoggedIn, upload.single("heroImage"), async (req, res) => {
  try {
    const { image_id, caption } = req.body;
    if (!image_id) return res.json({ success: false, message: "No image_id provided" });

    const pool = await initDatabase();
    let image_url;

    if (req.file) image_url = `/images/${req.file.filename}`;
    else {
      const [rows] = await pool.query("SELECT image_url FROM cms_hero_images WHERE image_id = ?", [image_id]);
      if (rows.length === 0) return res.json({ success: false, message: "Image not found" });
      image_url = rows[0].image_url;
    }

    await pool.query("UPDATE cms_hero_images SET image_url = ?, caption = ? WHERE image_id = ?", [image_url, caption || "", image_id]);
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Edit Hero Image Error:", err);
    res.json({ success: false });
  }
});

router.post("/delete-hero-image", isAdminLoggedIn, async (req, res) => {
  try {
    const { image_id } = req.body;
    if (!image_id) return res.json({ success: false, msg: "ID missing" });

    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT image_url FROM cms_hero_images WHERE image_id=?", [image_id]);
    if (rows.length > 0) {
      const filePath = path.join(__dirname, '../public', rows[0].image_url);
      if (fs.existsSync(filePath) && !rows[0].image_url.includes("default-hero")) fs.unlinkSync(filePath);
    }

    await pool.query("DELETE FROM cms_hero_images WHERE image_id=?", [image_id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.json({ success: false, msg: "Database error" });
  }
});

// ================= Social Links =================
router.post("/cms/social-links", isAdminLoggedIn, async (req, res) => {
  try {
    const { id, platform, url } = req.body;
    if (!platform || !url) return res.json({ success: false, msg: "All fields are required" });

    const pool = await initDatabase();
    if (id) {
      const [result] = await pool.query("UPDATE social_links SET platform = ?, url = ? WHERE id = ?", [platform, url, id]);
      if (result.affectedRows === 0) return res.json({ success: false, msg: "Update failed" });
    } else {
      const [result] = await pool.query("INSERT INTO social_links (platform, url) VALUES (?, ?)", [platform, url]);
      return res.json({ success: true, insertId: result.insertId });
    }
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Social Links Error:", err);
    res.json({ success: false, msg: "Database error" });
  }
});

router.post("/cms/delete-social-link", isAdminLoggedIn, async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) return res.json({ success: false, msg: "ID missing" });

    const pool = await initDatabase();
    await pool.query("DELETE FROM social_links WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Delete Social Link Error:", err);
    res.json({ success: false, msg: "Database error" });
  }
});

// ================= Support Links =================
router.post("/cms/support-links", isAdminLoggedIn, async (req, res) => {
  try {
    const { id, title, url } = req.body;
    if (!title || !url) return res.json({ success: false, msg: "All fields are required" });

    const pool = await initDatabase();
    if (id) {
      const [result] = await pool.query("UPDATE support_links SET title = ?, url = ? WHERE id = ?", [title, url, id]);
      if (result.affectedRows === 0) return res.json({ success: false, msg: "Update failed" });
    } else {
      const [result] = await pool.query("INSERT INTO support_links (title, url) VALUES (?, ?)", [title, url]);
      return res.json({ success: true, insertId: result.insertId });
    }
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Support Links Error:", err);
    res.json({ success: false, msg: "Database error" });
  }
});

router.post("/cms/delete-support-link", isAdminLoggedIn, async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) return res.json({ success: false, msg: "ID missing" });

    const pool = await initDatabase();
    await pool.query("DELETE FROM support_links WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Delete Support Link Error:", err);
    res.json({ success: false, msg: "Database error" });
  }
});

router.post('/footer/update', async (req, res) => {
  try {
    const { footer_text } = req.body;
    const pool = await initDatabase();

    await pool.query('UPDATE cms_footer SET footer_text = ? WHERE footer_id = 1', [footer_text]);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.json({ success: false, msg: 'Error updating footer' });
  }
});


// Save Visit Info
router.post('/visit-info', async (req, res) => {
  const { info_text } = req.body;
  try {
    const db = await initDatabase();
    const [existing] = await db.query('SELECT * FROM visit_info LIMIT 1');

    if (existing.length > 0) {
      await db.query('UPDATE visit_info SET info_text = ? WHERE id = ?', [info_text, existing[0].id]);
    } else {
      await db.query('INSERT INTO visit_info (info_text) VALUES (?)', [info_text]);
    }

    res.json({ success: true, msg: 'Visit info updated successfully' });
  } catch (err) {
    console.error(err);
    res.json({ success: false, msg: 'Server error while updating visit info' });
  }
});


// ================= Mentor Requests =================
router.get("/adminmentor", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const admin = await getAdmin(req);

    // Fetch all mentorship requests
    const [requests] = await pool.query(`
      SELECT request_id, requester_name, requester_email, city, needs, mobile, created_at, accepted
      FROM mentorship_requests
      ORDER BY accepted ASC, created_at DESC
    `);

    // Count pending requests for the badge
    const requestsCount = requests.filter(r => r.accepted === 0).length;

    // Initialize seenRequests in session if not present
    if (!req.session.seenRequests || !Array.isArray(req.session.seenRequests)) {
      req.session.seenRequests = [];
    }

    // Ensure contactCount is always available
    const contactCount = await getContactRequestsCount(req) || 0;

    // Pass supportCount if your sidebar uses it
    const supportCount = await getSupportRequestsCount(req) || 0;

    // Pass feedbackCount if your sidebar uses it
    const feedbackCount = await getFeedbackCount(req) || 0;

    // Render page with all counts for sidebar badges
    res.render("adminmentor", { 
      admin, 
      requests, 
      requestsCount, 
      seenRequests: req.session.seenRequests, 
      contactCount, 
      supportCount,
      feedbackCount
    });
  } catch (err) {
    console.error("❌ Error fetching mentorship requests:", err);
    res.status(500).send("Server error");
  }
});

router.post("/adminmentor/accept/:id", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const { id } = req.params;
    const [result] = await pool.query(
      "UPDATE mentorship_requests SET accepted = 1 WHERE request_id = ?", 
      [id]
    );
    res.json({ success: result.affectedRows > 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

router.delete("/adminmentor/delete/:id", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const { id } = req.params;
    const [result] = await pool.query(
      "DELETE FROM mentorship_requests WHERE request_id = ?", 
      [id]
    );
    res.json({ success: result.affectedRows > 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

router.post("/adminmentor/seen", isAdminLoggedIn, async (req, res) => {
  try {
    const { currentRequestIds } = req.body;
    if (!req.session.seenRequests || !Array.isArray(req.session.seenRequests)) {
      req.session.seenRequests = [];
    }

    if (Array.isArray(currentRequestIds)) {
      req.session.seenRequests = Array.from(
        new Set([...req.session.seenRequests, ...currentRequestIds.map(id => parseInt(id))])
      );
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

// Endpoint for badge count (AJAX)
router.get("/adminmentor/requests/count", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [requests] = await pool.query(
      "SELECT accepted FROM mentorship_requests"
    );
    const count = requests.filter(r => r.accepted === 0).length;
    res.json({ count });
  } catch (err) {
    console.error(err);
    res.json({ count: 0 });
  }
});


// ================= Contact Info CMS =================

// GET Contact Info for CMS Page
router.get("/cms/contact-info", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT * FROM contact_details LIMIT 1");
    const contact = rows[0] || null;
    res.render("cmsContactInfo", { contact });
  } catch (err) {
    console.error("❌ Error fetching contact info:", err);
    res.status(500).send("Server error");
  }
});

// POST Update a single contact field
router.post("/cms/contact-info/update-field", isAdminLoggedIn, async (req, res) => {
  try {
    const { field, value } = req.body;
    const allowedFields = ["email", "phone", "mobile", "address"];

    if (!allowedFields.includes(field)) {
      return res.status(400).json({ success: false, message: "Invalid field" });
    }

    const pool = await initDatabase();

    // Check if contact info exists
    const [rows] = await pool.query("SELECT * FROM contact_details LIMIT 1");
    if (rows.length) {
      // Update existing
      await pool.query(`UPDATE contact_details SET ${field} = ? WHERE id = ?`, [value, rows[0].id]);
    } else {
      // Insert new record if none exists
      const insertData = { email: "", phone: "", mobile: "", address: "" };
      insertData[field] = value;
      await pool.query("INSERT INTO contact_details SET ?", [insertData]);
    }

    res.json({ success: true, message: "Field updated successfully" });
  } catch (err) {
    console.error("❌ Error updating contact field:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ================= Contact Requests =================
router.get("/admincontact", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const admin = await getAdmin(req);

    const [messages] = await pool.query(`
      SELECT id, name, email, subject, message, created_at, accepted
      FROM contact_messages
      ORDER BY accepted ASC, created_at DESC
    `);

    const contactCount = messages.filter(m => m.accepted === 0).length;
    if (!req.session.seenContacts || !Array.isArray(req.session.seenContacts)) req.session.seenContacts = [];

    const requestsCount = await getMentorRequestsCount(req);

    res.render("admincontact", { admin, messages, contactCount, seenContacts: req.session.seenContacts, requestsCount });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

router.post("/admincontact/seen", isAdminLoggedIn, async (req, res) => {
  try {
    const { currentContactIds } = req.body;
    if (!req.session.seenContacts || !Array.isArray(req.session.seenContacts)) req.session.seenContacts = [];

    if (Array.isArray(currentContactIds)) {
      req.session.seenContacts = Array.from(new Set([...req.session.seenContacts, ...currentContactIds.map(id => parseInt(id))]));
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

router.get("/admincontact/requests/count", isAdminLoggedIn, async (req, res) => {
  try {
    const count = await getContactRequestsCount(req);
    res.json({ count });
  } catch (err) {
    console.error(err);
    res.json({ count: 0 });
  }
});

module.exports = router;
