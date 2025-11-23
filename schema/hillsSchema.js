// schema/hillsSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initHillsSchema() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create a unified hills table (removed tip_title & tip_description)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS hills (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sector VARCHAR(255) NOT NULL UNIQUE,
        description TEXT NOT NULL,
        work_culture_title VARCHAR(255) NOT NULL,
        work_culture_description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // 2️⃣ Clear old data
    await pool.query(`DELETE FROM hills`);

    // 3️⃣ Sample data for hill destinations (without tip columns)
    const hillsData = [
      {
        sector: 'Manali, Himachal Pradesh',
        description: 'Snow-capped peaks and adventure sports in the Himalayas.',
        work_culture_title: 'Local Culture',
        work_culture_description: 'Friendly locals, adventure sports guides, and thriving tourism services.'
      },
      {
        sector: 'Shimla, Himachal Pradesh',
        description: 'Colonial charm and the summer capital of British India.',
        work_culture_title: 'Work Environment',
        work_culture_description: 'Hospitality and retail thrive, offering many local opportunities.'
      },
      {
        sector: 'Leh-Ladakh, Jammu & Kashmir',
        description: 'High-altitude desert with monasteries and trekking routes.',
        work_culture_title: 'Lifestyle',
        work_culture_description: 'Calm, spiritual, and community-driven environment.'
      },
      {
        sector: 'Darjeeling, West Bengal',
        description: 'Tea gardens and breathtaking views of Mt. Kanchenjunga.',
        work_culture_title: 'Work Opportunities',
        work_culture_description: 'Focus on tea, tourism, and education sectors.'
      },
      {
        sector: 'Munnar, Kerala',
        description: 'Lush tea plantations in the Western Ghats with cool climate year-round.',
        work_culture_title: 'Community Life',
        work_culture_description: 'Tea estate-based economy with strong eco-tourism awareness.'
      },
      {
        sector: 'Ooty, Tamil Nadu',
        description: 'Botanical gardens and the famous Nilgiri toy train experience.',
        work_culture_title: 'Tourism Industry',
        work_culture_description: 'Hospitality and heritage tourism dominate the workforce.'
      },
      {
        sector: 'Coorg, Karnataka',
        description: 'Coffee plantations, misty hills, and scenic waterfalls.',
        work_culture_title: 'Local Lifestyle',
        work_culture_description: 'Coffee cultivation and eco-stay management are popular occupations.'
      },
      {
        sector: 'Shillong, Meghalaya',
        description: 'Scotland of the East, known for waterfalls and music culture.',
        work_culture_title: 'Cultural Blend',
        work_culture_description: 'Vibrant mix of indigenous traditions and modern youth culture.'
      },
      {
        sector: 'Mussoorie, Uttarakhand',
        description: 'Queen of the Hills with colonial charm and panoramic views.',
        work_culture_title: 'Tourism & Education',
        work_culture_description: 'Home to renowned schools and a strong service-based economy.'
      },
      {
        sector: 'Mount Abu, Rajasthan',
        description: 'The only hill station in Rajasthan with temples and serene lakes.',
        work_culture_title: 'Religious Tourism',
        work_culture_description: 'Many locals work in spiritual centers, temples, and resorts.'
      }
    ];

    // 4️⃣ Insert all data safely (no tip columns)
    for (let h of hillsData) {
      await pool.query(
        `INSERT INTO hills 
          (sector, description, work_culture_title, work_culture_description)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
          description = VALUES(description),
          work_culture_title = VALUES(work_culture_title),
          work_culture_description = VALUES(work_culture_description)`,
        [
          h.sector,
          h.description,
          h.work_culture_title,
          h.work_culture_description
        ]
      );
    }

    console.log('✅ Hills schema created with sample data successfully (without tip columns)!');
  } catch (err) {
    console.error('❌ Error initializing Hills schema:', err);
  }
}

initHillsSchema();

module.exports = initHillsSchema;
