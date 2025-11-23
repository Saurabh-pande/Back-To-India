const { text } = require("express");
const taxModel = require("../models/taxModel");

module.exports = {
  getTaxPage: (req, res) => {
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
          style: "background-image: url('https://images.unsplash.com/photo-1554224154-22dec7ec8818?auto=format&fit=crop&w=1600&q=80');"
        },
        {
          heading: "Taxation in India",
          description: "Understand Indian tax laws, filing processes, and benefits for NRIs."
        }
      ];

      const taxservices = {
        heading: "Tax Services",
        description: "Details on income tax slabs, exemptions, and filing deadlines in India.",
        gridcontainer: {
          card: [
            {
              heading: "Income Tax",
              description: "Details on income tax slabs, exemptions, and filing deadlines in India."
            },
            {
              heading: "GST (Goods & Services Tax)",
              description: "Learn about GST registration, rates, and compliance for businesses."
            },
            {
              heading: "Tax Filing for NRIs",
              description: "Guidance on filing income tax returns, Double Tax Avoidance Agreements (DTAA), and documentation."
            },
            {
              heading: "Tax Benefits & Deductions",
              description: "Explore deductions under sections like 80C, 80D, and other tax-saving investments."
            },
            {
              heading: "Property Tax",
              description: "Information on property tax calculation and payment for homeowners and landlords."
            },
            {
              heading: "Tax Consultancy",
              description: "Find certified tax consultants and services to assist with compliance and planning."
            }
          ]
        }
      };

      const typesoftaxes = {
        style: "background-color:#f1f5f8;",
        heading: "Types of Taxes in India",
        gridcontainer: {
          card: [
            {
              heading: "Direct Taxes",
              description: "Taxes levied directly on income, profits, and capital gains."
            },
            {
              heading: "Indirect Taxes",
              description: "Taxes on goods and services including GST, customs duties, and excise."
            }
          ]
        }
      };

      const askedquestions = {
        style: "background-color:#f1f5f8;",
        heading: "Frequently Asked Questions",
        questions: [
          {
            question: "How do NRIs file income tax in India?",
            answer: "NRIs can file returns online using their PAN card and comply with DTAA treaties."
          },
          {
            question: "What documents are needed for tax filing?",
            answer: "PAN card, Aadhaar, bank statements, Form 16/16A, and investment proofs are commonly required."
          },
          {
            question: "Is GST applicable for small businesses?",
            answer: "Businesses exceeding a turnover threshold must register for GST and comply accordingly."
          }
        ]
      };

      const footer = {
        copyright: "&copy; 2025 Back To India. All rights reserved."
      };

      res.render('tax', {
        navbar,
        header,
        taxservices,
        typesoftaxes,
        askedquestions,
        footer
      });
  }
}