// controllers/adminManageController.js
const { text } = require("express");

module.exports = {
  getAdminManagePage: (req, res) => {
    // Navbar data
    const navbar = {
      logotext: "Back To India Admin",
      links: [
        { text: "Dashboard", href: "/admin/dashboard" },
        { text: "Manage Users", href: "/admin/users" },
        { text: "Manage Categories", href: "/admin/categories" },
        { text: "Manage Posts", href: "/admin/posts" },
        { text: "Settings", href: "/admin/settings" },
        { text: "Logout", href: "/admin/logout" }
      ],
    };

    // Page Heading
    const head = {
      heading: "Admin Management Panel",
      className: "admin-heading"
    };

    // Cards / Sections for managing
    const managementSections = [
      {
        icon: "fa-solid fa-users",
        title: "Manage Users",
        description: "View, edit, or remove users from the platform. Ensure the community stays safe and active.",
        link: "/admin/users",
        className: "manage-card",
        style: "background:#f8f9fa; padding:1rem; border-radius:12px;"
      },
      {
        icon: "fa-solid fa-layer-group",
        title: "Manage Categories",
        description: "Create, edit, and organize categories to help users explore content easily.",
        link: "/admin/categories",
        className: "manage-card",
        style: "background:#fff3cd; padding:1rem; border-radius:12px;"
      },
      {
        icon: "fa-solid fa-file-alt",
        title: "Manage Posts",
        description: "Moderate user posts, approve helpful content, and remove inappropriate material.",
        link: "/admin/posts",
        className: "manage-card",
        style: "background:#d1ecf1; padding:1rem; border-radius:12px;"
      },
      {
        icon: "fa-solid fa-cogs",
        title: "Settings",
        description: "Update platform settings, admin profiles, and configure system preferences.",
        link: "/admin/settings",
        className: "manage-card",
        style: "background:#e2e3e5; padding:1rem; border-radius:12px;"
      }
    ];

    // Quick Stats (Optional Dashboard Info)
    const stats = [
      { icon: "fa-solid fa-user", label: "Total Users", value: "2,543" },
      { icon: "fa-solid fa-clipboard", label: "Total Posts", value: "1,028" },
      { icon: "fa-solid fa-layer-group", label: "Categories", value: "12" },
      { icon: "fa-solid fa-comments", label: "Pending Questions", value: "45" }
    ];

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

    // Render the admin management page
    res.render("adminManage", {
      navbar,
      head,
      managementSections,
      stats,
      footer
    });
  },
};
