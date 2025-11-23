const { text } = require("express");
const loginModel = require("../models/loginModel");

// controllers/loginController.js

module.exports = {
  getLoginPage: (req, res) => {
    // Navbar
    const navbar = {
      brand: "Back To India",
      user: null, // no user when on login page
    };

    // Sidebar (optional for login, can be empty or minimal)
    const sidebar = [
      { text: "Home", href: "/", icon: "fa-solid fa-house" },
      { text: "About", href: "/about", icon: "fa-solid fa-info-circle" },
      { text: "Help Center", href: "/help", icon: "fa-solid fa-circle-question" },
      { text: "Community", href: "/community", icon: "fa-solid fa-users" },
    ];

    // Info section (like “Why Join Us?”)
    const infoBox = {
      title: "Why Join Us?",
      points: [
        "🌍 Connect with Indians moving back home",
        "🏠 Explore housing, schools, and jobs",
        "💬 Join community discussions & forums",
        "📈 Access curated relocation checklists",
        "🔒 Safe & secure platform",
      ],
      extras: [
        {
          heading: "Need Help?",
          content: `Visit our <a href="/help">Help Center</a> or contact <a href="/support">Support</a>.`,
        },
        {
          heading: "About Us",
          content: "Back To India helps families and professionals transition smoothly while returning home.",
        },
      ],
    };

    // Footer
    const footer = {
      text: "© 2025 Back To India. All rights reserved.",
    };

    res.render("login", {
      navbar,
      sidebar,
      infoBox,
      footer,
    });
  },
};
