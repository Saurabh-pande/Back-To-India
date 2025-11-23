const { text } = require("express");
const helpcenterModel = require("../models/helpcenterModel");

module.exports = {
  getHelpCenterPage: (req, res) => {
      const navbar = {
        logotext: "Back To India",
        links: [
          { text: "Home", href: "/" },
          { text: "Categories", href: "/categories" },
          { text: "Questions", href: "/questions" },
          { text: "Community", href: "/community" },
          { text: "Contact", href: "/contact" }
        ],
      };

      const helpcentersection = {
          heading: "🆘 Help Center",
          className: "category-heading",
          helpsearch: {
            placeholder: "Search for help topics...",
            id: "helpSearchInput",
            button: {
              onclick: "alert('Search feature coming soon!')",
              className: "btn-2",
              text: "Search"
            },
          },
          faqlist: {
            heading: "Frequently Asked Questions",
            faqitem: [
              {
                heading: "📦 How do I ship my belongings to India?",
                description: "We recommend coordinating with reliable movers and preparing all customs documents ahead of time."
              },
              {
                heading: "🛂 What visa documents are required to return?",
                description: "Ensure your passport, OCI cards, and other ID proofs are valid and up-to-date before traveling."
              },
              {
                heading: "🏥 How can I find good healthcare in India?",
                description: "Research hospitals in your destination city and carry all relevant health records."
              },
              {
                heading: "🏠 How to arrange housing after return?",
                description: "Start looking for rentals or purchases early and set up utilities before you arrive."
              },
            ],
          },
          helpcontact: {
            heading: "Need more help?",
            description: "Contact our Support team:",
            description: {
              icon: "fa-solid fa-envelope",
              email: "support@backtoindia.in"
            },
            description: {
              icon: "fa-solid fa-phone",
              mobileno: "+91 12345 67890"
            }
          }
        };

        const footer = {
          copyright: "© 2023 Back To India. All rights reserved.",
          style: "text-align:center;"
        };

        res.render('helpcenter', {
          navbar,
          helpcentersection,
          footer
        });
    },
};