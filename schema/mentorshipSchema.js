const { initDatabase } = require('../db'); // async DB initializer

async function initMentorshipSchema() {
  try {
    const pool = await initDatabase();

    // -------------------------------
    // 1️⃣ Create mentors table
    // -------------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mentors (
        mentor_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(150) NOT NULL,
        expertise VARCHAR(255) NOT NULL,
        city VARCHAR(100) NOT NULL,
        bio TEXT NOT NULL,
        bg_image VARCHAR(255) DEFAULT '/images/mentorship.webp',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_slug_name (slug, name)
      );
    `); 

    // -------------------------------
    // 2️⃣ Seed initial mentors with slug '/mentorship'
    // -------------------------------
    const mentors = [
      ['Anita S.', 'School admissions, housing', 'Delhi', 'Successfully relocated to Delhi with family, expert in school admissions and housing.'],
      ['Vikram P.', 'IT career guidance, job search', 'Bangalore', 'IT professional back in Bangalore, specializes in job search strategies.'],
      ['Meera K.', 'Healthcare system navigation', 'Mumbai', 'Healthcare expert in Mumbai, helps with healthcare system navigation.'],
      ['Rohan T.', 'Entrepreneurship, business setup', 'Hyderabad', 'Experienced in entrepreneurship and small business setup in Hyderabad.']
    ];

    const fixedSlug = '/mentorship/mentorship';

    for (let m of mentors) {
      const [name, expertise, city, bio] = m;

      await pool.query(
        `INSERT INTO mentors (name, slug, expertise, city, bio)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           expertise = VALUES(expertise),
           city = VALUES(city),
           bio = VALUES(bio)`,
        [name, fixedSlug, expertise, city, bio]
      );
    }

    // -------------------------------
    // 3️⃣ Create mentorship_posts table
    // -------------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mentorship_posts (
        post_id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        content TEXT NOT NULL,
        display_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `);

    const posts = [
      ['Why Mentorship Matters', 'Mentors provide valuable advice on settling in, navigating local systems, and career planning after your return.', 1],
      ['Meet Our Mentors', 'Explore our list of experienced mentors who can guide you in various aspects of relocation and career planning.', 2],
      ['How to Get a Mentor', 'Fill out the mentorship request form. We will match you with the best mentor based on your location and needs.', 3]
    ];

    for (let p of posts) {
      const [title, content, order] = p;
      await pool.query(
        `INSERT INTO mentorship_posts (title, content, display_order)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE
           content = VALUES(content),
           display_order = VALUES(display_order)`,
        [title, content, order]
      );
    }

    // -------------------------------
    // 4️⃣ Create mentorship_requests table
    // -------------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mentorship_requests (
        request_id INT AUTO_INCREMENT PRIMARY KEY,
        requester_name VARCHAR(100) NOT NULL,
        requester_email VARCHAR(150) NOT NULL,
        city VARCHAR(100) NOT NULL,
        needs TEXT NOT NULL,
        mobile VARCHAR(20) NOT NULL,
        accepted BOOLEAN DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `);

    console.log("✅ Mentorship schema created successfully with slug '/mentorship'!");
  } catch (err) {
    console.error("❌ Error creating Mentorship schema:", err);
  }
}

// Run schema initialization
initMentorshipSchema();

module.exports = initMentorshipSchema;
