const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');

router.get('/footer', async (req, res) => {
  try {
    const pool = await initDatabase();

    // Fetch social links
    const [socialLinks] = await pool.query('SELECT platform, url FROM social_links');

    // Fetch visit info
    const [visitInfoRows] = await pool.query('SELECT info_text FROM visit_info LIMIT 1');
    const visitInfo = visitInfoRows[0] || null;

    // Render the main page, pass footer data too
    res.render('home', { socialLinks, visitInfo });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});


module.exports = router;
