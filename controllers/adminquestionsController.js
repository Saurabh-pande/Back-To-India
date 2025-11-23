// controllers/adminQuestionsController.js
const pool = require("../db");

// Helper to fetch questions from DB
async function fetchQuestions() {
  try {
    const [rows] = await pool.query(
      "SELECT id, title, description, category, answer_count, view_count, status FROM questions ORDER BY id DESC"
    );
    return rows.map(q => ({
      id: 'Q' + q.id.toString().padStart(3, '0'),
      title: q.title,
      description: q.description,
      category: q.category,
      answer_count: q.answer_count,
      view_count: q.view_count,
      status: q.status
    }));
  } catch (err) {
    console.error("Error fetching questions:", err);
    return [];
  }
}

module.exports = {
  getManageQuestionsPage: async (req, res) => {
    const navbar = {
      brand: "Back To India - Admin",
      profileMenu: [
        { text: "Profile", href: "/profile", icon: "fa fa-user" },
        { text: "Settings", href: "/settings", icon: "fa fa-cog" },
        { divider: true },
        { text: "Logout", href: "/login", icon: "fa fa-sign-out-alt" }
      ]
    };

    const sidebar = [
      { text: "Dashboard", href: "/admin", icon: "fa-solid fa-gauge" },
      { text: "Users", href: "/adminmanage", icon: "fa-solid fa-users" },
      { text: "Questions", href: "/adminquestions", icon: "fa-solid fa-question", active: true },
      { text: "Categories", href: "/admincategories", icon: "fa-solid fa-tags" },
      { text: "Feedback", href: "/adminfeedback", icon: "fa-solid fa-comments" },
      { text: "Home", href: "/cms", icon: "fa-solid fa-house" },
      { text: "Logout", href: "/login", icon: "fa-solid fa-right-from-bracket", bottom: true }
    ];

    const header = {
      title: "Manage Questions",
      icon: "bi bi-patch-question-fill",
      highlightColor: "#2563eb"
    };

    const filters = {
      categories: ["Travel", "Education", "Jobs"],
      statusOptions: ["Published", "Pending", "Rejected"]
    };

    // Fetch questions from database
    const questions = await fetchQuestions();

    const footer = {
      text: "Developed By Nyxora Technology Pvt. Ltd"
    };

    res.render("admin/manageQuestions", {
      navbar,
      sidebar,
      header,
      filters,
      questions,
      footer
    });
  }
};
