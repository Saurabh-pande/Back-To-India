const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isLoggedIn } = require('../middleware/auth');

// ===============================
// Home page route
// ===============================
router.get('/', isLoggedIn, async (req, res) => { 
  try {
    const pool = await initDatabase();

    // Fetch hero section
    const [heroResult] = await pool.query('SELECT * FROM cms_hero LIMIT 1');
    const hero = heroResult[0] || {};

    // Fetch hero images
    const [heroImages] = await pool.query(
      'SELECT * FROM cms_hero_images WHERE hero_id = ? ORDER BY image_id ASC',
      [hero.hero_id || 1]
    );

    // Fetch categories
    const [categoriesResult] = await pool.query(`
      SELECT c.id, c.title, c.link_url, i.filename AS img_filename
      FROM categories c
      LEFT JOIN images i ON c.img_id = i.id
      ORDER BY c.id DESC
    `);
    const categories = categoriesResult.map(cat => ({
      ...cat,
      img_url: cat.img_filename ? `/images/${cat.img_filename}` : '/images/default.png'
    }));

    // Fetch latest questions
    const [questions] = await pool.query(`
      SELECT * FROM questions 
      WHERE status = 'Published'
      ORDER BY created_at DESC 
      LIMIT 5
    `);
    for (let q of questions) {
      const [answers] = await pool.query(
        'SELECT * FROM answers WHERE question_id = ? ORDER BY created_at ASC',
        [q.id]
      );
      q.answers = answers;
      q.answer_count = answers.length;
    }

    // Fetch top questions
    const [topQuestions] = await pool.query(`
      SELECT * FROM questions
      WHERE status = 'Published'
      ORDER BY view_count DESC
      LIMIT 4
    `);
    for (let q of topQuestions) {
      const [answers] = await pool.query(
        'SELECT * FROM answers WHERE question_id = ? ORDER BY created_at ASC',
        [q.id]
      );
      q.answers = answers;
      q.answer_count = answers.length;
    }

    // Fetch latest feedbacks
    const [feedbacks] = await pool.query(`
      SELECT * FROM feedback 
      ORDER BY created_at DESC 
      LIMIT 5
    `);

    res.render('home', {
      hero,
      heroImages,
      categories,
      questions,
      topQuestions,
      feedbacks,
      user: req.user || null // ✅ Use JWT-authenticated user
    });

  } catch (err) {
    console.error('❌ Error fetching home data:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// ===============================
// Dedicated Question Page
// ===============================
router.get('/questions/:id', isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const questionId = req.params.id;

    // Increment view count
    await pool.query(`UPDATE questions SET view_count = view_count + 1 WHERE id = ?`, [questionId]);

    // Fetch question details with user info
    const [questions] = await pool.query(`
      SELECT q.*, u.username, u.profile_pic
      FROM questions q
      LEFT JOIN users u ON q.user_email = u.email
      WHERE q.id = ?
    `, [questionId]);

    if (!questions.length) return res.status(404).send('Question not found');

    const q = questions[0];
    const question = {
      id: q.id,
      title: q.title,
      description: q.description,
      view_count: q.view_count,
      answer_count: q.answer_count,
      created_at: q.created_at,
      user: {
        username: q.username || 'Anonymous',
        profile_pic: q.profile_pic || '/images/default-avatar.png'
      }
    };

    // Fetch answers
    const [answers] = await pool.query(
      'SELECT * FROM answers WHERE question_id = ? ORDER BY created_at ASC',
      [questionId]
    );

    res.render('question-details', { 
      question, 
      answers, 
      user: req.user || null // ✅ Use JWT-authenticated user
    });
  } catch (err) {
    console.error('❌ Error fetching question page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// ===============================
// API: Get answers for a question (JSON)
// ===============================
router.get('/questions/:id/answers', async (req, res) => {
  try {
    const pool = await initDatabase();
    const questionId = req.params.id;

    const [answers] = await pool.query(
      `SELECT id, answer_text, created_at 
       FROM answers 
       WHERE question_id = ? 
       ORDER BY created_at ASC`,
      [questionId]
    );

    res.json({ success: true, answers });
  } catch (err) {
    console.error("❌ Error fetching answers:", err.message);
    res.json({ success: false, message: "Error fetching answers" });
  }
});

// ===============================
// API: Submit a new answer
// ===============================
router.post('/questions/:id/answers', isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const questionId = req.params.id;
    const { answer_text } = req.body;

    if (!answer_text || !answer_text.trim()) {
      return res.status(400).json({ success: false, message: "Answer cannot be empty" });
    }

    await pool.query(
      `INSERT INTO answers (question_id, answer_text, created_at) VALUES (?, ?, NOW())`,
      [questionId, answer_text.trim()]
    );

    const [answers] = await pool.query(
      'SELECT COUNT(*) AS count FROM answers WHERE question_id = ?',
      [questionId]
    );
    const answer_count = answers[0].count;

    res.json({ success: true, message: "Answer submitted successfully", answer_count });
  } catch (err) {
    console.error("❌ Error submitting answer:", err.message);
    res.status(500).json({ success: false, message: "Error submitting answer" });
  }
});

// ===============================
// Logout Route
// ===============================
router.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  });
  res.redirect('/login'); // redirect to login page after logout
});

module.exports = router;
