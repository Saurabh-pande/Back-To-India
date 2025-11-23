const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isLoggedIn } = require('../middleware/auth');

router.get('/education', isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    const [categoryRows] = await pool.query(
      `SELECT id, title, link_url 
       FROM categories 
       WHERE title LIKE '%education%' OR title LIKE '%Education%' 
       LIMIT 1`
    );

    if (!categoryRows.length) {
      return res.status(404).send("Education category not found");
    }

    const categoryId = categoryRows[0].id;

    const [educationRows] = await pool.query(
      `SELECT id, sector AS title, description, 
              work_culture_title, work_culture_description
       FROM higher_education
       ORDER BY id ASC`
    );

    const services = educationRows.map(h => ({
      icon: 'fa-solid fa-graduation-cap',
      title: h.title,
      description: h.description
    }));

    const workCulture = educationRows.map(h => ({
      icon: 'fa-solid fa-people-group',
      title: h.work_culture_title || 'Work Culture',
      description: h.work_culture_description || '',
      colClass: 'col-md-4'
    }));

    const [questionsRows] = await pool.query(
      `SELECT q.id, q.title, q.description, q.view_count, q.answer_count,
              u.username, u.profile_pic
       FROM questions q
       LEFT JOIN users u ON q.user_email = u.email
       WHERE q.category = ?
       ORDER BY q.created_at DESC`,
      [categoryId]
    );

    const questions = questionsRows.map(q => ({
      id: q.id,
      title: q.title,
      description: q.description,
      view_count: q.view_count || 0,
      answer_count: q.answer_count || 0,
      username: q.username || 'Anonymous',
      profile_pic: q.profile_pic || '/images/default-avatar.png'
    }));

    const category = {
      id: categoryId,
      name: categoryRows[0].title,
      description: "Explore India's higher education system, universities, and learning opportunities.",
      title: "Higher Education in India: Insights & Opportunities",
      lead: "Discover top universities, research institutes, and flexible learning programs across India.",
      details: "India offers premier engineering, business, medical, and research institutions for students worldwide.",
      highlight: {
        icon: 'fa-solid fa-graduation-cap',
        text: 'From IITs and IIMs to research institutes, explore India’s diverse higher education landscape.'
      },
      servicesTitle: "Top Universities & Institutions",
      servicesSectionClass: "top-education-section",
      services,
      typesTitle: "Learning Culture & Work Insights",
      types: workCulture,
      questionsContainerId: 'educationQuestionsContainer',
      paginationId: 'educationPaginationControls'
    };

    res.render('education', { category, questions });

  } catch (err) {
    console.error("❌ Error fetching education data:", err);
    res.status(500).send("Database Error");
  }
});

module.exports = router;
