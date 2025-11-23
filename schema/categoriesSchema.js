const { initDatabase } = require('../db'); // async DB initializer

async function initCategoriesSchema() {
  try {
    const pool = await initDatabase();

    // ---------------------------
    // Create Images table
    // ---------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS images (
        id INT AUTO_INCREMENT PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // ---------------------------
    // Create Categories table
    // ---------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(255) NOT NULL UNIQUE,        -- NEW: slug for URLs
    img_id INT DEFAULT NULL,
    link_url VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (img_id) REFERENCES images(id) ON DELETE SET NULL
);
    `);

    // ---------------------------
    // Create category_additional_info table
    // ---------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS category_additional_info (
        id INT AUTO_INCREMENT PRIMARY KEY,
        category_id INT NOT NULL UNIQUE,
        info_text TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
      )
    `);

    // ---------------------------
    // Create social_links table
    // ---------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS social_links (
        id INT AUTO_INCREMENT PRIMARY KEY,
        platform VARCHAR(50) NOT NULL UNIQUE,
        url VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // ---------------------------
    // Create support_links table
    // ---------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS support_links (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(100) NOT NULL UNIQUE,
        url VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // ---------------------------
    // Create visit_info table
    // ---------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS visit_info (
        id INT AUTO_INCREMENT PRIMARY KEY,
        info_text TEXT NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
  CREATE TABLE IF NOT EXISTS contact_details(
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    mobile VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);
       
    // ---------------------------
    // Seed Images
    // ---------------------------
    await pool.query(`
      INSERT IGNORE INTO images (filename) VALUES
      ('1758516958752.jpg'),
      ('housing.webp'),
      ('images.jpeg'),
      ('stethescope.jpeg'),
      ('1430100469-122_india1AD (1).jpg'),
      ('photo-1750688650017-c3090567942f.avif'),
      ('graduation.png'),
      ('images (1).jpeg')
    `);

    // ---------------------------
    // Seed Categories
    // ---------------------------
    await pool.query(`
      INSERT IGNORE INTO categories (title, slug, img_id, link_url) VALUES
('Jobs', 'jobs', 1, '/job'),
('Housing', 'housing', 2, '/housing'),
('Schools', 'schools', 3, '/school'),
('Healthcare', 'healthcare', 4, '/health'),
('Our Map', 'our-map', 5, '/map'),
('Hills', 'hills', 6, '/hills'),
('Higher Education', 'higher-education', 7, '/education'),
('Tax', 'tax', 8, '/tax');
    `);

    // ---------------------------
    // Seed category_additional_info
    // ---------------------------
    await pool.query(`
      INSERT IGNORE INTO category_additional_info (category_id, info_text) VALUES
      (1, 'Find jobs across multiple sectors in India.'),
      (2, 'Explore housing options and rental tips.'),
      (3, 'Schools information and admission tips.'),
      (4, 'Healthcare services and FAQs.'),
      (5, 'Interactive map to explore locations.'),
      (6, 'Hills and travel destinations.'),
      (7, 'Higher education and university info.'),
      (8, 'Tax information and guidance.')
    `);

    // ---------------------------
    // Seed social_links
    // ---------------------------
    await pool.query(`
      INSERT IGNORE INTO social_links (platform, url) VALUES
      ('Facebook', 'https://facebook.com'),
      ('Instagram', 'https://instagram.com'),
      ('Youtube', 'https://youtube.com'),
      ('Twitter', 'https://twitter.com')
    `);

    // ---------------------------
    // Seed support_links
    // ---------------------------
    await pool.query(`
      INSERT IGNORE INTO support_links (title, url) VALUES
      ('FAQ', '/faq'),
      ('Contact Us', '/contact'),
      ('Help Center', '/help')
    `);

    console.log("✅ Full schema initialized & seeded without duplicates!");
  } catch (err) {
    console.error("❌ Error creating/seeding schema:", err);
  }
}

// Run initializer
initCategoriesSchema();

module.exports = initCategoriesSchema;
