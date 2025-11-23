const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");

// GET Admin Feedback Page
router.get("/adminfeedback", async (req, res) => {
  try {
    const pool = await initDatabase();

    const [feedbacks] = await pool.query(`
      SELECT 
        feedback_id AS id,
        user_name,
        user_email,
        feedback_text,
        rating,
        accepted,
        feedback_date
      FROM feedback
      ORDER BY feedback_id DESC
    `);

    res.render("adminfeedback", { feedbacks });
  } catch (err) {
    console.error("❌ GET /adminfeedback error:", err);
    res.render("adminfeedback", { feedbacks: [] });
  }
});

// POST: Add Feedback
router.post("/adminfeedback/add", async (req, res) => {
  const { name, email, message, rating } = req.body;
  if (!name || !email || !message)
    return res.json({ success: false, msg: "All fields are required" });

  try {
    const pool = await initDatabase();
    const [result] = await pool.query(
      `INSERT INTO feedback (user_name, user_email, feedback_text, rating, feedback_date)
       VALUES (?, ?, ?, ?, CURDATE())`,
      [name, email, message, Number(rating) || 0]
    );

    res.json({
      success: true,
      feedback: {
        id: result.insertId,
        user_name: name,
        user_email: email,
        feedback_text: message,
        rating: Number(rating) || 0,
        feedback_date: new Date().toISOString().split("T")[0],
        accepted: 0,
      },
    });
  } catch (err) {
    console.error("❌ POST /adminfeedback/add error:", err);
    res.json({ success: false, msg: "Database error" });
  }
});

// POST: Accept Feedback
router.post("/adminfeedback/accept/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await initDatabase();
    const [result] = await pool.query("UPDATE feedback SET accepted = 1 WHERE feedback_id = ?", [id]);
    if (result.affectedRows === 0)
      return res.json({ success: false, msg: "Feedback not found" });
    res.json({ success: true });
  } catch (err) {
    console.error("❌ POST /adminfeedback/accept/:id error:", err);
    res.json({ success: false, msg: "Database error" });
  }
});

// POST: Delete Feedback
router.post("/adminfeedback/delete/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await initDatabase();
    const [result] = await pool.query("DELETE FROM feedback WHERE feedback_id = ?", [id]);
    if (result.affectedRows === 0)
      return res.json({ success: false, msg: "Feedback not found" });
    res.json({ success: true });
  } catch (err) {
    console.error("❌ POST /adminfeedback/delete/:id error:", err);
    res.json({ success: false, msg: "Database error" });
  }
});

module.exports = router;
