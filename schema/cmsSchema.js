// schema/cmsSchemaInit.js
const { initDatabase } = require('../db'); // async DB initializer

async function initCmsHero() {
  try {
    const pool = await initDatabase();

    // =========================
    // 1️⃣ Create cms_hero table
    // =========================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cms_hero (
        hero_id INT AUTO_INCREMENT PRIMARY KEY,
        main_heading VARCHAR(255),
        subheading VARCHAR(255),
        typed_words TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // =========================
    // 2️⃣ Create cms_hero_images table
    // =========================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cms_hero_images (
        image_id INT AUTO_INCREMENT PRIMARY KEY,
        hero_id INT,
        image_url VARCHAR(255),
        caption VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (hero_id) REFERENCES cms_hero(hero_id) ON DELETE CASCADE
      )
    `);

    // =========================
    // 3️⃣ Insert hero section if not exists
    // =========================
    const [heroRows] = await pool.query('SELECT * FROM cms_hero LIMIT 1');
    let heroId;

    if (heroRows.length === 0) {
      const [result] = await pool.query(
        'INSERT INTO cms_hero (main_heading, subheading, typed_words) VALUES (?, ?, ?)',
        ['BACK TO INDIA', 'Reconnect, Rebuild, Rediscover', 'India,Bharat,Hindustan,Aryavarta,Sindhu,Jambudweep,Bharatkhand']
      );
      heroId = result.insertId;
    } else {
      heroId = heroRows[0].hero_id;
    }

    
    // =========================
    // 4️⃣ Insert hero images if not exists
    // =========================
    const heroImages = [
      { image_url: "/images/Taj_Mahal_(Edited).jpeg", caption: "Taj Mahal" },
      { image_url: "/images/india-in-pictures-beautiful-places-to-photograph-gateway-of-india-mumbai.jpg", caption: "Gateway of India" },
      { image_url: "/images/india-in-pictures-beautiful-places-to-photograph-the-ganges-river-varanasi.jpg", caption: "Ganges River" }
    ];

    for (let img of heroImages) {
      const [existing] = await pool.query(
        'SELECT * FROM cms_hero_images WHERE hero_id = ? AND image_url = ?',
        [heroId, img.image_url]
      );
      if (existing.length === 0) {
        await pool.query(
          'INSERT INTO cms_hero_images (hero_id, image_url, caption) VALUES (?, ?, ?)',
          [heroId, img.image_url, img.caption]
        );
      }
    }

    // =========================
    // 5️⃣ Create cms_footer table
    // =========================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cms_footer (
        footer_id INT AUTO_INCREMENT PRIMARY KEY,
        footer_text TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // =========================
    // 6️⃣ Insert default footer text if not exists
    // =========================
    const [footerRows] = await pool.query('SELECT * FROM cms_footer LIMIT 1');
    if (footerRows.length === 0) {
      await pool.query(
        'INSERT INTO cms_footer (footer_text) VALUES (?)',
        ["&copy; 2025 Back To India. All rights reserved."]
      );
    }

// 1️⃣ Create the table if it doesn't exist
await pool.query(`
  CREATE TABLE IF NOT EXISTS community (
  community_id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(150) NOT NULL,
  description TEXT,
  icon VARCHAR(255),
  link VARCHAR(255),
  button_name VARCHAR(255) DEFAULT '',
  page_header VARCHAR(255) DEFAULT '',
  page_description TEXT DEFAULT '',
  bg_image VARCHAR(255) DEFAULT '',
  slug VARCHAR(255) UNIQUE,
  globalTitle VARCHAR(255) DEFAULT NULL,
  globalContent TEXT DEFAULT NULL,
  globalSubContent TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
`);

// 2️⃣ Optionally add 'link' column if missing (useful if table existed before)
await pool.query(`
  ALTER TABLE community 
  ADD COLUMN IF NOT EXISTS link VARCHAR(255)
`);

// =========================
// 2️⃣ Insert default community cards if table empty (updated)
// =========================
const [rows] = await pool.query('SELECT * FROM community LIMIT 1');
if (rows.length === 0) {
  const defaultCards = [
    { category: 'forum', description: 'Ask questions, share tips, and support each other in returning home.', icon: 'fa-solid fa-comments', link: '/forum', button_name: 'Join Forum', page_header: 'Forum', page_description: 'Discuss topics and help each other', bg_image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1500&q=80',  globalTitle : 'Welcome to the Community Forum!', globalContent : 'Connect with fellow returnees, ask questions, share tips, and participate in discussions that matter. Our community is here to support you, whether you\'re looking for advice, networking, or simply sharing experiences.', globalSubContent : 'Use the form on the right to post your question, or browse existing discussions below. Let\'s grow this supportive community together!'  },
    { category: 'groups', description: 'Find people returning to your city. Share local info and meet up!', icon: 'fa-solid fa-people-group', link: '/groups', button_name: 'Explore Groups', page_header: 'Groups', page_description: 'Connect with people in your area', bg_image: '/images/city groups.jpeg', globalTitle : 'Welcome to the City Groups!', globalContent : 'Discover, join, and create local city groups to connect with fellow returnees. Share tips, events, and experiences from your city, and help grow a supportive community. Whether you\'re looking for networking, friendship, or local guidance, our groups are designed to make connections easier and more meaningful.', globalSubContent : 'Use the search box below to filter groups by city, or start your own city group to bring like-minded people together!' },
    { category: 'mentorship', description: 'Get matched with someone who has already moved back successfully.', icon: 'fa-solid fa-handshake', link: '/mentorship', button_name: 'Get a Mentor', page_header: 'Mentorship', page_description: 'Find a mentor to guide you', bg_image: '/images/mentorship.webp', globalTitle : 'Mentorship & Guidance', globalContent : 'Connect with experienced mentors who can help you navigate your relocation journey, offer career advice, and support your personal growth as you settle back in India.', globalSubContent : 'Find mentors by industry, location, or interest — and start meaningful conversations that can shape your path forward.' },
    { category: 'stories', description: 'Be inspired by people who’ve successfully transitioned back to India.', icon: 'fa-solid fa-lightbulb', link: '/stories', button_name: 'Read Stories', page_header: 'Success Stories', page_description: 'Read inspiring stories', bg_image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1500&q=80', globalTitle : 'Featured Success Stories', globalContent : 'Explore some inspiring journeys of individuals who successfully transitioned back to India. Learn, get inspired, and start your own story today!', globalSubContent : 'Join the discussion, share your experiences, and connect with like-minded people in our community!' },
  ];

  for (let card of defaultCards) {
    await pool.query(
      'INSERT INTO community (category, description, icon, link, button_name, page_header, page_description, bg_image, globalTitle, globalContent, globalSubContent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [card.category, card.description, card.icon, card.link, card.button_name, card.page_header, card.page_description, card.bg_image, card.globalTitle, card.globalContent, card.globalSubContent]
    );
  }
}



    console.log("✅ cms_hero, cms_footer and cms_hero_images, admin_community initialized successfully!");

  } catch (err) {
    console.error("❌ Error initializing CMS Hero schema:", err);
  }
}

// Run initializer
initCmsHero();

module.exports = initCmsHero;
