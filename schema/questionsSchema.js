const { initDatabase } = require("../db"); // async DB initializer

async function initQuestionsSchema() {
  try {
    const pool = await initDatabase();

    console.log("🛠️ Initializing Questions & Answers schema...");

    // ============================
    // ✅ Create Questions Table
    // ============================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS questions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category INT DEFAULT NULL,
        user_id INT DEFAULT NULL,
        user_email VARCHAR(255) DEFAULT NULL,
        status ENUM('Pending', 'Rejected', 'Published') DEFAULT 'Pending',
        view_count INT DEFAULT 0,
        answer_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_question_category FOREIGN KEY (category)
          REFERENCES categories(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // ============================
    // ✅ Create Answers Table
    // ============================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS answers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        question_id INT NOT NULL,
        user_id INT DEFAULT NULL,
        user_email VARCHAR(255) DEFAULT NULL,
        answer_text TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_answer_question FOREIGN KEY (question_id)
          REFERENCES questions(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // ============================
    // ✅ Seed Questions + Answers
    // ============================
    const seedQuestions = [
      {
        title: "What are the best job portals in India?",
        description: "I am planning to move back to India and want to know the best websites or portals for job search.",
        category: 1,
        status: "Published",
        view_count: 120,
        user_email: "wwww@gmail.com",
        answers: [
          "Naukri.com and LinkedIn are the most widely used platforms.",
          "You can also try Indeed India and Glassdoor for good opportunities."
        ]
      },
      {
        title: "Which cities have the best schools for kids?",
        description: "Looking for advice on schooling options in India, especially in metro cities.",
        category: 2,
        status: "Published",
        view_count: 90,
        user_email: "wwww789@gmail.com",
        answers: [
          "Bangalore, Delhi, and Pune have some of the best international schools.",
          "Chennai also has reputed CBSE and IB schools."
        ]
      },
      {
        title: "What are the affordable housing options in Bangalore?",
        description: "Need suggestions for safe and affordable housing societies in Bangalore.",
        category: 3,
        status: "Published",
        view_count: 75,
        user_email: "wwww567@gmail.com",
        answers: [
          "Whitefield and Electronic City are affordable and well connected.",
          "Check out Sarjapur Road for family-friendly gated communities."
        ]
      },
      {
        title: "How is income tax calculated for returning NRIs?",
        description: "Want clarity on how my income will be taxed once I shift back to India.",
        category: 4,
        status: "Published",
        view_count: 150,
        user_email: "wwww345@gmail.com",
        answers: [
          "NRIs are taxed on income earned in India. Overseas income is not taxable until you become a resident.",
          "After 2 years, you might be classified as a resident, then global income may be taxed."
        ]
      },
      {
        title: "What are the best tourist spots in Himachal?",
        description: "I am planning a family trip and looking for hidden gems in Himachal Pradesh.",
        category: 5,
        status: "Published",
        view_count: 200,
        user_email: "wwww123@gmail.com",
        answers: [
          "Kasol, Tirthan Valley, and Spiti Valley are must-visit hidden gems.",
          "Shimla and Manali are classic choices but often crowded."
        ]
      }
    ];

    // ============================
    // ✅ Insert Seed Data Safely
    // ============================
    for (const q of seedQuestions) {
      // Ensure user exists
      let [userRows] = await pool.query(`SELECT id FROM users WHERE email = ?`, [q.user_email]);
      let userId = userRows[0]?.id;

      if (!userId) {
        const [userInsert] = await pool.query(
          `INSERT INTO users (username, email, password, fullName, status)
           VALUES (?, ?, ?, ?, 'Active')`,
          [q.user_email.split("@")[0], q.user_email, "password", "Sample User"]
        );
        userId = userInsert.insertId;
        console.log(`👤 Created user for ${q.user_email}`);
      }

      // Check if question already exists
      const [existingQ] = await pool.query(
        `SELECT id FROM questions WHERE title = ? AND user_email = ? LIMIT 1`,
        [q.title, q.user_email]
      );

      let questionId;
      if (existingQ.length > 0) {
        questionId = existingQ[0].id;
        console.log(`ℹ️ Question "${q.title}" already exists.`);
      } else {
        const [insertQ] = await pool.query(
          `INSERT INTO questions (title, description, category, status, view_count, user_email, answer_count)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [q.title, q.description, q.category, q.status, q.view_count, q.user_email, q.answers.length]
        );
        questionId = insertQ.insertId;
        console.log(`🌱 Inserted question "${q.title}"`);
      }

      // Insert missing answers
      for (const ans of q.answers) {
        const [existingAns] = await pool.query(
          `SELECT id FROM answers WHERE question_id = ? AND answer_text = ? LIMIT 1`,
          [questionId, ans]
        );

        if (existingAns.length === 0) {
          await pool.query(
            `INSERT INTO answers (question_id, user_email, answer_text)
             VALUES (?, ?, ?)`,
            [questionId, q.user_email, ans]
          );
          console.log(`✅ Inserted answer for "${q.title}"`);
        }
      }
    }

    console.log("✅ Questions & Answers schema created and seeded successfully!");
  } catch (err) {
    console.error("❌ Error initializing Questions schema:", err);
  }
}

initQuestionsSchema();
module.exports = initQuestionsSchema;
