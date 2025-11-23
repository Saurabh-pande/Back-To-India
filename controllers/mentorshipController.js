const { text } = require("express");
const mentorshipModel = require("../models/mentorshipModel");

module.exports = {
  getMentorshipPage: (req, res) => {
      const navbar= {
        logotext: "Back To India",
        links: [
          { text: "Home", href: "/" },
          { text: "Questions", href: "/questions" },
          { text: "Community", href: "/community" },
        ],
      };

      const header= {
        className: "forum-header",
        heading: "Mentorship Program",
        description: {
          className: "forum-description",
          text: "Get guidance from experienced returnees to ease your transition back to India."
        }
      };

      const forumsection= {
        forumpost: {
          postcard: [
            {
              heading: "Why Mentorship Matters",
              description: "Mentors provide valuable advice on settling in, navigating local systems, and career planning after your return."
            },
            {
              heading: "Meet Our Mentors",
              unorderedlist: {
                list: {
                  items: [
                    {
                      name: "Anita S.",
                      description: "Successfully relocated to Delhi with family, expert in school admissions and housing."
                    },
                    {
                      name: "Vikram P.",
                      description: "IT professional back in Bangalore, specializes in job search strategies."
                    },
                    {
                      name: "Meera K.",
                      description: "Healthcare expert in Mumbai, helps with healthcare system navigation."
                    },
                    {
                      name: "Rohan T.",
                      description: "Experienced in entrepreneurship and small business setup in Hyderabad."
                    }
                  ]
                }
              }
            },
            {
              heading: "How to Get a Mentor",
              description: "Fill out the mentorship request form below. We will match you with the best mentor based on your location and needs."
            }
          ],
          postforum: {
            heading: "Request a Mentor",
            form: [
              { type: "text", placeholder: "Your Name", required: true },
              { type: "email", placeholder: "Your Email", required: true },
              { type: "text", placeholder: "City you are moving to", required: true },
              { type: "textarea", placeholder: "Tell us about your mentorship needs", required: true },
              { button: {
                text: "Request Mentor",
                type: "submit"
              }}
            ]
          }
        }
      };

      const footer = {
        footer_head: {
            quicklinks: [
              { text: "Home", href: "/" },
              { text: "Questions", href: "/questions" },
              { text: "Community", href: "/community" }
            ],
          },
          contact: [
            {
              type: "Email",
              href: "#"
            },
            {
              type: "Support",
              href: "#"
            }
          ],
          visit: {
            heading: "Visit",
            projectName: "Back To India Project",
            year: "2025"
          },
        };

        res.render('mentorship', {
          navbar,
          header,
          forumsection,
          footer
        });
      }
}