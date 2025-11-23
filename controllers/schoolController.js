const { text } = require("express");
const schoolModel = require("../models/schoolModel");

module.exports = {
  getSchoolPage: (req, res) => {
      const navbar = {
        logotext: "Back To India",
        links: [
          { text: "Home", href: "#home" },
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
        className: "slideshow",
        style: "background-image: url('https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1600&q=80');",
        headercontent: {
          heading: "Schools in India",
          description: "Your guide to top schools, curricula, and admission tips in India."
        }
      };

      const schoolBoards = {
        heading: "Popular School Boards",
        gridcontainer: {
          card: [ 
              {
                name: "CBSE",
                description:
                  "The Central Board of Secondary Education is the most widespread board, known for its comprehensive curriculum."
              },
              {
                name: "ICSE",
                description:
                  "Indian Certificate of Secondary Education emphasizes detailed study and strong English skills."
              },
              {
                name: "State Boards",
                description:
                  "Each state has its own board with focus on local languages and culture alongside academics."
              }
          ]
        }
      };

      const schoolTypes = {
        style: "background-color:#f1f5f8;",
        heading: "Types of Schools",
        gridcontainer: {
          card: [
            {
              title: "Private Schools",
              description: "Often English-medium, these schools offer modern facilities and extracurricular activities."
            },
            {
              title: "Government Schools",
              description: "Publicly funded schools providing affordable education, especially in rural areas."
            },
            {
              title: "International Schools",
              description: "Offer international curricula like IB or Cambridge for globally mobile families."
            }
          ]
      }
    };

      const admissionTips = {
        heading: "Admission Tips",
        gridContainer: {
          card: {
              title: "Start Early",
              description: "Admission can be competitive. Begin the application process at least 6 months ahead."
            },
            card: {
              title: "Documentation",
              description: "Keep birth certificates, address proofs, and previous school records ready."
            },
            card: {
              title: "Visit Schools",
              description: "Attend open houses and meet teachers to understand the environment and facilities."
            }
        }
      };

      const footer = {
        copyrightText: "© 2025 Back To India. All rights reserved.",
      };

        res.render("school", {
        navbar,
        header,
        schoolBoards,
        schoolTypes,
        admissionTips,
        footer
      });
    }
};