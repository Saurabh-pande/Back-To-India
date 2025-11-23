const { text } = require("express");
const educationModel = require("../models/educationModel");

module.exports = {
  getEducationPage: (req, res) => {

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

      const header = [
        {
          className: "slideshow",
          style: "background-image: url('photo-1526779259212-939e64788e3c.jpeg');"
        },
        {
          className: "header-content",
          heading: "Higher Education in India",
          text: "Explore top universities, courses, and opportunities for your academic journey."
        }
      ];

      const mainsection = {
        className: "info-section",
        heading: "Top Universities & Institutes",
        gridcontainer: {
          card: [
            {
              heading: "Indian Institutes of Technology (IITs)",
              description: "Premier engineering institutes in India known for their rigorous admission process and high academic standards."
            },
            {
              heading: "Indian Institutes of Management (IIMs)",
              description: "Leading business schools offering MBA and executive programs."
            },
            {
              heading: "Universities",
              description: "Wide range of universities offering courses in arts, science, commerce, and more."
            },
            {
              heading: "Medical Colleges",
              description: "Top medical colleges for MBBS, nursing, and allied health studies."
            },
            {
              heading: "Research Institutes",
              description: "Institutes specializing in advanced research across various disciplines."
            },
            {
              heading: "Distance & Online Education",
              description: "Flexible study options through recognized distance learning programs."
            }
          ],
        },
      };

      const admissiontips = {
        heading: "Admission & Application Tips",
        gridcontainer: {
          card: [
            {
              heading: "Entrance Exams",
              description: "Prepare for national and state-level exams like JEE, NEET, and more."
            },
            {
              heading: "Application Process",
              description: "Keep track of deadlines, required documents, and eligibility criteria."
            },
            {
              heading: "Scholarships",
              description: "Explore scholarship options for meritorious and economically disadvantaged students."
            },
          ],
        },
      };

      const infosection = {
        heading: "Frequently Asked Questions",
        gridcontainer: {
          card: [
            {
              heading: "Can NRIs apply to Indian universities?",
              description: "Yes, many universities have NRI quotas and special admission processes."
            },
            {
              heading: "Are degrees from Indian universities recognized globally?",
              description: "Top universities have global recognition; check accreditation for specific courses."
            },
            {
              heading: "What is the medium of instructions?",
              description: "Most higher education courses are taught in English."
            }
          ],
        },
      };

      res.render("education", {
        navbar,
        header,
        mainsection,
        admissiontips,
        infosection
      });
  },
};