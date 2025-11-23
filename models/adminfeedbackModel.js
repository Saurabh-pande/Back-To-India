const db = require("../db");

const feedbackModel = {
  getAll: async () => {
    try {
      const [rows] = await db.query("SELECT * FROM feedback"); // your actual table
      return rows;
    } catch (err) {
      console.error("Error fetching feedback:", err);
      throw err; // let controller handle it
    }
  },

  updateStatus: async (id, status) => {
    try {
      await db.query("UPDATE feedback SET status = ? WHERE id = ?", [status, id]);
    } catch (err) {
      console.error("Error updating feedback status:", err);
      throw err;
    }
  },

  delete: async (id) => {
    try {
      await db.query("DELETE FROM feedback WHERE id = ?", [id]);
    } catch (err) {
      console.error("Error deleting feedback:", err);
      throw err;
    }
  }
};

module.exports = feedbackModel;
