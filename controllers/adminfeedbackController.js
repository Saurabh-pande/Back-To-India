const feedbackModel = require("../models/adminfeedbackModel");

module.exports = {
  getFeedbackPage: async (req, res) => {
    try {
      const feedbacks = await feedbackModel.getAll(); // fetch from DB

      const navbar = {
        logotext: "Back To India Admin",
        links: [
          { text: "Dashboard", href: "/admin" },
          { text: "Users", href: "/adminmanage" },
          { text: "Questions", href: "/adminquestions" },
          { text: "Categories", href: "/admincategories" },
          { text: "Feedback", href: "/adminfeedback", active: true },
          { text: "Home", href: "/cms" },
          { text: "Logout", href: "/adminlogin" }
        ]
      };

      const head = {
        heading: "Feedback Management",
        subheading: "View, filter, resolve, and manage user feedback"
      };

      res.render("adminFeedback", { navbar, head, feedbacks });
    } catch (err) {
      console.error("Error loading feedback page:", err);
      res.status(500).send("Error loading feedback page");
    }
  },

  resolveFeedback: async (req, res) => {
    try {
      const { id } = req.params;
      await feedbackModel.updateStatus(id, "Resolved");
      res.redirect("/adminfeedback");
    } catch (err) {
      console.error(err);
      res.status(500).send("Error updating feedback status");
    }
  },

  deleteFeedback: async (req, res) => {
    try {
      const { id } = req.params;
      await feedbackModel.delete(id);
      res.redirect("/adminfeedback");
    } catch (err) {
      console.error(err);
      res.status(500).send("Error deleting feedback");
    }
  }
};
