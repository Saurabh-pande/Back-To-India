const { text } = require("express");
const healthModel = require("../models/healthModel");

module.exports = {
  getHealthPage: (req, res) => {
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
        headercontent: {
          heading: "Healthcare in India",
          description: "Discover top hospitals, clinics, and insurance options as you plan your move."
        }
      };

      const healthcareservices = {
        heading: "Healthcare Services",
        gridcontainer: {
          card: [
            {
              heading: "Top Hospitals",
              description: "Find NABH-accredited hospitals across India offering world-class medical care."
            },
            {
              heading: "Health Insurance",
              description: "Compare leading health insurance providers and learn about NRI eligibility."
            },
            {
              heading: "Emergency Services",
              description: "Emergency contact info and ambulance services in major Indian cities."
            },
            {
              heading: "Telemedicine",
              description: "Access virtual consultations with doctors from anywhere using leading platforms."
            },
            {
              heading: "Diagnostic Services",
              description: "Book blood tests, imaging scans, and health checkups at trusted labs."
            },
            {
              heading: "Pharmacies",
              description: "Find 24x7 pharmacies and online medicine delivery services in India."
            }
          ],
        }
      };

      const types = {
        style: "background-color:#f1f5f8;",
        heading: "Types of Healthcare in India",
        gridcontainer: {
          card: [
            {
              heading: "Public Healthcare",
              description: "Government-run hospitals and clinics offer free or low-cost services, especially in rural areas."
            },
            {
              heading: "Private Healthcare",
              description: "Private hospitals provide faster access and specialized treatments, often preferred by NRIs."
            }
          ]
        }
      };

      const askedquestions = {
        style: "background-color:#f1f5f8;",
        heading: "Frequently Asked Questions",
        gridcontainer: {
          card: [
            {
              heading: "Do NRIs qualify for Indian health insurance?",
              description: "Yes, many insurers offer NRI-specific plans. Documentation and stay duration may be required."
            },
            {
              heading: "Is healthcare affordable in India?",
              description: "Compared to western countries, healthcare is significantly more affordable, especially in the private sector."
            },
            {
              heading: "Can I use Indian telemedicine apps from abroad?",
              description: "Yes, most apps allow overseas consultations, but prescriptions may be restricted by country law."
            }
          ]
        }
      };

      const footer = {
        copyright: "© 2025 Back To India. All rights reserved.",
      };

      res.render('health', {
        navbar,
        header,
        healthcareservices,
        types,
        askedquestions,
        footer
      });
  },
};