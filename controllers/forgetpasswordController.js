// controllers/forgotController.js
const { text } = require("express");
const forgetpassword = require("../models/forgetpasswordModel");

module.exports = {
  getForgotPasswordPage: (req, res) => {
    // Example data to pass to the view if using a template engine like EJS/Pug/Handlebars
    const navbar = {
      logotext: "Back To India",
      links: [
        { text: "Home", href: "/html/home.html" },
        { text: "Categories", href: "/html/categories.html" },
        { text: "Questions", href: "/html/questions.html" },
        { text: "Community", href: "/html/community.html" },
        { text: "Contact", href: "/html/contact.html" }
      ],
    };

    const footer = {
      support: {
        heading: "Support",
        links: [
          { text: "Help Center", href: "/html/helpcenter.html" },
          { text: "Terms of Service", href: "/html/termservice.html" },
          { text: "Privacy Policy", href: "/html/privacypolicy.html" },
        ],
      },
      copyright:
        "© 2025 Back To India. All rights reserved.",
    };

    // If you're using EJS:
    res.render("forgot", { navbar, footer });

    // If you are just serving plain HTML without a template engine:
    // res.sendFile(path.join(__dirname, "../views/forgot.html"));
  },

  postForgotPassword: (req, res) => {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    // TODO: Add logic here to send reset email / generate token
    console.log("Reset link requested for:", email);

    res.json({
      success: true,
      message: `Password reset link sent to ${email}`,
    });
  },
};
