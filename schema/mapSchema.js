const { initDatabase } = require('../db'); // async DB initializer

async function initMapSchema() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create map_locations table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS map_locations (
        location_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        address VARCHAR(255) NOT NULL,
        city VARCHAR(100),
        state VARCHAR(100),
        country VARCHAR(100),
        latitude DECIMAL(10, 7),
        longitude DECIMAL(10, 7),
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_location_name_city (name, city)
      )
    `);

    // 2️⃣ Clear existing rows
    await pool.query(`DELETE FROM map_locations`);

    // 3️⃣ Insert all Indian states and UTs
    const locations = [
      ['Andhra Pradesh', 'Amaravati, Andhra Pradesh, India', 'Amaravati', 'Andhra Pradesh', 'India', 16.5062, 80.6480, 'Southern State'],
      ['Arunachal Pradesh', 'Itanagar, Arunachal Pradesh, India', 'Itanagar', 'Arunachal Pradesh', 'India', 27.0844, 93.6053, 'Northeastern State'],
      ['Assam', 'Dispur, Assam, India', 'Dispur', 'Assam', 'India', 26.1433, 91.7898, 'Northeastern State'],
      ['Bihar', 'Patna, Bihar, India', 'Patna', 'Bihar', 'India', 25.5941, 85.1376, 'Eastern State'],
      ['Chhattisgarh', 'Raipur, Chhattisgarh, India', 'Raipur', 'Chhattisgarh', 'India', 21.2514, 81.6296, 'Central State'],
      ['Goa', 'Panaji, Goa, India', 'Panaji', 'Goa', 'India', 15.4909, 73.8278, 'Western State'],
      ['Gujarat', 'Gandhinagar, Gujarat, India', 'Gandhinagar', 'Gujarat', 'India', 23.2156, 72.6369, 'Western State'],
      ['Haryana', 'Chandigarh, Haryana, India', 'Chandigarh', 'Haryana', 'India', 30.7333, 76.7794, 'Northern State'],
      ['Himachal Pradesh', 'Shimla, Himachal Pradesh, India', 'Shimla', 'Himachal Pradesh', 'India', 31.1048, 77.1734, 'Northern State'],
      ['Jharkhand', 'Ranchi, Jharkhand, India', 'Ranchi', 'Jharkhand', 'India', 23.3441, 85.3096, 'Eastern State'],
      ['Karnataka', 'Bengaluru, Karnataka, India', 'Bengaluru', 'Karnataka', 'India', 12.9716, 77.5946, 'Southern State'],
      ['Kerala', 'Thiruvananthapuram, Kerala, India', 'Thiruvananthapuram', 'Kerala', 'India', 8.5241, 76.9366, 'Southern State'],
      ['Madhya Pradesh', 'Bhopal, Madhya Pradesh, India', 'Bhopal', 'Madhya Pradesh', 'India', 23.2599, 77.4126, 'Central State'],
      ['Maharashtra', 'Mumbai, Maharashtra, India', 'Mumbai', 'Maharashtra', 'India', 19.0760, 72.8777, 'Western State'],
      ['Manipur', 'Imphal, Manipur, India', 'Imphal', 'Manipur', 'India', 24.8170, 93.9368, 'Northeastern State'],
      ['Meghalaya', 'Shillong, Meghalaya, India', 'Shillong', 'Meghalaya', 'India', 25.5788, 91.8933, 'Northeastern State'],
      ['Mizoram', 'Aizawl, Mizoram, India', 'Aizawl', 'Mizoram', 'India', 23.7271, 92.7176, 'Northeastern State'],
      ['Nagaland', 'Kohima, Nagaland, India', 'Kohima', 'Nagaland', 'India', 25.6741, 94.1077, 'Northeastern State'],
      ['Odisha', 'Bhubaneswar, Odisha, India', 'Bhubaneswar', 'Odisha', 'India', 20.2961, 85.8245, 'Eastern State'],
      ['Punjab', 'Chandigarh, Punjab, India', 'Chandigarh', 'Punjab', 'India', 30.7333, 76.7794, 'Northern State'],
      ['Rajasthan', 'Jaipur, Rajasthan, India', 'Jaipur', 'Rajasthan', 'India', 26.9124, 75.7873, 'Northern State'],
      ['Sikkim', 'Gangtok, Sikkim, India', 'Gangtok', 'Sikkim', 'India', 27.3389, 88.6065, 'Northeastern State'],
      ['Tamil Nadu', 'Chennai, Tamil Nadu, India', 'Chennai', 'Tamil Nadu', 'India', 13.0827, 80.2707, 'Southern State'],
      ['Telangana', 'Hyderabad, Telangana, India', 'Hyderabad', 'Telangana', 'India', 17.3850, 78.4867, 'Southern State'],
      ['Tripura', 'Agartala, Tripura, India', 'Agartala', 'Tripura', 'India', 23.8315, 91.2868, 'Northeastern State'],
      ['Uttar Pradesh', 'Lucknow, Uttar Pradesh, India', 'Lucknow', 'Uttar Pradesh', 'India', 26.8467, 80.9462, 'Northern State'],
      ['Uttarakhand', 'Dehradun, Uttarakhand, India', 'Dehradun', 'Uttarakhand', 'India', 30.3165, 78.0322, 'Northern State'],
      ['West Bengal', 'Kolkata, West Bengal, India', 'Kolkata', 'West Bengal', 'India', 22.5726, 88.3639, 'Eastern State']
    ];

    for (let loc of locations) {
      await pool.query(
        `INSERT INTO map_locations (name, address, city, state, country, latitude, longitude, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           address=VALUES(address), state=VALUES(state), country=VALUES(country),
           latitude=VALUES(latitude), longitude=VALUES(longitude), description=VALUES(description)`,
        loc
      );
    }

    console.log("✅ Map Locations schema with ALL states & UTs created successfully!");
  } catch (err) {
    console.error("❌ Error creating Map Locations schema:", err);
  }
}

initMapSchema();

module.exports = initMapSchema;
