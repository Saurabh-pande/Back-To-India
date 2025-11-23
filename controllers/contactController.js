const { text } = require("express");
const contactModel = require("../models/contactModel");

module.exports = {
  getContactPage: (req, res) => {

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

      const head = {
        headerclassName: "heading",
        heading: "📞 Get in Touch"
      };

      const headersection = {
        className: "header-section",
        text: "We’d love to hear from you! Whether you have questions or just want to say hello, our team is here to help."
      };

      const contactsection = {
        heading: "Contact Us",
        className: "contact-section",
        text: "Please fill out the form below or use our contact details to reach us.",
        content: {
          form: {
            action: "#",
            method: "post",
            className: "contact-form",
            fields: [
              {
                type: "text",
                name: "name",
                placeholder: "Your Full Name",
                required: true
              },
              {
                type: "email",
                name: "email",
                placeholder: "Your Email Address",
                required: true
              },
              {
                type: "textarea",
                name: "message",
                rows: 6,
                placeholder: "Write your message here...",
                required: true
              }
            ],
            submitButton: {
              text: "Send Message",
              className: "submit-btn"
            },
          },
          contact_info: {
            heading: "Our Contact Details",
            email: "support@backtoindia.com",
            phone: "+91 98765 43210",
            address: "123 India Street, New Delhi, India"
          },
        },
      };

      const mapcontainer = {
        className: "map-container",
        iframe: {
          src: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d224345.83920858838!2d77.06889953140523!3d28.527280657540095!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce2a4d259d0ff%3A0xd1ec3a17469b5a9e!2sNew%20Delhi%2C%20Delhi%2C%20India!5e0!3m2!1sen!2sus!4v1690786429691!5m2!1sen!2sus",
          width: "100%",
          height: "350",
          style: "border:0; border-radius:16px;",
          allowfullscreen: "",
          loading: "lazy",
          referrerpolicy: "no-referrer-when-downgrade",
          title: "Back To India Location Map"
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

      res.render("contact", {
        navbar,
        head,
        headersection,
        contactsection,
        mapcontainer,
        footer
      });
  },
};