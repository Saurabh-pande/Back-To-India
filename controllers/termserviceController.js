const { text } = require("express");
const termserviceModel = require("../models/termserviceModel");

module.exports = {
  getTremservicesPage: (req, res) => {
    const navbar = {
        logotext: "Back To India",
        links: [
          { text: "Home", href: "/" },
          { text: "Categories", href: "/categories" },
          { text: "Questions", href: "/questions" },
          { text: "Community", href: "/community" },
          { text: "Contact", href: "/contact" }
        ],
      };

      const termsection = {
        headingclassName: "category-heading",
        heading: "📜 Terms of Service",
        termscontent: {
          effectivedate: "July 30, 2025",
          content: [
            {
              heading: "1. Acceptance of Terms",
              text: "By accessing or using the Back To India website, you agree to comply with and be bound by these Terms of Service."
            },
            {
              heading: "2. Changes to Terms",
              text: "We reserve the right to update these terms at any time. Continued use of the site after changes means you accept the updated terms."
            },
            {
              heading: "3. User Responsibilities",
              text: "You are responsible for your use of the site, including content you submit and your interactions with others."
            },
            {
              heading: "4. Intellectual Property",
              text: "All content on this site including text, design, graphics, and logos are property of Back To India unless otherwise noted."
            },
            {
              heading: "5. Limitation of Liability",
              text: "We are not liable for any damages that may result from the use or inability to use the site or any content therein."
            },
            {
              heading: "6. Termination",
              text: "We may suspend or terminate your access if we find misuse, illegal activity, or violation of these terms."
            },
            {
              heading: "7. Contact Us",
              text: "If you have any questions about these Terms, contact us at: <br> <i class=\"fa-solid fa-envelope\"></i> terms@backtoindia.in",
            }
          ]
        }
      }

      const footer = {
          copyright: "© 2023 Back To India. All rights reserved.",
          style: "text-align:center;"
        };

        res.render("terms", { 
          navbar,
          termsection,
          footer
        });
  }
}