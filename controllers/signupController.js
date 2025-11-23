const { text } = require("express");
const signupModel = require("../models/signupModel");

// controllers/signupController.js

module.exports = {
  getSignupPage: (req, res) => {
    // Navbar
    const navbar = {
      brand: "Back To India",
      user: null, // No user while signing up
    };

    // Sidebar (optional for signup)
    const sidebar = [
      { text: "Home", href: "/", icon: "fa-solid fa-house" },
      { text: "About", href: "/about", icon: "fa-solid fa-circle-info" },
      { text: "Help Center", href: "/help", icon: "fa-solid fa-circle-question" },
      { text: "Community", href: "/community", icon: "fa-solid fa-users" },
    ];

    // Signup Form
    const signupForm = {
      heading: "Create Account",
      subtitle: "Sign up to access your dashboard",
      fields: [
        { id: "fullname", label: "Full Name", type: "text", placeholder: "Enter your full name" },
        { id: "email", label: "Email Address", type: "email", placeholder: "Enter your email" },
        { id: "password", label: "Password", type: "password", placeholder: "Enter your password" },
        { id: "confirm-password", label: "Confirm Password", type: "password", placeholder: "Confirm your password" },
      ],
      button: { text: "Sign Up", type: "submit", class: "btn" },
      loginText: { text: "Already have an account?", link: "/login", linkText: "Login" },
    };

    // Info Section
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

    res.render("signup", {
      navbar,
      sidebar,
      signupForm,
      infoBox,
      footer,
    });
  },
};
