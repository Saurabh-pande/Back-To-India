const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isLoggedIn } = require('../middleware/auth');

router.get('/school', isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // 1️⃣ Fetch Schools category info
    const [categoryRows] = await pool.query(
      `SELECT id, title, link_url 
       FROM categories 
       WHERE title LIKE '%school%' OR title LIKE '%School%' 
       LIMIT 1`
    );

    if (!categoryRows.length) {
      return res.status(404).send("School category not found");
    }

    const categoryId = categoryRows[0].id;

    // 2️⃣ Fetch all schools data
    const [schoolsRows] = await pool.query(
      `SELECT id, sector, description, work_culture_title, work_culture_description
       FROM schools
       ORDER BY FIELD(sector, 
                      'Central Board of Secondary Education',
                      'Indian Certificate of Secondary Education',
                      'State Education Boards',
                      'Delhi Public School',
                      'Government Senior Secondary School',
                      'Oberoi International School',
                      'Start Early',
                      'Documentation',
                      'Visit Schools'), created_at ASC`
    );

    // 3️⃣ Map boards as services (School Boards)
    const services = schoolsRows
      .filter(s => [
        'Central Board of Secondary Education',
        'Indian Certificate of Secondary Education',
        'State Education Boards'
      ].includes(s.sector))
      .map(s => ({
        icon: 'fa-solid fa-school',
        title: s.sector,
        description: s.description
      }));

    // 4️⃣ Map types (Types of Schools) and work culture (Admission Tips)
    const types = [
      ...schoolsRows
        .filter(s => [
          'Delhi Public School',
          'Government Senior Secondary School',
          'Oberoi International School'
        ].includes(s.sector))
        .map(s => ({
          icon: 'fa-solid fa-graduation-cap',
          title: s.work_culture_title,
          description: s.work_culture_description,
          colClass: 'col-md-4'
        })),
      ...schoolsRows
        .filter(s => [
          'Start Early',
          'Documentation',
          'Visit Schools'
        ].includes(s.sector))
        .map(s => ({
          icon: 'fa-solid fa-lightbulb',
          title: s.work_culture_title,
          description: s.work_culture_description,
          colClass: 'col-md-4'
        }))
    ];

    // 5️⃣ Fetch school-related questions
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

    // 6️⃣ Build category object for template
    const category = {
      id: categoryId,
      name: categoryRows[0].title,
      description: "Explore insights, opportunities, and experiences about schools across India.",
      title: "Schools in India: Insights & Opportunities",
      lead: "India has diverse schools offering CBSE, ICSE, State Boards, and international curricula.",
      details: "Admission procedures, fees, and extracurricular opportunities vary. Parents and students returning from abroad can explore multiple options to choose the best fit.",
      highlight: {
        icon: 'fa-solid fa-school',
        text: 'Focus on academic quality, teacher-student ratio, and holistic development to choose the right school.'
      },
      servicesTitle: "Schools in India: Boards & Types",
      servicesSectionClass: "schools-section",
      services,
      typesTitle: "Types of Schools & Admission Tips",
      types,
      questionsContainerId: 'schoolQuestionsContainer',
      paginationId: 'schoolPaginationControls'
    };

    // 7️⃣ Render the school template
    res.render('school', { category, questions });

  } catch (err) {
    console.error("❌ Error fetching school data:", err);
    res.status(500).send("Database Error");
  }
});

module.exports = router;
