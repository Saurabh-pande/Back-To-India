const { text } = require("express");
const homeModel = require("../models/homeModel");

module.exports = {
  getHomePage: (req, res) => {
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

      // Slides with background images as per your CSS
    const slide1 = {
      img: "Taj_Mahal_(Edited).jpeg",
      caption: "Welcome to Back To India",
      className: "slide slide1"
    };
    const slide2 = {
      img: "india-in-pictures-beautiful-places-to-photograph-gateway-of-india-mumbai.jpg",
      caption: "Reconnect with your roots",
      className: "slide slide2"
    };
    const slide3 = {
      img: "india-in-pictures-beautiful-places-to-photograph-the-ganges-river-varanasi.jpg",
      caption: "Join the community",
      className: "slide slide3"
    };

      const header = {
        main_topic_text: "Back To",
        slideshow: {
          slides: [slide1, slide2, slide3],
        },
        wordScrollerWords: [
          "India",
          "Bharat",
          "Hindustan",
          "Aryawart",
          "Sindhu",
          "Jambudweep",
          "Bharatkhand",
        ],
        headerparagraph: "Reconnect, Rebuild, Rediscover",
        exploreButton: {
          href: "explore.html",
          text: "Explore Now",
          className: "button"
        },
      };

      const categories = [
        {
          className: "swiper-slide category-item",
          href: "/html/job.html",
          imgSrc: "WhatsApp Image 2025-07-28 at 12.13.32_2f0c5e83.jpg",
          imgAlt: "Jobs",
          text: "Jobs",
        },
        {
          className: "swiper-slide category-item",
          href: "/html/school.html",
          imgSrc: "images.jpeg",
          imgAlt: "Kids School",
          text: "Kids School",
        },
        {
          className: "swiper-slide category-item",
          href: "/html/health.html",
          imgSrc: "stethescope.jpeg",
          imgAlt: "Health Care",
          text: "Health Care",
        },
        {
          className: "swiper-slide category-item",
          href: "/html/tax.html",
          imgSrc: "images (1).jpeg",
          imgAlt: "Tax",
          text: "Tax",
        },
        {
          className: "swiper-slide category-item",
          href: "/html/housing.html",
          imgSrc: "housing.webp",
          imgAlt: "Housing",
          text: "Housing",
        },
        {
          className: "swiper-slide category-item",
          href: "/html/map.html",
          imgSrc: "1430100469-122_india1AD (1).jpg",
          imgAlt: "Our Map",
          text: "Our Map",
        },
        {
          className: "swiper-slide category-item",
          href: "/html/hills.html",
          imgSrc: "photo-1750688650017-c3090567942f.avif",
          imgAlt: "Hills",
          text: "Hills",
        },
        {
          className: "swiper-slide category-item",
          href: "/html/education.html",
          imgSrc: "graduation.png",
          imgAlt: "Higher Education",
          text: "Higher Education",
        },
      ];
      const question = {
        left: {
          heading: "❓ Have a Question",
          text: "Let us know, we're here to help.",
          buttonText: "Post Question",
          buttonClass: "btn-2",
          buttonHref: "/html/questions.html"
        },
        right: [
          { className: "multiple-questions", count: "1000+", text: "Questions" },
          { className: "multiple-questions", count: "1000+", text: "Active Members" }
        ],
      };
      const top_questions = {
        right_bottom: {
          heading: "Top Questions",
          right_bottom_content: [
            {
              iconClass: "fa-regular fa-star",
              text: "How to relocate to India with kids?",
              answers: 3,
              views: 120,
              viewsIconClass: "fa-regular fa-eye",
            },
            {
              iconClass: "fa-regular fa-star",
              text: "How to relocate to India with kids?",
              answers: 3,
              views: 110,
              viewsIconClass: "fa-regular fa-eye",
            },
            {
              iconClass: "fa-regular fa-star",
              text: "How to relocate to India with kids?",
              answers: 3,
              views: 105,
              viewsIconClass: "fa-regular fa-eye",
            },
            {
              iconClass: "fa-regular fa-star",
              text: "How to relocate to India with kids?",
              answers: 3,
              views: 88,
              viewsIconClass: "fa-regular fa-eye",
            },
          ],
        },
        left_bottom: {
          heading: "Top Questions",
          left_bottom_content: [
            {
              stats: [
                { count1: "1000+", text: "Questions analyze", count2: "100+" },
                { count: "1000+", text: "Active Members" },
              ],
              community: {
                heading: "Join the community",
                text: "Want to share community",
                joinLink: "/html/joincommunity.html",
                buttonText: "Join Now",
              },
            },
          ],
        },
      };
      const checklist_section = {
        title: "🧳 Checklist to Return to India",
        subtitle: "Make your transition smooth and stress-free",
        items: [
          {
            iconclass: "fa-solid fa-password",
            heading: "Visa and Documents",
            text: "Ensure passports, OCI cards, and ID proofs are updated."
          },
          {
            iconclass: "fa-solid fa-boxes-packing",
            heading: "Shipping and Packing",
            text: "Coordinate movers, customs documents, and shipment dates."
          },
          {
            iconclass: "fa-solid fa-building-columns",
            heading: "Banking",
            text: "Set up NRE/NRO accounts and update tax details."
          },
          {
            iconclass: "fa-solid fa-plane",
            heading: "Travel Arrangements",
            text: "Book flights and plan your journey."
          },
          {
            iconClass: "fa-solid fa-house-user",
            heading: "Home Setup",
            text: "Rent/buy property and activate utilities in advance.",
          },
          {
            iconClass: "fa-solid fa-stethoscope",
            heading: "Healthcare",
            text: "Research hospitals and carry health records with you.",
          },
          {
            iconClass: "fa-solid fa-school",
            heading: "Schooling",
            text: "Apply for admissions and prepare educational documents.",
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
        feedback: {
          button: {
            id: "feedbackBtn",
            className: "feedback-button",
            text: "Send Feedback",
            containerStyle: "text-align: right; margin-top: 1rem;",
          },
          modal: {
            id: "feedbackModal",
            className: "feedback-modal",
            content: {
              className: "feedback-modal-content",
              closeButton: {
                className: "close-feedback",
                text: "×",
              },
              heading: "We value your feedback",
              textareaPlaceholder: "Write your feedback here...",
              submitButton: {
                className: "submit-feedback",
                text: "Submit",
              },
            },
          },
        },
      };

      res.render("home", {
        navbar,
        slide1,
        slide2,
        slide3,
        header,
        categories,
        question,
        top_questions,
        checklist_section,
        footer
      });
  },
};