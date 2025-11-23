const { text } = require("express");
const privacypolicyModel = require("../models/privacypolicyModel");

module.exports = {
  getPrivacypolicyPage: (req, res) => {
      const navbar= {
        logotext: "Back To India",
        links: [
          { text: "Home", href: "/" },
          { text: "Categories", href: "/categories" },
          { text: "Questions", href: "/questions" },
          { text: "Community", href: "/community" },
          { text: "Contact", href: "/contact" }
        ],
      };

      const termssection= {
        heading: "🔐 Privacy Policy",
        headingclassName: "category-heading",
        termscontent: {
          effectivedate: "July 30, 2025",
          sections: [
            {
              title: "1. Introduction",
              content: "We respect your privacy and are committed to protecting your personal information. This policy explains how we collect, use, and safeguard your data."
            },
            {
              title: "2. Information We Collect",
              content: "We may collect information such as your name, email, device data, and usage patterns when you interact with our site."
            },
            {
              title: "3. How We Use Your Data",
              content: "Your data helps us improve user experience, respond to queries, and enhance website performance and content relevance."
            },
            {
              title: "4. Sharing Your Information",
              content: "We do not sell your information. We may share data with trusted partners who support our site, under strict confidentiality agreements."
            },
            {
              title: "5. Cookies",
              content: "We use cookies to personalize your experience. You can modify your browser settings to disable cookies at any time."
            },
            {
              title: "6. Data Security",
              content: "We implement industry-standard security measures to protect your information from unauthorized access or misuse."
            },
            {
              title: "7. Your Rights",
              content: "You may request access to your data, corrections, or deletion. Contact us for any such requests."
            },
            {
              title: "8. Contact Us",
              content: 'If you have any questions regarding this policy, email us at: <br><i class="fa-solid fa-envelope"></i> privacy@backtoindia.in'
            }
          ]
        }
      };

      const footer= {
        style: "text-align:center;",
        copyright: "© 2025 Back To India. All rights reserved."
      };

      res.render('privacypolicy', {
        navbar,
        termssection,
        footer
    });
  }
}