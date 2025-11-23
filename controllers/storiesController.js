const { text } = require("express");
const storiesModel = require("../models/storiesModel");

module.exports = {
  getStoriesPage: (req, res) => {
    const navbar = {
      logotext: "Back To India",
      links: [
        { text: "Home", href: "/" },
        { text: "Questions", href: "/questions" },
        { text: "Community", href: "/community" },
      ],
    };

    const forumheader = {
      heading: "Success Stories",
      description: {
        className: "forum-description",
        text: "Be inspired by those who have successfully transitioned back to India."
      }
    };

    const forumsection = {
      forumpost: {
        postcard: [
          {
            heading: "Rina’s Journey: From Silicon Valley to Bangalore",
            description: "Rina shares her story of moving back after 10 years abroad, the challenges she faced, and how she found a fulfilling job in Bangalore’s tech scene."
          },
          {
            heading: "Sameer’s Startup Success in Mumbai",
            description: "After years overseas, Sameer returned to Mumbai and launched a successful eco-friendly packaging startup. Learn about his entrepreneurial journey and tips."
          },
          {
            heading: "Anil’s Story: Healthcare Career Transition",
            description: "Anil shares his experience shifting back into India’s healthcare system and the mentorship that helped him adapt quickly."
          },
        ]
      },
      postform: {
        heading: "Share Your Story",
        form: [
          {
            type: "text",
            placeholder: "Your Name",
            required: true
          },
          {
            type: "email",
            placeholder: "Your Email",
            required: true
          },
          {
            type: "textarea",
            placeholder: "Tell us about your return journey",
            required: true
          },
          {
            button: {
              text: "Submit Story",
              type: "submit"
            }
          }
        ]
      }
    };
      
    const footer = {
       footerhead: {
        quicklinks: [
          {href: "/home", text: "Home"},
          {href: "/questions", text: "Questions"},
          {href: "/community", text: "ommunity"}
        ],
        contact: [
          {href: "#", text: "Email Us"},
          {href: "#", text: "Support"}
        ],
        visit: [
          {
            heading: "Visit",
            title: "Back To India Project",
            year: "2025"
          },
        ]
       },
         copyright: "© 2025 Back To India Project"
       };

    res.render("stories", {
      navbar,
      forumheader,
      forumsection,
      footer
    });
  }
}