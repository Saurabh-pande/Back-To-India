const { text } = require("express");
const communityModel = require("../models/communityModel");

module.exports = {
  getCommunityPage: (req, res) => {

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

      const head = {
        className: "heading",
        heading: "👥 Join the Community"
      };

      const communitysection = {
          className: "community-description",
          text: "Connect with returnees, ask questions, and share your experience.",
          cards: [
            {
              className: "community-card",
              icon: "fa-solid fa-comments",
              heading: "Discussion Forums",
              text: "Ask questions, share tips, and support each other in returning home.",
              button: {
                link: "/forum",
                className: "btn-2",
                text: "Join Forum"
              }
            },
            {
              className: "community-card",
              icon: "fa-solid fa-people-group",
              heading: "City Groups",
              text: "Find people returning to your city. Share local info and meet up!",
              button: {
                link: "/groups",
                className: "btn-2",
                text: "Explore Groups"
              }
            },
            {
              className: "community-card",
              icon: "fa-solid fa-handshake",
              heading: "Mentorship",
              text: "Get matched with someone who has already moved back successfully.",
              button: {
                link: "/mentorship",
                className: "btn-2",
                text: "Get a Mentor"
              }
            },
            {
              className: "community-card",
              icon: "fa-solid fa-lightbulb",
              heading: "Success Stories",
              text: "Be inspired by people who’ve successfully transitioned back to India.",
              button: {
                link: "/stories",
                className: "btn-2",
                text: "Read Stories"
              }
            },
          ],
        };

        const footer = {
          footer_head: {
            social_media: {
              heading: "Subscribe",
            links: [
              {
                platform: "Instagram",
                href: "#",
                iconClass: "fa-brands fa-instagram",
              },
              {
                platform: "Facebook",
                href: "#",
                iconClass: "fa-brands fa-square-facebook",
              },
              {
                platform: "Youtube",
                href: "#",
                iconClass: "fa-brands fa-square-youtube",
              },
              {
                platform: "Twitter",
                href: "#",
                iconClass: "fa-brands fa-twitter",
              },
            ],
          },
          support: {
            heading: "Support",
            links: [
              {
                text: "Help Center",
                href: "/html/helpcenter.html"
              },
              {
                text: "Terms of Service",
                href: "/html/termservice.html"
              },
              {
                text: "Privacy Policy",
                href: "/html/privacypolicy.html"
              },
            ],
          },
          visit: {
            heading: "Visit Us",
            address: [
              "Back To India HQ",
              "New Delhi, India",
              "Mon - Fri: 10am - 6pm",
            ],
          },
        },
        copyrightText: "© 2025 Back To India. All rights reserved.",
      };

      res.render("community", {
        navbar,
        head,
        communitysection,
        footer
      });
  },
};