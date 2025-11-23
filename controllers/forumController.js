const { text } = require("express");
const forumModel = require("../models/forumModel");

module.exports = {
  getForumPage: (req, res) => {

      const navbar = {
        logotext: "Back To India",
        links: [
          { text: "Home", href: "/html/home.html" },
          { text: "Questions", href: "/html/questions.html" },
          { text: "Community", href: "/html/community.html" },
        ],
      };

      const header = {
        heading: "Community Forum",
        forumdescription: "Join the conversation with fellow returnees."
      };

      const forumsection = {
        forumposts: {
          postcard: [
           {
            heading: "Best packers and movers for shifting back to Bangalore?",
            description: "Looking for reliable and cost-effective packers. Suggestions?",
            postmeta: {
              text: "Posted by Ankit | 2 days ago"
            },
            button: {
              className: "post-action",
              text: "Reply"
            }
          },
          {
            heading: "School admission process for kids returning from the US",
            text: "Which boards are easier to transition into from US schools?",
            postmeta: {
              text: "Posted by Riya | 5 days ago",
            },
            button: {
              className: "post-action",
              text: "Reply"
            }
          },
          {
            heading: "How to open NRE/NRO accounts before moving back?",
            text: "Which bank provides the best services online?",
            postmeta: {
              text: "Posted by Karthik | 1 week ago",
            },
            button: {
              className: "post-action",
              text: "Reply"
            }
          }
        ],

        postform: {
          header: "Post Your Question",
          formcontent: [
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
            placeholder: "Your Question",
            required: true
          },
          {
            button: {
              type: "submit",
              text: "Post"
            }
          }
          ],
        },
      },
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

       res.render("forum", {
         navbar,
         header,
         forumsection,
         footer
       });
  },
};