const { text } = require("express");
const joincommunityModel = require("../models/joincommunityModel");

module.exports = {
  getJoincommunityPage: (req, res) => {
    const navbar = {
      logotext: "Back To India",
      links: [
        { text: "Home", href: "/" },
        { text: "Category", href: "/category" },
        { text: "Questions", href: "/questions" },
        { text: "Community", href: "/community" },
        { text: "Contact", href: "/contact" }
      ],
    };

    const header = {
      className: "slideshow",
      headercontent: {
        heading: "Join Our Community",
        description: "Collaborate, connect & grow with others returning to India"
      }
    };

    const infosection = {
      heading: "Become a Member",
      description: {
        style: "margin-bottom: 2rem;",
          description: "Fill out this short form to join the Back To India community. You'll be redirected to join our official group after submitting!"
        },
        form: {
          id: "communityForm",
          style: "max-width: 600px; margin: auto;",
          fields: [
            { placeholder: "Full Name", id: "name", type: "text", style: "width: 100%; padding: 12px; margin-bottom: 15px; border-radius: 8px; border: 1px solid #ccc;", required: true },
            { placeholder: "Email Address", id: "email", type: "email", style: "width: 100%; padding: 12px; margin-bottom: 15px; border-radius: 8px; border: 1px solid #ccc;", required: true },
            { placeholder: "City you're returning to", id: "city", type: "text", style: "width: 100%; padding: 12px; margin-bottom: 15px; border-radius: 8px; border: 1px solid #ccc;", required: true },
            { placeholder: "Tell us why you're joining...", id: "reason", type: "textarea", style: "width: 100%; padding: 12px; height: 100px; margin-bottom: 20px; border-radius: 8px; border: 1px solid #ccc;", required: true },
            { 
              button: {
                text: "Join Community",
                className: "btn-2",
                type: "submit",
                style: "background-color: #3d2b1f; color: #fff; padding: 12px 25px; border: none; border-radius: 8px; cursor: pointer;"
              }
            }
          ]
        }
      };

      const footer = {
        copyrightText: "© 2025 Back To India. All rights reserved.",
      };

      res.render('joincommunity', {
        navbar,
        header,
        infosection,
        footer
      });
  }
}