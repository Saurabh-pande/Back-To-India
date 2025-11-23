const { text } = require("express");
const hillsModel = require("../models/hillsModel");

module.exports = {
  getHillsPage: (req, res) => {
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
          style: "background-image: url('images/photo-1506744038136-46273834b3fb.jpeg');"
        },
        {
          className: "header-content",
          heading: "Explore the Hills of India",
          description: "Discover serene hill stations, trekking spots, and nature escapes."
        }
      ];

      const populardestination = {
        heading: "Popular Hill Destinations",
        gridcontainer: {
          card: [
            {
              heading: "Manali, Himachal Pradesh",
              description: "A beautiful town surrounded by snow-capped mountains, popular for adventure and tranquility."
            },
            {
              heading: "Darjeeling, West Bengal",
              description: "Famous for its tea gardens and panoramic views of the Himalayas, including Mount Kanchenjunga."
            },
            {
              heading: "Shimla, Himachal Pradesh",
              description: "Once the summer capital of British India, Shimla offers colonial charm and cool mountain air."
            },
            {
              heading: "Ooty, Tamil Nadu",
              description: "A hill station known for its botanical gardens, rolling hills, and pleasant weather year-round."
            },
            {
              heading: "Munnar, Kerala",
              description: "Famous for its lush tea plantations and misty hills in the Western Ghats."
            },
            {
              heading: "Coorg, Karnataka",
              description: "A serene region known as the Scotland of India, rich in coffee plantations and waterfalls."
            }
          ]
        }
      };

      const traveltips = {
        style: "background-color:#f1f5f8;",
        heading: "Travel Tips for Hills",
        gridcontainer: {
          card: [
            {
              heading: "Best Time to Visit",
              description: "Spring and autumn months offer the best weather, avoiding monsoon and extreme cold."
            },
            {
              heading: "Health Precautions",
              description: "Stay hydrated, carry warm clothing, and be cautious of altitude sickness in higher hills."
            },
            {
              heading: "Local Culture",
              description: "Respect local traditions and support sustainable tourism to preserve natural beauty."
            }
          ]
        }
      };

      const footer = {
        copyright: "© 2023 Back To India. All rights reserved.",
      };

      res.render('hills', {
        navbar,
        header,
        populardestination,
        traveltips,
        footer
      });
  },
};