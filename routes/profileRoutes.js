// routes/profileRoutes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ==========================
// 📁 Ensure Upload Directory
// ==========================
const uploadDir = path.join(__dirname, "../public/uploads/");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// ==========================
// 🎞 Multer Setup
// ==========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safeUserId = req.user ? req.user.id : "guest";
    cb(null, `user_${safeUserId}_${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".gif"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) return cb(new Error("Only image files are allowed"));
    cb(null, true);
  },
});

// ==========================
// 🧠 Helper: Fetch User Data
// ==========================
async function getUserData(pool, user) {
  const result = { questions: [], activity: {}, feedback: [] };
  if (!user || !user.email) return result;

  try {
    const { email, id } = user;

    // 📝 Fetch user's questions
    const [questions] = await pool.query(
      `SELECT id, title AS question, description, view_count, answer_count, created_at
       FROM questions
       WHERE user_email = ?
       ORDER BY created_at DESC
       LIMIT 10`,
      [email]
    );
    result.questions = questions;

    // 📊 Fetch activity stats
    const [[qStats]] = await pool.query(
      `SELECT COUNT(*) AS questionsPosted, COALESCE(SUM(view_count), 0) AS totalViews
       FROM questions WHERE user_email = ?`,
      [email]
    );

    const [[aStats]] = await pool.query(
      `SELECT COUNT(*) AS answersGiven FROM answers WHERE user_id = ?`,
      [id]
    );

    result.activity = {
      questionsPosted: qStats.questionsPosted || 0,
      answersGiven: aStats.answersGiven || 0,
      totalViews: qStats.totalViews || 0,
    };

    // 💬 Fetch feedback
    const [feedback] = await pool.query(
      `SELECT feedback_text, rating, created_at
       FROM feedback
       WHERE user_email = ?
       ORDER BY created_at DESC`,
      [email]
    );

    result.feedback = feedback;
  } catch (err) {
    console.error("❌ Error fetching user data:", err);
  }

  return result;
}

// ==========================
// 👤 GET: Profile Page (Updated)
// ==========================
router.get("/profile", async (req, res) => {
  try {
    const pool = await initDatabase();

    // ✅ Case 1: Logged-in user
    if (req.user && req.user.id) {
      const [rows] = await pool.query(
        `SELECT id, username, fullName, email, phone,
                DATE_FORMAT(dob, '%Y-%m-%d') AS dob,
                gender, location, bio, profile_pic, created_at
         FROM users WHERE id = ? LIMIT 1`,
        [req.user.id]
      );

      const dbUser = rows[0] || req.user;

      const profilePic =
        dbUser.profile_pic && dbUser.profile_pic.startsWith("/uploads")
          ? dbUser.profile_pic
          : dbUser.profile_pic
          ? "/uploads/" + path.basename(dbUser.profile_pic)
          : "/images/default-avatar.png";

      const userData = await getUserData(pool, dbUser);

      return res.render("profile", {
        user: { ...dbUser, profile_pic: profilePic },
        myQuestions: userData.questions,
        activity: userData.activity,
        feedback: userData.feedback,
        message: null,
        isGuest: false,
      });
    }

    // ✅ Case 2: Guest (Not logged in)
    return res.render("profile", {
      user: {
        fullName: "Guest User",
        email: "Not logged in",
        profile_pic: "/images/default-avatar.png",
      },
      myQuestions: [],
      activity: { questionsPosted: 0, answersGiven: 0, totalViews: 0 },
      feedback: [],
      message: "Please login first to view your profile.",
      isGuest: true,
    });
  } catch (err) {
    console.error("❌ Error loading profile:", err);
    res.status(500).render("profile", {
      user: { fullName: "Error", email: "Server Error", profile_pic: "/images/default-avatar.png" },
      myQuestions: [],
      activity: {},
      feedback: [],
      message: "Server error while loading profile.",
      isGuest: true,
    });
  }
});

// ==========================
// ✏️ POST: Edit Profile Info
// ==========================
router.post("/profile/edit-profile", isLoggedIn, upload.single("profile_pic"), async (req, res) => {
  try {
    const pool = await initDatabase();
    const { username, email, bio } = req.body;
    let profilePic = req.file ? "/uploads/" + req.file.filename : null;

    let sql = "UPDATE users SET username=?, email=?, bio=?";
    const params = [username, email, bio];

    if (profilePic) {
      sql += ", profile_pic=?";
      params.push(profilePic);
    }

    sql += " WHERE id=?";
    params.push(req.user.id);

    await pool.query(sql, params);

    const [rows] = await pool.query(
      "SELECT id, username, email, bio, profile_pic FROM users WHERE id=?",
      [req.user.id]
    );

    const updatedUser = rows[0];
    if (updatedUser.profile_pic && !updatedUser.profile_pic.startsWith("/uploads")) {
      updatedUser.profile_pic = "/uploads/" + path.basename(updatedUser.profile_pic);
    }

    res.json({ success: true, user: updatedUser });
  } catch (err) {
    console.error("❌ Error updating profile:", err);
    res.json({ success: false, error: "Profile update failed." });
  }
});

// ==========================
// 🧩 POST: Edit Personal Info
// ==========================
router.post("/profile/edit-personal", isLoggedIn, express.json(), async (req, res) => {
  try {
    const pool = await initDatabase();
    const { fullName, phone, dob, location, gender } = req.body;

    const fields = [];
    const params = [];

    if (fullName) {
      fields.push("fullName=?");
      params.push(fullName.trim());
    }
    if (phone) {
      fields.push("phone=?");
      params.push(phone.trim());
    }
    if (dob) {
      const formattedDob = dob.includes("T") ? dob.split("T")[0] : dob;
      fields.push("dob=?");
      params.push(formattedDob);
    }
    if (location) {
      fields.push("location=?");
      params.push(location.trim());
    }
    if (gender) {
      fields.push("gender=?");
      params.push(gender.trim());
    }

    if (fields.length === 0) {
      return res.json({ success: false, error: "No data to update." });
    }

    const sql = `UPDATE users SET ${fields.join(", ")} WHERE id=?`;
    params.push(req.user.id);

    await pool.query(sql, params);

    const [rows] = await pool.query(
      `SELECT id, fullName, phone, DATE_FORMAT(dob, '%Y-%m-%d') AS dob, location, gender
       FROM users WHERE id=?`,
      [req.user.id]
    );

    res.json({ success: true, user: rows[0] });
  } catch (err) {
    console.error("❌ Error updating personal info:", err);
    res.json({ success: false, error: "Personal info update failed." });
  }
});

module.exports = router;
