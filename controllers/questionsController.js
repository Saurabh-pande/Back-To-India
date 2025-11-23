const { text } = require("express");
const questionsModel = require("../models/questionsModel");

module.exports = {
  getQuestionsPage: (req, res) => {
      const navbar= {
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
      
      const head= {
        className: "heading",
        heading: "🧠 Frequently &nbsp; Asked &nbsp; Questions"
      };

      const askbuttonwrapper= {
        button: {
          id: "postQuestionBtn",
          text: "Post Your Question"
        }
      };

      const askquestion= {
        heading: "Have your own question?",
        description: "Let us know! Our community is here to help."
      };

      const topquestionpage= {
        topbar: {
          className: "top-bar",
          type: "text",
          placeholder: "🔍 Search questions...",
          id: "searchInput",
          onkeyup: "searchQuestions()"
        },
        questionlist: {
          questioncard: [
             {
                icon: "fa-solid fa-school",
                title: "How to relocate to India with kids?",
                description: "We are planning to move from the US with 2 school-going children. Looking for tips and school info.",
                span: {
                  className: "question-meta",
                  answers: 3,
                  icon: "fa-regular fa-eyes",
                  views: 120
                }
             },
             {
                icon: "fa-solid fa-boxes-packing",
                title: "What documents are needed to ship household items?",
                description: "I'm returning after 7 years. What documents will customs ask for?",
                span: {
                  answers: 5,
                  icon: "fa-regular fa-eyes",
                  views: 89
                }
             },
             {
                icon: "fa-solid fa-building-columns",
                title: "How to close my US bank accounts after moving?",
                description: "Can I close them from India or should I do it before leaving?",
                span: {
                  answers: 2,
                  icon: "fa-regular fa-eyes",
                  views: 76
                }
             },
             {
                icon: "fa-solid fa-heart-pulse",
                title: "Which city is best to return with elderly parents?",
                description: "Looking for a peaceful and medical-friendly city.",
                span: {
                  answers: 4,
                  icon: "fa-regular fa-eyes",
                  views: 102
                }
             },
             {
                icon: "fa-solid fa-shield-halved",
                title: "Do I need to pay tax in both countries after return?",
                description: "Worried about double taxation on NRI income.",
                span: {
                  answers: 6,
                  icon: "fa-regular fa-eyes",
                  views: 132
                }
             }
          ]
        }
      };

      const footer= {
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

       res.render('questions', {
        navbar,
        head,
        askbuttonwrapper,
        askquestion,
        topquestionpage,
        footer,
    });
  }
};