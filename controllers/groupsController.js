const { text } = require("express");
const groupsModel = require("../models/groupsModel");

module.exports = {
  getGroupsPage: (req, res) => {
      const navbar = {
        logotext: "Back To India",
        links: [
          { text: "Home", href: "/html/home.html" },
          { text: "Questions", href: "/html/questions.html" },
          { text: "Community", href: "/html/community.html" },
        ],
      };

      const forumheader = {
        heading: "City Groups",
        description: "Connect with returnees in your city and share local tips."
      };

      const forumsection = {
        forumposts: {
          postcard: [
            {
              heading: "Bangalore Returnees Meetup",
              description: "Join the monthly meetups for Bangalore-based families returning from abroad. Exchange ideas, attend workshops, and build your local support network.",
              postmeta: {
                text: "Organizer: Rohan | Next meetup: Aug 15, 2025",
                button: {
                  className: "post-action",
                  text: "Join Group"
                }
              },  
            },
            {
              heading: "Delhi NCR Networking Circle",
              description: "Stay updated with events and discussions for Delhi returnees. Share insights on housing, schools, and job opportunities in the NCR region.",
              postmeta: {
                text: "Organizer: Anjali | Next event: Aug 22, 2025",
                button: {
                  className: "post-action",
                  text: "Join Group"
                }
              }
            },
            {
              heading: "Mumbai Community Hub",
              description: "A vibrant group for Mumbai returnees to collaborate, share success stories, and arrange cultural activities.",
              postmeta: {
                text: "Organizer: Sameer | Next gathering: Aug 30, 2025",
                button: {
                  className: "post-action",
                  text: "Join Group"
                }
              }
            },
            {
              heading: "Hyderabad Returnees Circle",
              description: "Focused on local opportunities, schooling advice, and community integration for Hyderabad returnees.",
              postmeta: {
                text: "Organizer: Priya | Next meetup: Sep 5, 2025",
                button: {
                  className: "post-action",
                  text: "Join Group"
                }
              }
            }
          ],
        },
        postsection: {
          heading: "Start Your Own City Group",
          form: [
            { type: "text", placeholder: "Your Name", required: true },
            { type: "email", placeholder: "Your Email", required: true },
            { type: "text", placeholder: "City Name", required: true },
            { type: "textarea", placeholder: " Describe your group idea", required: true }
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
       res.render('groups', {
         navbar,
         forumheader,
         forumsection,
         footer
       });
  },
};