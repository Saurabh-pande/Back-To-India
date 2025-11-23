const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ===============================
// GET all questions + categories
// ===============================
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // Fetch all categories
    const [categories] = await pool.query(
      "SELECT id, title, link_url FROM categories ORDER BY id ASC"
    );

    // Fetch questions with user info and category
    const [questionsRows] = await pool.query(
      `SELECT q.id, q.title, q.description, q.view_count, q.answer_count, q.user_email, q.created_at,
              c.id AS category_id, c.title AS category_name, c.link_url AS category_link,
              u.username, u.profile_pic
       FROM questions q
       LEFT JOIN categories c ON q.category = c.id
       LEFT JOIN users u ON q.user_email = u.email
       ORDER BY q.created_at DESC`
    );

    const questions = questionsRows.map(q => ({
      id: q.id,
      title: q.title,
      description: q.description,
      view_count: q.view_count,
      answer_count: q.answer_count,
      user: {
        username: q.username || "Anonymous",
        profile_pic: q.profile_pic || "/images/default-avatar.png",
      },
      categories: q.category_name ? [{ title: q.category_name, link: q.category_link }] : [],
    }));

    res.render("questions", { questions, categories, user: req.user });
  } catch (err) {
    console.error("❌ Error fetching questions:", err);
    res.status(500).send("Server error");
  }
});

// ===============================
// View a single question + answers
// ===============================
router.get("/:id", async (req, res) => {
  const questionId = req.params.id;

  try {
    const pool = await initDatabase();

    // Fetch categories
    const [categories] = await pool.query(
      "SELECT id, title, link_url FROM categories ORDER BY id ASC"
    );

    // Fetch question with user info
    const [questionRows] = await pool.query(
      `SELECT q.id, q.title, q.description, q.view_count, q.answer_count, q.user_email, q.created_at,
              c.id AS category_id, c.title AS category_name, c.link_url AS category_link,
              u.id AS user_id, u.username, u.profile_pic
       FROM questions q
       LEFT JOIN categories c ON q.category = c.id
       LEFT JOIN users u ON q.user_email = u.email
       WHERE q.id = ?`,
      [questionId]
    );

    if (!questionRows.length) return res.status(404).send("Question not found");

    const q = questionRows[0];

    // Increment view count
    await pool.query("UPDATE questions SET view_count = view_count + 1 WHERE id = ?", [questionId]);

    const question = {
      id: q.id,
      title: q.title,
      description: q.description,
      view_count: q.view_count + 1, // incremented for display
      answer_count: q.answer_count,
      user: {
        username: q.username || "Anonymous",
        profile_pic: q.profile_pic || "/images/default-avatar.png",
      },
      categories: q.category_name ? [{ title: q.category_name, link: q.category_link }] : [],
    };

    // Fetch answers
    const [answersRows] = await pool.query(
      `SELECT a.id, a.answer_text, a.created_at, u.username, u.profile_pic
       FROM answers a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.question_id = ?
       ORDER BY a.created_at ASC`,
      [questionId]
    );

    const answers = answersRows.map(a => ({
      ...a,
      user: {
        username: a.username || "Anonymous",
        profile_pic: a.profile_pic || "/images/default-avatar.png",
      },
    }));

    res.render("question-details", { question, answers, categories });
  } catch (err) {
    console.error("❌ Error fetching question details:", err);
    res.status(500).send("Server error");
  }
});

// ===============================
// POST: Submit a new question (category-specific)
// ===============================
router.post("/submit-question", isLoggedIn, express.json(), async (req, res) => {
  const { title, description, category } = req.body;
  const email = req.user?.email;

  if (!title || !description || !category)
    return res.status(400).json({ success: false, message: "All fields are required" });

  try {
    const pool = await initDatabase();
    const categoryId = parseInt(category, 10);

    // 1️⃣ Insert the question
    const [result] = await pool.query(
      `INSERT INTO questions (title, description, category, status, view_count, answer_count, user_email, created_at)
       VALUES (?, ?, ?, 'Published', 0, 0, ?, NOW())`,
      [title, description, categoryId, email]
    );

    // 2️⃣ Fetch the newly inserted question with user info
    const [newQuestionRows] = await pool.query(
      `SELECT q.id, q.title, q.description, q.view_count, q.answer_count, q.user_email, q.created_at,
              u.username, u.profile_pic
       FROM questions q
       LEFT JOIN users u ON u.email = q.user_email
       WHERE q.id = ?`,
      [result.insertId]
    );

    if (!newQuestionRows.length)
      return res.status(500).json({ success: false, message: "Question not found after insert" });

    const newQuestion = {
      id: newQuestionRows[0].id,
      title: newQuestionRows[0].title,
      description: newQuestionRows[0].description,
      view_count: newQuestionRows[0].view_count || 0,
      answer_count: newQuestionRows[0].answer_count || 0,
      user: {
        username: newQuestionRows[0].username || "Anonymous",
        profile_pic: newQuestionRows[0].profile_pic || "/images/default-avatar.png",
      },
      category_id: categoryId,
    };

    res.json({ success: true, question: newQuestion });
  } catch (err) {
    console.error("❌ Error submitting question:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ===============================
// Submit an answer
// ===============================
router.post("/submit-answer", isLoggedIn, express.urlencoded({ extended: true }), async (req, res) => {
  const { question_id, answer_text } = req.body;
  const user_id = req.user?.id;

  if (!user_id)
    return res.status(401).json({ success: false, message: "You must be logged in to submit an answer" });

  if (!question_id || !answer_text)
    return res.status(400).json({ success: false, message: "Question ID and answer text required" });

  try {
    const pool = await initDatabase();

    // Insert answer
    const [result] = await pool.query(
      "INSERT INTO answers (question_id, user_id, answer_text, created_at) VALUES (?, ?, ?, NOW())",
      [question_id, user_id, answer_text]
    );

    // Update question's answer count
    await pool.query("UPDATE questions SET answer_count = answer_count + 1 WHERE id = ?", [question_id]);

    // Fetch full user info
    const [userRows] = await pool.query("SELECT username, profile_pic FROM users WHERE id = ?", [user_id]);
    const user = userRows.length
      ? { username: userRows[0].username, profile_pic: userRows[0].profile_pic || "/images/default-avatar.png" }
      : { username: "Anonymous", profile_pic: "/images/default-avatar.png" };

    const answer = {
      id: result.insertId,
      question_id,
      answer_text,
      created_at: new Date(),
      user,
    };

    res.json({ success: true, answer });
  } catch (err) {
    console.error("❌ Error submitting answer:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


// ✅ Paste this route right below the above block
// ===============================
// Get question details + answers (API for frontend)
// ===============================
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "yoursecretkey";

router.get("/api/:id", async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  const questionId = req.params.id;

  let user = null;

if (token) {
  try {
    // Decode JWT
    const decoded = jwt.verify(token, JWT_SECRET);

    // Fetch user from DB
    const pool = await initDatabase();
    const [userRows] = await pool.query(
      "SELECT id, username, profile_pic, email FROM users WHERE id = ?",
      [decoded.id]
    );

    if (userRows.length > 0) {
      user = {
        id: userRows[0].id,
        username: userRows[0].username,
        profile_pic: userRows[0].profile_pic || "/images/default-avatar.png",
        email: userRows[0].email,
      };
    }
  } catch (err) {
    console.log("⚠️ Invalid or expired token:", err.message);
  }
}
  try {
    const pool = await initDatabase();

    // Fetch question
    const [questionRows] = await pool.query(
      `SELECT q.id, q.title, q.description, q.view_count, q.answer_count, q.user_email, q.created_at,
              c.title AS category_name, c.link_url AS category_link,
              u.username, u.profile_pic
       FROM questions q
       LEFT JOIN categories c ON q.category = c.id
       LEFT JOIN users u ON q.user_email = u.email
       WHERE q.id = ?`,
      [questionId]
    );

    if (!questionRows.length)
      return res.status(404).json({ success: false, message: "Question not found" });

    const q = questionRows[0];

    // Fetch answers
    const [answersRows] = await pool.query(
      `SELECT a.id, a.answer_text, a.created_at, u.username, u.profile_pic
       FROM answers a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.question_id = ?
       ORDER BY a.created_at ASC`,
      [questionId]
    );

    const answers = answersRows.map(a => ({
      id: a.id,
      answer_text: a.answer_text,
      created_at: a.created_at,
      user: {
        username: a.username || "Anonymous",
        profile_pic: a.profile_pic || "/images/default-avatar.png",
      },
    }));

    const question = {
      id: q.id,
      title: q.title,
      description: q.description,
      view_count: q.view_count,
      answer_count: q.answer_count,
      user: {
        username: q.username || "Anonymous",
        profile_pic: q.profile_pic || "/images/default-avatar.png",
      },
      category: q.category_name,
    };

    res.json({ success: true, question, answers, user });
  } catch (err) {
    console.error("❌ Error fetching question details via API:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});
// ===============================
// Fetch answers (AJAX)
// ===============================
router.get("/:id/answers", async (req, res) => {
  const questionId = req.params.id;
  try {
    const pool = await initDatabase();

    const [answers] = await pool.query(
      `SELECT a.id, a.answer_text, a.created_at, u.username, u.profile_pic
       FROM answers a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.question_id = ?
       ORDER BY a.created_at ASC`,
      [questionId]
    );

    const formatted = answers.map(a => ({
      ...a,
      user: {
        username: a.username || "Anonymous",
        profile_pic: a.profile_pic || "/images/default-avatar.png",
      },
    }));

    res.json({ success: true, answers: formatted });
  } catch (err) {
    console.error("❌ Error fetching answers:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ===============================
// Fetch categories (AJAX)
// ===============================
router.get("/categories/list", async (req, res) => {
  try {
    const pool = await initDatabase();
    const [categories] = await pool.query("SELECT id, title, link_url FROM categories ORDER BY id ASC");
    res.json({ success: true, categories });
  } catch (err) {
    console.error("❌ Error fetching categories:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
