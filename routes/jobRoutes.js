const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ==========================
// Helper: Fetch category data
// ==========================
async function fetchCategoryData(pool, categoryId) {
  // Fetch jobs/services
  const [rows] = await pool.query(
    `SELECT * FROM jobs WHERE category_id IS NULL OR category_id=? ORDER BY job_id ASC`,
    [categoryId]
  );

  const services = rows.map(r => ({
    icon: r.icon || "fa-solid fa-briefcase",
    title: r.sector || r.name || "No Title",
    description: r.description || "",
  }));

  const workCulture = rows.map(r => ({
    icon: r.work_culture_icon || "fa-solid fa-people-group",
    title: r.work_culture_title || "Work Culture",
    description: r.work_culture_description || "Details not available.",
    colClass: "col-md-4",
  }));

  // Fetch questions for this category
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
    user: {
      username: q.username || "Anonymous",
      profile_pic: q.profile_pic || "/images/default-avatar.png",
    },
  }));

  return { services, workCulture, questions };
}

// ==========================
// GET: Default /job page
// ==========================
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // Get first /job category as default
    const [rows] = await pool.query(
      "SELECT * FROM categories WHERE link_url='/job' ORDER BY id ASC LIMIT 1"
    );
    if (!rows.length) return res.status(404).send("No /job category found");

    const category = rows[0];
    const { services, workCulture, questions } = await fetchCategoryData(pool, category.id);

    res.render("job", {
      category: {
        id: category.id,
        name: category.title,
        description: category.description || `Explore ${category.title} opportunities across India.`,
        title: category.title || `${category.title} in India: Opportunities & Insights`,
        lead: category.lead || "India’s job landscape is rapidly transforming across sectors and cities.",
        details: category.details || "Government programs and global opportunities are reshaping careers.",
        highlight: category.highlight || {
          icon: "fa-solid fa-chart-line",
          text: "AI, data analytics, clean energy, healthcare, and digital services are booming sectors.",
        },
        servicesTitle: category.servicesTitle || "India’s Top Jobs & Growing Sectors",
        services,
        typesTitle: category.typesTitle || "Career & Work Culture in India",
        types: workCulture,
        questionsContainerId: "jobQuestionsContainer",
        paginationId: "jobPaginationControls",
        servicesSectionClass: "top-jobs-section",
      },
      questions,
    });
  } catch (err) {
    console.error("❌ Error loading /job page:", err);
    res.status(500).send("Server error");
  }
});

// ==========================
// GET: Any category by slug
// ==========================
router.get("/:slug", isLoggedIn, async (req, res) => {
  try {
    const slug = req.params.slug.toLowerCase().trim();
    const pool = await initDatabase();

    // Find category by slug or sanitized title
    const [categoryRows] = await pool.query(
      `SELECT * FROM categories 
       WHERE LOWER(slug) = ? OR LOWER(REPLACE(title,' ','-')) = ? LIMIT 1`,
      [slug, slug]
    );

    if (!categoryRows.length) return res.status(404).send("Category not found");

    const category = categoryRows[0];
    const { services, workCulture, questions } = await fetchCategoryData(pool, category.id);

    res.render("job", {
      category: {
        id: category.id,
        name: category.title,
        description: category.description || `Explore ${category.title} opportunities across India.`,
        title: category.title || `${category.title} in India: Opportunities & Insights`,
        lead: category.lead || "India’s job landscape is rapidly transforming across sectors and cities.",
        details: category.details || "Government programs and global opportunities are reshaping careers.",
        highlight: category.highlight || {
          icon: "fa-solid fa-chart-line",
          text: "AI, data analytics, clean energy, healthcare, and digital services are booming sectors.",
        },
        servicesTitle: category.servicesTitle || "India’s Top Jobs & Growing Sectors",
        services,
        typesTitle: category.typesTitle || "Career & Work Culture in India",
        types: workCulture,
        questionsContainerId: "jobQuestionsContainer",
        paginationId: "jobPaginationControls",
        servicesSectionClass: "top-jobs-section",
      },
      questions,
    });
  } catch (err) {
    console.error("❌ Error loading category page:", err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
