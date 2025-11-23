const { text } = require("express");
const mapModel = require("../models/mapModel");

module.exports = {
  getMapPage: (req, res) => {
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
        style: "background-image: url('');",
        headercontent: {
          heading: "Explore Locations",
          description: "Find key places to help you settle in India."
        }
      };

      const infosection = {
        heading: "Our Location Map",
        mapcontainer: {
          imgSrc: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d387190.2799147342!2d77.49281537463508!3d28.535516360313334!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d19c27a82e1df%3A0x70d72dcded6c8920!2sNoida%2C%20Uttar%20Pradesh%2C%20India!5e0!3m2!1sen!2sus!4v1688652345624!5m2!1sen!2sus",
          width: "100%",
          height: "450",
          style: "border:0;",
          allowfullscreen: "",
          loading: "lazy",
          referrerpolicy: "no-referrer-when-downgrade"
        }
      };

      const footer = {
        copyrightText: "© 2025 Back To India. All rights reserved.",
      };

      res.render('map', {
        navbar,
        header,
        infosection,
        footer
      });
  }
}