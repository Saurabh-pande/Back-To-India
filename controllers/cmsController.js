const { text } = require("express");
const cmsModel = require("../models/cmsModel");

// controllers/cmsController.js

module.exports = {
  getCmsPage: (req, res) => {
    // Navbar
    const navbar = {
      brand: "Back To India - Admin",
      user: {
        name: "Admin",
        icon: "fa-solid fa-user-shield",
        menu: [
          { text: "Profile", href: "/profile", icon: "fa fa-user" },
          { text: "Settings", href: "/settings", icon: "fa fa-cog" },
          { divider: true },
          { text: "Logout", href: "/login", icon: "fa fa-sign-out-alt" },
        ],
      },
    };

    // Sidebar
    const sidebar = [
      { text: "Dashboard", href: "/admin", icon: "fa-solid fa-gauge" },
      { text: "Users", href: "/adminmanage", icon: "fa-solid fa-users" },
      { text: "Questions", href: "/adminquestions", icon: "fa-solid fa-question" },
      { text: "Categories", href: "/admincategories", icon: "fa-solid fa-tags" },
      { text: "Feedback", href: "/adminfeedback", icon: "fa-solid fa-comments" },
      { text: "Home", href: "/cms", icon: "fa-solid fa-house", active: true },
      { text: "Logout", href: "/login", icon: "fa-solid fa-right-from-bracket" },
    ];

    // Hero Section
    const hero = {
      heading: "BACK TO",
      subheading: "Reconnect, Rebuild, Rediscover",
      typedWords: ["India", "Bharat", "Hindustan"],
    };

    // Hero Images
    const heroImages = [
      { src: "/images/Taj_Mahal_(Edited).jpeg", alt: "Taj Mahal" },
      {
        src: "/images/india-in-pictures-beautiful-places-to-photograph-gateway-of-india-mumbai.jpg",
        alt: "Gateway of India",
      },
      {
        src: "/images/india-in-pictures-beautiful-places-to-photograph-the-ganges-river-varanasi.jpg",
        alt: "Ganges Varanasi",
      },
    ];

    // Categories
    const categories = [
      { id: 1, img: "/images/WhatsApp Image 2025-07-28 at 12.13.32_2f0c5e83.jpg", text: "Jobs" },
      { id: 2, img: "/images/images.jpeg", text: "Kids School" },
      { id: 3, img: "/images/stethescope.jpeg", text: "Health Care" },
      { id: 4, img: "/images/images (1).jpeg", text: "Tax" },
      { id: 5, img: "/images/housing.webp", text: "Housing" },
      { id: 6, img: "/images/1430100469-122_india1AD (1).jpg", text: "Our Map" },
      { id: 7, img: "/images/photo-1750688650017-c3090567942f.avif", text: "Hills" },
      { id: 8, img: "/images/graduation.png", text: "Higher Education" },
    ];

    // Questions Section
    const questions = [
      { id: "Q001", title: "How to apply for Indian visa?", category: "Travel", status: "Published" },
      { id: "Q002", title: "Best schools in Bangalore?", category: "Education", status: "Pending" },
      { id: "Q003", title: "Jobs in India after studies?", category: "Jobs", status: "Rejected" },
    ];

    // Checklist Section
    const checklist = [
      "Research visa and immigration rules",
      "Plan your housing and schooling",
      "Find jobs before relocation",
      "Check healthcare facilities",
      "Prepare finances and taxes",
    ];

    // Footer
    const footer = {
      text: "Developed By Nyxora Technology Pvt. Ltd",
    };

    res.render("cms", {
      navbar,
      sidebar,
      hero,
      heroImages,
      categories,
      questions,
      checklist,
      footer,
    });
  },
};
