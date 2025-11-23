const { text } = require("express");
const adminsignupModel = require("../models/adminsignupModel");

// controllers/adminSignupController.js

module.exports = {
  getAdminSignupPage: (req, res) => {
    // Navbar for admin auth pages
    const navbar = {
      logotext: "Back To India Admin",
      links: [
        { text: "Login", href: "/adminlogin" },
        { text: "Signup", href: "/adminsignup" },
        { text: "Back to Home", href: "/" }
      ],
    };

    // Page heading
    const head = {
      heading: "Admin Signup",
      icon: "bi bi-shield-lock-fill",
      className: "auth-heading"
    };

    // Form fields data
    const formFields = [
      {
        id: "fullname",
        label: "Full Name",
        type: "text",
        placeholder: "Enter your full name",
        required: true
      },
      {
        id: "email",
        label: "Email",
        type: "email",
        placeholder: "Enter your email",
        required: true,
        validation: {
          helperId: "emailHelp",
          errorMsg: "Invalid email format"
        }
      },
      {
        id: "username",
        label: "Username",
        type: "text",
        placeholder: "Choose a username",
        required: true
      },
      {
        id: "password",
        label: "Password",
        type: "password",
        placeholder: "Enter password",
        required: true,
        toggleIcon: "bi bi-eye-slash"
      },
      {
        id: "confirmPassword",
        label: "Confirm Password",
        type: "password",
        placeholder: "Confirm password",
        required: true,
        validation: {
          helperId: "passwordMatch",
          errorMsg: "Passwords do not match!",
          successMsg: "Passwords match ✅"
        }
      }
    ];

    // Footer (optional for signup page)
    const footer = {
      footer_head: {
        social_media: {
          heading: "Follow Us",
          links: [
            { platform: "Instagram", href: "#", iconClass: "fa-brands fa-instagram" },
            { platform: "Facebook", href: "#", iconClass: "fa-brands fa-facebook" },
            { platform: "Twitter", href: "#", iconClass: "fa-brands fa-twitter" },
          ],
        },
        support: {
          heading: "Support",
          links: [
            { text: "Help Center", href: "/helpcenter" },
            { text: "Privacy Policy", href: "/privacypolicy" },
          ],
        },
      },
      copyrightText:
        "© 2025 Back To India Admin Auth. All rights reserved.",
    };

    // Render the signup page
    res.render("adminSignup", {
      navbar,
      head,
      formFields,
      footer
    });
  },
};
