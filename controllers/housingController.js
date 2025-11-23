const { text } = require("express");
const housingModel = require("../models/housingModel");

module.exports = {
  getHousingPage: (req, res) => {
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
        style: "background-image: url('villas-img-hns1.jpg');",
        headercontent: {
          heading: "Housing in India",
          description: "Find apartments, rental tips, and buying guides to help you settle comfortably."
        }
      };

      const housingoptions = {
        heading: "Housing Options",
        gridcontainer: {
          card: [
            {
              heading: "Apartments",
              description: "Modern flats in urban areas with amenities and security."
            },
            {
              heading: "Independent Houses",
              description: "Standalone homes, often preferred for privacy and space."
            },
            {
              heading: "PG & Hostels",
              description: "Affordable shared accommodations for students and young professionals."
            },
            {
              heading: "Villas",
              description: "Luxury housing options with premium facilities in gated communities."
            }
          ]
        }
      };

      const rentalandbuyingTips = {
        style: "background-color:#f1f5f8;",
        heading: "Rental & Buying Tips",
        gridcontainer: {
          card: [
            {
              heading: "Rental Agreements",
              description: "Understand your lease terms and legal rights as a tenant."
            },
            {
              heading: "Price Negotiation",
              description: "Tips to negotiate rent and purchase prices effectively."
            },
            {
              heading: "Localities",
              description: "Choose neighborhoods based on safety, amenities, and commute."
            }
          ]
        }
      };

      const utilitysetup = {
        heading: "Utility Setup",
        gridcontainer: {
          card: [
            {
              heading: "Electricity & Water",
              description: "How to set up essential utilities in your new home."
            },
            {
              heading: "Internet & Cable",
              description: "Reliable service providers and installation guides."
            },
            {
              heading: "Maintenance",
              description: "Regular upkeep and finding trustworthy help."
            }
          ]
        }
      };

      const footer = {
        copyrightText: "© 2025 Back To India. All rights reserved.",
      };

      res.render('housing', {
        navbar,
        header,
        housingoptions,
        rentalandbuyingTips,
        utilitysetup,
        footer
      });
  }
}