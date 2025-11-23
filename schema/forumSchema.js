// schema/forumSchema.js
const { initDatabase } = require('../db');

async function initForumSchema() {
  try {
    const pool = await initDatabase();

    // =============================================
    // 1️⃣ ADMIN COMMUNITY TABLE (must be first)
    // =============================================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_community (
        community_id INT AUTO_INCREMENT PRIMARY KEY,
        category VARCHAR(150) NOT NULL,
        description TEXT,
        icon VARCHAR(255),
        link VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // =============================================
    // 2️⃣ MAIN FORUM TABLE
    // =============================================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS forum (
        post_id INT AUTO_INCREMENT PRIMARY KEY,
        parent_post_id INT DEFAULT NULL,
        community_id INT DEFAULT NULL,
        user_id INT DEFAULT NULL,
        title VARCHAR(255),
        content TEXT NOT NULL,
        author_name VARCHAR(100) NOT NULL,
        author_email VARCHAR(100),

        globalTitle VARCHAR(255) DEFAULT NULL,
        globalContent TEXT DEFAULT NULL,
        globalSubContent TEXT DEFAULT NULL,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

        CONSTRAINT fk_forum_community
          FOREIGN KEY (community_id) REFERENCES admin_community(community_id)
          ON DELETE CASCADE,

        CONSTRAINT fk_forum_parent
          FOREIGN KEY (parent_post_id) REFERENCES forum(post_id)
          ON DELETE CASCADE,

        CONSTRAINT fk_forum_user
          FOREIGN KEY (user_id) REFERENCES users(id)
          ON DELETE SET NULL
      ) ENGINE=InnoDB;
    `);

    // =============================================
    // 3️⃣ FORUM POSTS TABLE (fixed FK)
    // =============================================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS forum_posts (
        post_id INT AUTO_INCREMENT PRIMARY KEY,
        parent_post_id INT DEFAULT NULL,
        community_id INT DEFAULT NULL,
        user_id INT DEFAULT NULL,

        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        author_name VARCHAR(100) NOT NULL,
        author_email VARCHAR(100) NOT NULL,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

        CONSTRAINT fk_forum_posts_parent
          FOREIGN KEY (parent_post_id) REFERENCES forum_posts(post_id)
          ON DELETE CASCADE,

        CONSTRAINT fk_forum_posts_community
          FOREIGN KEY (community_id) REFERENCES admin_community(community_id)
          ON DELETE CASCADE,

        CONSTRAINT fk_forum_posts_user
          FOREIGN KEY (user_id) REFERENCES users(id)
          ON DELETE SET NULL
      ) ENGINE=InnoDB;
    `);

    // =============================================
    // 4️⃣ FORUM REPLIES TABLE (single version)
    // =============================================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS forum_replies (
        reply_id INT AUTO_INCREMENT PRIMARY KEY,
        post_id INT NOT NULL,
        user_id INT DEFAULT NULL,

        reply_content TEXT NOT NULL,
        replier_name VARCHAR(100) NOT NULL,
        replier_email VARCHAR(100),

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

        CONSTRAINT fk_reply_post
          FOREIGN KEY (post_id) REFERENCES forum_posts(post_id)
          ON DELETE CASCADE,

        CONSTRAINT fk_reply_user
          FOREIGN KEY (user_id) REFERENCES users(id)
          ON DELETE SET NULL
      ) ENGINE=InnoDB;
    `);

    // =============================================
    // 5️⃣ ENSURE MAIN FORUM EXIST
    // =============================================
    const [existingForums] = await pool.query(`SELECT * FROM forum LIMIT 1`);
    if (existingForums.length === 0) {
      await pool.query(
        `INSERT INTO forum (title, content, author_name, author_email)
         VALUES (?, ?, ?, ?)`,
        ["General Discussion", "Welcome to the community discussion forum!", "Admin", "admin@example.com"]
      );
      console.log("✅ Main forum inserted");
    }

    // =============================================
    // 6️⃣ INSERT GLOBAL POSTS
    // =============================================
    const globalPosts = [
      { title: "🛬 How to Plan Your Return to India Smoothly", content: "Many of us are planning...", author_name: "Ravi Nair", author_email: "ravi.nair@example.com" },
      { title: "🏫 Best Schools for Returning NRI Kids", content: "For families relocating...", author_name: "Neha Verma", author_email: "neha.verma@example.com" },
      { title: "🏠 Renting vs Buying a House", content: "Those who’ve returned...", author_name: "Ankit Sharma", author_email: "ankit.sharma@example.com" },
      { title: "💼 Job Hunting After Moving Back", content: "Challenges finding jobs...", author_name: "Priya Desai", author_email: "priya.desai@example.com" },
      { title: "📦 Shipping & Customs Tips", content: "Share shipping experience...", author_name: "Deepak Iyer", author_email: "deepak.iyer@example.com" },
      { title: "💳 Managing Finances Before Move", content: "Should NRIs close accounts...", author_name: "Sneha Kapoor", author_email: "sneha.kapoor@example.com" }
    ];

    const [existingPosts] = await pool.query(`SELECT * FROM forum_posts LIMIT 1`);
    if (existingPosts.length === 0) {
      for (const p of globalPosts) {
        await pool.query(
          `INSERT INTO forum_posts (community_id, title, content, author_name, author_email)
           VALUES (?, ?, ?, ?, ?)`,
          [1, p.title, p.content, p.author_name, p.author_email]
        );
      }
      console.log("✅ Global forum posts inserted");
    }

    // =============================================
    // 7️⃣ DEFAULT COMMUNITY CARDS
    // =============================================
    const [communityRows] = await pool.query(`SELECT * FROM admin_community LIMIT 1`);
    if (communityRows.length === 0) {
      const cards = [
        { category: 'Discussion Forums', description: 'Ask questions...', icon: 'fa-solid fa-comments', link: '/forum' },
        { category: 'City Groups', description: 'Find people...', icon: 'fa-solid fa-people-group', link: '/groups' },
        { category: 'Mentorship', description: 'Get matched...', icon: 'fa-solid fa-handshake', link: '/mentorship' },
        { category: 'Success Stories', description: 'Be inspired...', icon: 'fa-solid fa-lightbulb', link: '/stories' }
      ];

      for (const c of cards) {
        await pool.query(
          `INSERT INTO admin_community (category, description, icon, link)
           VALUES (?, ?, ?, ?)`,
          [c.category, c.description, c.icon, c.link]
        );
      }

      console.log("✅ Default community cards added");
    }

    console.log("🎉 Forum schema created successfully!");

  } catch (err) {
    console.error("❌ Error initializing Forum schema:", err);
  }
}

initForumSchema();
module.exports = initForumSchema;
