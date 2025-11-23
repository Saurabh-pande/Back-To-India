const { initDatabase } = require('../db'); // Import the async DB initializer

async function initStoriesSchema() {
  try {
    const pool = await initDatabase(); // Get the pool

    // Create stories table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS stories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    story_content TEXT NOT NULL,
    description TEXT NOT NULL,
    highlightTitle VARCHAR(255) DEFAULT 'Featured Success Stories',
    highlightDescription TEXT DEFAULT 'Explore some inspiring journeys of individuals who successfully transitioned back to India. Learn, get inspired, and start your own story today!',
    community_id INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at),
    CONSTRAINT fk_community FOREIGN KEY (community_id) REFERENCES community(community_id) ON DELETE SET NULL
) ENGINE=InnoDB;

    `);


    // Insert sample data if table is empty
    const [rows] = await pool.query(`SELECT COUNT(*) AS count FROM stories`);
    if (rows[0].count === 0) {
      const stories = [
        {
          name: "Rina Sharma",
          email: "rina@example.com",
          title: "Rina's Journey: From Silicon Valley to Bangalore",
          story_content: "Rina shares her story of moving back after 10 years abroad, the challenges she faced, and how she found a fulfilling job in Bangalore’s tech scene.",
          description: "Rina’s inspiring journey from the US to India.",
          community_id: "4"
        },
        {
          name: "Sameer Verma",
          email: "sameer@example.com",
          title: "Sameer's Startup Success in Mumbai",
          story_content: "After years overseas, Sameer returned to Mumbai and launched a successful eco-friendly packaging startup. Learn about his entrepreneurial journey and tips.",
          description: "Entrepreneurial success story in Mumbai.",
          community_id: "4"
        },
        {
          name: "Priya Mehta",
          email: "priya@example.com",
          title: "Priya's Family Relocation to Delhi",
          story_content: "Priya discusses the logistics of moving her family, navigating school admissions, and creating a support network in Delhi.",
          description: "Family relocation tips.",
          community_id: "4"
        },
        {
          name: "Anil Kapoor",
          email: "anil@example.com",
          title: "Anil's Story: Healthcare Career Transition",
          story_content: "Anil shares his experience shifting back into India’s healthcare system and the mentorship that helped him adapt quickly.",
          description: "Career transition story in healthcare.",
          community_id: "4"
        }
      ];

      // Insert each story with a unique slug
      for (const s of stories) {
        try {
          const slug = s.title
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "-")      // spaces → hyphens
            .replace(/[^\w-]/g, "");   // remove invalid characters

          await pool.query(
  `INSERT INTO stories (name, email, title, slug, story_content, description, community_id)
   VALUES (?, ?, ?, ?, ?, ?, ?)`,
  [s.name, s.email, s.title, slug, s.story_content, s.description, s.community_id]
);
        } catch (err) {
          console.error(`❌ Failed to insert story "${s.title}":`, err);
        }
      }
      console.log("✅ Sample stories inserted successfully!");
    } else {
      console.log("ℹ️ Stories table already has data, skipping sample insert.");
    }

    console.log("✅ Stories schema initialized successfully!");
  } catch (err) {
    console.error("❌ Error initializing Stories schema:", err);
  }
}

module.exports = initStoriesSchema;
