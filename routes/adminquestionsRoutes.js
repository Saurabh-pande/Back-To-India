const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db'); // async DB initializer
const { isAdminLoggedIn } = require('../middleware/auth');

// ---------------------------
// GET: /adminquestions
// Fetch all questions + categories
// ---------------------------
router.get("/", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // Fetch questions along with category title
    const [questions] = await pool.query(`
      SELECT q.id, q.title, q.description, q.category, q.user_email, q.answer_count, q.view_count, q.status,
             c.title AS category_title
      FROM questions q
      LEFT JOIN categories c ON q.category = c.id
      ORDER BY q.id DESC
    `);

    // Fetch categories separately for dropdowns
    const [categories] = await pool.query(`
      SELECT id, title, img_id, link_url
      FROM categories
      ORDER BY title ASC
    `);

    res.render("adminquestions", {
      admin: req.admin,
      questions,
      categories
    });
  } catch (err) {
    console.error("Error loading admin questions:", err);
    res.status(500).send("Database error");
  }
});

// ---------------------------
// POST: /adminquestions/add
// Add new question
// ---------------------------
router.post('/add', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const { title, description, category, user_email } = req.body;
    if (!title || !description || !category ||!user_email) {
      return res.json({ success: false, message: 'All fields are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO questions (title, description, category, user_email, answer_count, view_count, status) VALUES (?, ?, ?, ?, 0, 0, "Pending")',
      [title, description, category, user_email]
    );

    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: 'Database insert failed' });
  }
});

// ---------------------------
// PUT: /adminquestions/update/:id
// Update title, description, category
// ---------------------------
router.put('/update/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const { title, description, category, user_email } = req.body;
    const { id } = req.params;

    if (!title || !description || !category ||!user_email) {
      return res.json({ success: false, message: 'All fields are required' });
    }

    const [result] = await pool.query(
      'UPDATE questions SET title=?, description=?, category=?, user_email=? WHERE id=?',
      [title, description, category, user_email, id]
    );

    if (result.affectedRows > 0) {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: 'Question not found' });
    }
  } catch (err) {
    console.error('❌ Error updating question:', err);
    res.status(500).json({ success: false, message: 'Database update failed' });
  }
});

// ---------------------------
// PUT: /adminquestions/update-status/:id
// Update question status only
// ---------------------------
router.put('/update-status/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const { status } = req.body;
    const { id } = req.params;

    if (!id || !status) {
      return res.json({ success: false, message: 'Missing parameters' });
    }

    const [result] = await pool.query(
      'UPDATE questions SET status=? WHERE id=?',
      [status, id]
    );

    if (result.affectedRows > 0) {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: 'Question not found' });
    }
  } catch (err) {
    console.error('❌ Error updating status:', err);
    res.json({ success: false, message: 'Database update failed' });
  }
});

// ---------------------------
// DELETE: /adminquestions/delete/:id
// Delete question
// ---------------------------
router.delete('/delete/:id', isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM questions WHERE id=?', [id]);

    if (result.affectedRows > 0) {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: 'Question not found' });
    }
  } catch (err) {
    console.error('❌ Error deleting question:', err);
    res.status(500).json({ success: false, message: 'Database delete failed' });
  }
});

module.exports = router;
