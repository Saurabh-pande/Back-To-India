// schema/homeSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initHomeSchema() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create 'home' table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS home (
        id INT AUTO_INCREMENT PRIMARY KEY,
        section ENUM(
          'slideshow',
          'category',
          'question_section',
          'top_questions',
          'community',
          'checklist',
          'footer',
          'typing_words'
        ) NOT NULL UNIQUE,
        title VARCHAR(255),
        content JSON,
        image_url VARCHAR(255),
        link_url VARCHAR(255),
        icon VARCHAR(100),
        words JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // 2️⃣ Typing words
    const typingWords = ["India","Bharat","Hindustan","Aryavarta","Sindhu","Jambudweep","Bharatkhand"];
    await pool.query(
      `INSERT INTO home (section, words) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE words=VALUES(words)`,
      ['typing_words', JSON.stringify(typingWords)]
    );

    // 3️⃣ Slideshow
    const slides = [
      { image_url: "/images/Taj_Mahal_(Edited).jpeg" },
      { image_url: "/images/india-in-pictures-beautiful-places-to-photograph-gateway-of-india-mumbai.jpg" },
      { image_url: "/images/india-in-pictures-beautiful-places-to-photograph-the-ganges-river-varanasi.jpg" }
    ];
    await pool.query(
      `INSERT INTO home (section, title, content) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE title=VALUES(title), content=VALUES(content)`,
      ['slideshow', 'Reconnect, Rebuild, Rediscover', JSON.stringify(slides)]
    );

    // 4️⃣ Categories
    const categories = [
      { title: "Jobs", image_url: "/images/WhatsApp Image 2025-07-28 at 12.13.32_2f0c5e83.jpg", link_url: "/job" },
      { title: "Schools", image_url: "/images/images.jpeg", link_url: "/school" },
      { title: "Housing", image_url: "/images/housing.webp", link_url: "/housing" },
      { title: "Tax", image_url: "/images/images (1).jpeg", link_url: "/tax" },
      { title: "Map", image_url: "/images/1430100469-122_india1AD (1).jpg", link_url: "/map" },
      { title: "Hills", image_url: "/images/photo-1750688650017-c3090567942f.avif", link_url: "/hills" },
      { title: "Higher Education", image_url: "/images/graduation.png", link_url: "/education" }
    ];
    await pool.query(
      `INSERT INTO home (section, content) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE content=VALUES(content)`,
      ['category', JSON.stringify(categories)]
    );

    console.log("✅ Home schema created and seeded successfully!");
  } catch (err) {
    console.error("❌ Error initializing Home schema:", err);
  }
}

initHomeSchema();

module.exports = initHomeSchema;
