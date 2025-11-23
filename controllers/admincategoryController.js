const { text } = require("express");
const admincategoryModel = require("../models/admincategoryModel");

module.exports = {
  // 📌 Render Manage Categories Page
  getCategoriesPage: async (req, res) => {
    try {
      // Fetch categories from DB (mock data if DB not connected)
      const categories = await categoryModel.getAll() || [
        { id: "C001", name: "Travel", description: "Questions related to travel and visa", status: "Active" },
        { id: "C002", name: "Education", description: "Information about schools, colleges, and education", status: "Active" },
        { id: "C003", name: "Jobs", description: "Job-related queries and career advice", status: "Inactive" }
      ];

      const navbar = {
        logotext: "Back To India Admin",
        links: [
          { text: "Dashboard", href: "/admin" },
          { text: "Users", href: "/adminmanage" },
          { text: "Questions", href: "/adminquestions" },
          { text: "Categories", href: "/admincategories", active: true },
          { text: "Feedback", href: "/adminfeedback" },
          { text: "Home", href: "/cms" },
          { text: "Logout", href: "/adminlogin" }
        ]
      };

      const head = {
        heading: "Manage Categories",
        subheading: "Create, update, filter, and manage all categories"
      };

      res.render("adminCategories", { navbar, head, categories });
    } catch (err) {
      console.error(err);
      res.status(500).send("Error loading categories page");
    }
  },

  // 📌 Add Category
  addCategory: async (req, res) => {
    try {
      const { name, description, status } = req.body;
      await categoryModel.create({ name, description, status });
      res.redirect("/admincategories");
    } catch (err) {
      console.error(err);
      res.status(500).send("Error adding category");
    }
  },

  // 📌 Update Category
  updateCategory: async (req, res) => {
    try {
      const { id } = req.params;
      const { name, description, status } = req.body;
      await categoryModel.update(id, { name, description, status });
      res.redirect("/admincategories");
    } catch (err) {
      console.error(err);
      res.status(500).send("Error updating category");
    }
  },

  // 📌 Delete Category
  deleteCategory: async (req, res) => {
    try {
      const { id } = req.params;
      await categoryModel.delete(id);
      res.redirect("/admincategories");
    } catch (err) {
      console.error(err);
      res.status(500).send("Error deleting category");
    }
  }
};
