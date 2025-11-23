const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ===============================
// POST /answers/submit - submit a new answer
// ===============================
router.post(
  "/submit",
  isLoggedIn,
  express.urlencoded({ extended: true }),
  async (req, res) => {
    const { question_id, answer_text } = req.body;
    const user_id = req.session.user?.id;

    if (!user_id) {
      return res.status(401).json({ success: false, message: "You must be logged in" });
    }

    if (!question_id || !answer_text) {
      return res.status(400).json({
        success: false,
        message: "Question ID and answer text are required",
      });
    }

    try {
      const pool = await initDatabase();

      // Check if question exists
      const [questionRows] = await pool.query(
        "SELECT id FROM questions WHERE id = ?",
        [question_id]
      );
      if (questionRows.length === 0) {
        return res.status(404).json({ success: false, message: "Question not found" });
      }

      // Insert new answer
      await pool.query(
        "INSERT INTO answers (question_id, user_id, answer_text) VALUES (?, ?, ?)",
        [question_id, user_id, answer_text]
      );

      // Update answer count
      await pool.query(
        "UPDATE questions SET answer_count = answer_count + 1 WHERE id = ?",
        [question_id]
      );

      // Get updated answer count
      const [rows] = await pool.query(
        "SELECT answer_count FROM questions WHERE id = ?",
        [question_id]
      );
      const answer_count = rows.length ? rows[0].answer_count : 0;

      // Get user info
      const [userRows] = await pool.query(
        "SELECT username, profile_pic FROM users WHERE id = ?",
        [user_id]
      );
      const user = userRows.length
        ? {
            username: userRows[0].username,
            profile_pic: userRows[0].profile_pic || "/images/default-avatar.png",
          }
        : { username: "Anonymous", profile_pic: "/images/default-avatar.png" };

      res.json({ success: true, answer_count, user });
    } catch (err) {
      console.error("❌ Error submitting answer:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

// ===============================
// GET /answers/:questionId - fetch all answers
// ===============================
router.get("/:questionId", async (req, res) => {
  const questionId = req.params.questionId;

  if (!questionId || isNaN(questionId)) {
    return res.status(400).json({ success: false, message: "Invalid question ID" });
  }

  try {
    const pool = await initDatabase();
    const [answers] = await pool.query(
      `SELECT a.id, a.answer_text, a.created_at,
              u.username, u.profile_pic
       FROM answers a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.question_id = ?
       ORDER BY a.created_at ASC`,
      [questionId]
    );

    const formatted = answers.map(a => ({
      id: a.id,
      answer_text: a.answer_text,
      created_at: a.created_at ? a.created_at.toISOString() : null,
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

module.exports = router;
