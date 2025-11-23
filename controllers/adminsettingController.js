const { text } = require("express");
const adminsettingModel = require("../models/adminsettingModel");

// controllers/adminSettingsController.js
module.exports = {
  getAdminSettingsPage: (req, res) => {
    // Navbar data
    const navbar = {
      logotext: "Back To India - Admin",
      links: [
        { text: "Dashboard", href: "/admin" },
        { text: "Users", href: "/adminmanage" },
        { text: "Questions", href: "/adminquestions" },
        { text: "Categories", href: "/admincategories" },
        { text: "Feedback", href: "/adminfeedback" },
        { text: "Home", href: "/cms" },
        { text: "Logout", href: "/adminlogin" },
      ],
    };

    // Admin Info
    const admin = {
      name: "John Doe",
      role: "Administrator",
      email: "admin@example.com",
      username: "admin",
      phone: "+91 9876543210",
      avatar: "/images/admin-avatar.png",
    };

    // Footer Data
    const footer = {
      footer_head: {
        social_media: {
          heading: "Connect with Us",
          links: [
            { platform: "Instagram", href: "#", iconClass: "fa-brands fa-instagram" },
            { platform: "Facebook", href: "#", iconClass: "fa-brands fa-facebook" },
            { platform: "Twitter", href: "#", iconClass: "fa-brands fa-twitter" },
            { platform: "YouTube", href: "#", iconClass: "fa-brands fa-youtube" },
          ],
        },
        support: {
          heading: "Support",
          links: [
            { text: "Help Center", href: "/html/helpcenter.html" },
            { text: "Terms of Service", href: "/html/termservice.html" },
            { text: "Privacy Policy", href: "/html/privacypolicy.html" },
          ],
        },
        visit: {
          heading: "Admin Office",
          address: [
            "Back To India HQ",
            "New Delhi, India",
            "Mon - Fri: 10am - 6pm",
          ],
        },
      },
      copyrightText:
        "© 2025 Back To India Admin Panel. All rights reserved.",
    };

    // Settings Sections (optional, can be used for dynamic rendering)
    const settingsSections = [
      {
        title: "General Settings",
        formFields: [
          { label: "Website Name", type: "text", value: "Back To India" },
          { label: "Website Logo", type: "file" },
          { label: "Theme", type: "select", options: ["Default (Light)", "Dark Mode", "Blue Theme"], selected: "Default (Light)" }
        ],
        submitBtn: { text: "Save Changes", className: "btn-primary" },
      },
      {
        title: "Notification Settings",
        checkboxes: [
          { label: "Email Notifications", checked: true },
          { label: "Push Notifications", checked: false },
          { label: "User Signup Alerts", checked: true },
          { label: "Weekly Reports", checked: false }
        ],
        submitBtn: { text: "Update Notifications", className: "btn-success" },
      },
      {
        title: "Account Settings",
        formFields: [
          { label: "Change Username", type: "text", value: "admin" },
          { label: "Change Email", type: "email", value: "admin@example.com" },
          { label: "Delete Account", type: "button", btnText: "Delete My Account", btnClass: "btn-danger btn-sm" }
        ],
        submitBtn: { text: "Save Account Settings", className: "btn-warning" },
      }
    ];

    // Render the admin settings page
    res.render("adminSettings", {
      navbar,
      admin,
      footer,
      settingsSections
    });
  },
};
