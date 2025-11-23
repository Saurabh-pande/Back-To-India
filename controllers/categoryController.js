const { text } = require("express");
const categoryModel = require("../models/categoryModel");

module.exports = {
  getCategoryPage: (req,res) => {
    const iconStyle = "font-size: 2.5rem; margin-top: 2rem; color: #d4af37;";

      const navbar = {
        logotext: "Back To India",
        links: [
          { text: "Home", href: "/html/home.html" },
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
        heading: "Explore All Categories",
        className: "heading"
      };

      const categories = [
        {
          className: "category-item",
          text: "Jobs",
          imgSrc: "/images/WhatsApp Image 2025-07-28 at 12.13.32_2f0c5e83.jpg",
          imgAlt: "Jobs",
          link: "/job"
        },
        {
          className: "category-item",
          text: "Kids School",
          imgSrc: "/images/images.jpeg",
          imgAlt: "Kids School",
          link: "/school"
        },
        {
          className: "category-item",
          text: "Health Care",
          imgSrc: "/images/stethescope.jpeg",
          imgAlt: "Health Care",
          link: "/health"
        },
        {
          className: "category-item",
          text: "Tax",
          imgSrc: "/images/images (1).jpeg",
          imgAlt: "Tax",
          link: "/tax"
        },
        {
          className: "category-item",
          text: "Housing",
          imgSrc: "/images/housing.webp",
          imgAlt: "Housing",
          link: "/housing"
        },
        {
          className: "category-item",
          text: "Our Map",
          imgSrc: "/images/1430100469-122_india1AD (1).jpg",
          imgAlt: "Our Map",
          link: "/map"
        },
        {
          className: "category-item",
          text: "Hills",
          imgSrc: "/images/photo-1750688650017-c3090567942f.avif",
          imgAlt: "Hills",
          link: "/hills"
        },
        {
          className: "category-item",
          text: "Higher Education",
          imgSrc: "/images/graduation.png",
          imgAlt: "Higher Education",
          link: "/education"
        }
      ];
        
      const categoryinfo = [
        {
          heading: "Why Explore Categories?",
          heading_className: "category-heading"
          },
          { icon: "fa-solid fa-lightbulb", text: "Get Insights", style: iconStyle },
          { icon: "fa-solid fa-people-group", text: "Connect with Community", style: iconStyle },
          { icon: "fa-solid fa-globe", text: "Stay Updated", style: iconStyle }
        ];

        const headersection = {
          className: "header-section",
          header: "Have Questions About Moving Back?",
          text: "Explore our FAQs and join our growing community of returnees.",
          button: {
            link: "/html/questions.html",
            text: "Ask a Question",
            style: "display:inline-block; margin-top:1rem; background:#d4af37; color:black; padding:0.7rem 1.5rem; border-radius:30px; text-decoration:none; font-weight:bold;"
          },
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

      res.render("categories", {
        iconStyle,
        navbar,
        head,
        categories,
        categoryinfo,
        headersection,
        footer
      });
  },
};