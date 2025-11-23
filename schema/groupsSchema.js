const { initDatabase } = require('../db'); // async DB initializer

// Utility: Generate URL-friendly slug from name
function generateSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function initGroupsSchema() {
  try {
    const pool = await initDatabase();

    // =========================
    // 1️⃣ Create city_groups table
    // =========================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS city_groups (
    group_id INT AUTO_INCREMENT PRIMARY KEY,
    group_name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    organizer VARCHAR(100) NOT NULL,
    organizer_email VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    telegram_link VARCHAR(255) DEFAULT '',
    whatsapp_link VARCHAR(255) DEFAULT '',
    link VARCHAR(255) UNIQUE,
    community_id INT DEFAULT NULL,
    globalTitle VARCHAR(255) DEFAULT NULL,
    globalContent TEXT DEFAULT NULL,
    globalSubContent TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_group_city (group_name, city)
);
    `);

    // =========================
    // 2️⃣ Seed initial city groups
    // =========================
    const groups = [
      {
        name: 'Bangalore Returnees Meetup',
        description: 'Join monthly meetups for Bangalore-based families returning from abroad.',
        organizer: 'Rohan',
        email: 'rohan@example.com',
        city: 'Bangalore',
        telegram: 'https://t.me/bangalore_returnees',
        whatsapp: '',
        community_id: 2,
      },
      {
        name: 'Delhi NCR Networking Circle',
        description: 'Stay updated with events and discussions for Delhi returnees.',
        organizer: 'Anjali',
        email: 'anjali@example.com',
        city: 'Delhi NCR',
        telegram: '',
        whatsapp: 'https://chat.whatsapp.com/delhi_ncr_network',
        community_id: 2,
      },
      {
        name: 'Mumbai Community Hub',
        description: 'A vibrant group for Mumbai returnees to collaborate and share success stories.',
        organizer: 'Sameer',
        email: 'sameer@example.com',
        city: 'Mumbai',
        telegram: 'https://t.me/mumbai_community',
        whatsapp: '',
        community_id: 2,
      },
      {
        name: 'Hyderabad Returnees Circle',
        description: 'Focused on local opportunities and community integration for Hyderabad returnees.',
        organizer: 'Priya',
        email: 'priya@example.com',
        city: 'Hyderabad',
        telegram: '',
        whatsapp: 'https://chat.whatsapp.com/hyderabad_circle',
        community_id: 2,
      }
    ];

    for (const g of groups) {
      const slug = generateSlug(g.name);
      try {
        await pool.query(`
          INSERT INTO city_groups 
            (group_name, description, organizer, organizer_email, city, telegram_link, whatsapp_link, link, community_id)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          g.name, g.description, g.organizer, g.email, g.city,
          g.telegram, g.whatsapp, slug, g.community_id
        ]);
      } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          console.log(`⚠️ Group "${g.name}" in city "${g.city}" already exists. Skipping insert.`);
        } else {
          throw err;
        }
      }
    }

    // =========================
    // 3️⃣ Create global_info table for editable sections
    // =========================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS global_info (
        info_id INT AUTO_INCREMENT PRIMARY KEY,
        section_name VARCHAR(150) NOT NULL UNIQUE,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        bg_color VARCHAR(50) DEFAULT '#f3f4f6',
        text_color VARCHAR(50) DEFAULT '#111827',
        padding VARCHAR(50) DEFAULT '20px',
        margin VARCHAR(50) DEFAULT '20px auto',
        border_radius VARCHAR(50) DEFAULT '12px',
        max_width VARCHAR(50) DEFAULT '900px',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // =========================
    // 4️⃣ Seed default global info section
    // =========================
    await pool.query(`
      INSERT INTO global_info (section_name, title, content)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE
        title = VALUES(title),
        content = VALUES(content),
        updated_at = CURRENT_TIMESTAMP
    `, [
      'City Groups Info',
      'Welcome to the City Groups!',
      'Discover, join, and create local city groups to connect with fellow returnees. Share tips, events, and experiences from your city, and help grow a supportive community. Whether you\'re looking for networking, friendship, or local guidance, our groups are designed to make connections easier and more meaningful. Use the search box below to filter groups by city, or start your own city group to bring like-minded people together!'
    ]);

    console.log("✅ Groups schema and global info seeded successfully!");
  } catch (err) {
    console.error("❌ Error creating Groups schema:", err);
  }
}

// Run initializer
initGroupsSchema();

module.exports = initGroupsSchema;
