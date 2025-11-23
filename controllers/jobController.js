const { text } = require("express");
const jobModel = require("../models/jobModel");

module.exports = {
  getJobPage: (req, res) => {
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
        style: "background-image: url('https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80');",
        headercontent: {
          heading: "Jobs in India",
          description: "Explore career opportunities, job sectors, and tips to find your ideal job."
        }
      };

      const jobsector = {
        heading: "Top Job Sectors",
        gridcontainer: {
          card: [
            {
              heading: "Information Technology",
              description: "India’s booming IT industry offers opportunities in software development, IT services, and startups."
            },
            {
              heading: "Healthcare",
              description: "Hospitals, clinics, and pharmaceutical companies need doctors, nurses, and researchers."
            },
            {
              heading: "Education",
              description: "Teaching jobs in schools, colleges, and training institutes are growing rapidly."
            },
            {
              heading: "Manufacturing",
              description: "India’s industrial sector hires in engineering, production, and quality control roles."
            }
          ]
        }
      };

      const jobsearch = {
        style: "background-color:#f1f5f8;",
        heading: "Job Search Tips",
        gridcontainer: {
          card: [
            {
              heading: " Prepare a Strong Resume",
              description: "Highlight your skills and experiences clearly tailored for Indian job markets."
            },
            {
              heading: "Networking",
              description: "Use LinkedIn and local job fairs to connect with recruiters and professionals."
            },
            {
              heading: "Skill Development",
              description: "Enroll in courses and certifications that are in demand."
            }
          ]
        }
      };

      const infosection = {
        heading: "Work Culture in India",
        gridcontainer: {
          card: [
            {
              heading: "Teamwork",
              description: "Collaboration and strong interpersonal skills are highly valued."
            },
            {
              heading: "Work Hours",
              description: "Typically 9 AM to 6 PM, with some variation depending on industry."
            },
            {
              heading: "Festivals & Holidays",
              description: "Expect holidays based on regional and religious calendars."
            }
          ]
        }
      };

      const footer = {
        copyrightText: "© 2025 Back To India. All rights reserved.",
      };

      res.render('job', {
        navbar,
        header,
        jobsector,
        jobsearch,
        footer
      });
  }
}