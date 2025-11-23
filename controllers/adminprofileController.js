const { text } = require("express");
const adminprofileModel = require("../models/adminprofileModel ");

// controllers/adminprofileController.js

module.exports = {
  getAdminProfilePage: (req, res) => {
    // Navbar data
    const navbar = {
      logotext: "Back To India Admin",
      links: [
        { text: "Dashboard", href: "/admin" },
        { text: "Users", href: "/adminmanage" },
        { text: "Questions", href: "/adminquestions" },
        { text: "Categories", href: "/admincategories" },
        { text: "Feedback", href: "/adminfeedback" },
        { text: "Home CMS", href: "/cms" },
        { text: "Logout", href: "/adminlogin" }
      ],
    };

    // Admin Info
    const admin = {
      name: "John Doe",
      email: "admin@example.com",
      phone: "+91 9876543210",
      role: "Administrator",
      avatar: "/images/admin-avatar.png"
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
            { text: "Help Center", href: "/helpcenter" },
            { text: "Terms of Service", href: "/termservice" },
            { text: "Privacy Policy", href: "/privacypolicy" },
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

    // Render the admin profile page
    res.render("adminProfile", {
      navbar,
      admin,
      footer
    });
  },
};
