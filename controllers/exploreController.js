const { text } = require("express");
const exploreModel = require("../models/exploreModel");

module.exports = {
  getExplorePPage: (req, res) => {

      const navbar = {
        logotext: "Back To India",
        links: [
          { text: "Home", href: "/html/home.html" },
          {
            text: "Categories", href: "/html/categories.html",
            dropdown: [
              { text: "Jobs", href: "/html/job.html" },
              { text: "Schools", href: "/html/school.html" },
              { text: "Housing", href: "/html/housing.html" },
              { text: "Tax", href: "/html/tax.html" },
              { text: "Housing", href: "/html/housing.html" },
              { text: "Map", href: "/html/map.html" },
              { text: "Hills", href: "/html/hills.html" },
              { text: "Higher Education", href: "/html/education.html" }
            ]
          },
          { text: "Questions", href: "/html/questions.html" },
          { text: "Community", href: "/html/community.html" },
          { text: "Contact", href: "/html/contact.html" }
        ],
      };

      const header = {
        overlay: {
          heading: "Explore Opportunities in India",
          description: "Jobs, Housing, Schools, Health & More"
        },
      };

      const exploresection = {
        heading: "Start Exploring",
        gridcontainer: {
          card: [
            {
              link: "/job",
              imgSrc: "WhatsApp Image 2025-07-28 at 12.13.32_2f0c5e83.jpg",
              imgAlt: "jobs",
              text: "Jobs"
            },
            {
              link: "/housing",
              imgSrc: "housing.webp",
              imgAlt: "housing",
              text: "Housing"
            },
            {
              link: "/school",
              imgSrc: "images.jpeg",
              imgAlt: "school",
              text: "Schools"
            },
            {
              link: "/health",
              imgSrc: "stethescope.jpeg",
              imgAlt: "healthcare",
              text: "Healthcare"
            },
            {
              link: "/map",
              imgSrc: "1430100469-122_india1AD (1).jpg",
              imgAlt: "our map",
              text: "Our Map"
            },
            {
              link: "/hills",
              imgSrc: "photo-1750688650017-c3090567942f.avif",
              imgAlt: "hills",
              text: "Hills" 
            },
            {
              link: "/education",
              imgSrc: "education.png",
              imgAlt: "education",
              text: "Higher Education"
            }
          ],
        },
      };

      const footer = {
        copyrightText: "© 2025 Back To India. All rights reserved.",
      };

      res.render("explore", {
        navbar,
        header,
        exploresection,
        footer
      });
    },
  };