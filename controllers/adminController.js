
const { text } = require("express");
const adminModel = require("../models/adminModel");

module.exports = {
  getLoginPage: (req, res) => {
    const navbar = {
      logotext: "Back To India Admin",
      links: [
        { text: "Dashboard", href: "/admin" },
        { text: "Manage Users", href: "/adminmanage" },
        { text: "Manage Categories", href: "/admincategories" },
        { text: "Logout", href: "/adminlogout" }
      ]
    };

    const head = {
      heading: "Admin Login",
      subheading: "Access your admin dashboard securely"
    };

    const form = {
      action: "/adminlogin",
      method: "POST",
      fields: [
        { label: "Email", type: "email", name: "email", placeholder: "Enter email", required: true },
        { label: "Password", type: "password", name: "password", placeholder: "Enter password", required: true }
      ],
      button: {
        text: "Login",
        style: "background:#d4af37; color:black; font-weight:bold; border:none; border-radius:25px; padding:0.7rem 1.5rem;"
      },
      footerText: "Don’t have an account? ",
      footerLink: { text: "Signup here", href: "/adminsignup" }
    };

    res.render("adminLogin", { navbar, head, form });
  },

  getSignupPage: (req, res) => {
    const head = {
      heading: "Admin Signup",
      subheading: "Create a new admin account"
    };

    const form = {
      action: "/adminsignup",
      method: "POST",
      fields: [
        { label: "Full Name", type: "text", name: "name", placeholder: "Enter full name", required: true },
        { label: "Email", type: "email", name: "email", placeholder: "Enter email", required: true },
        { label: "Password", type: "password", name: "password", placeholder: "Enter password", required: true },
        { label: "Confirm Password", type: "password", name: "confirmPassword", placeholder: "Confirm password", required: true }
      ],
      button: {
        text: "Signup",
        style: "background:#d4af37; color:black; font-weight:bold; border:none; border-radius:25px; padding:0.7rem 1.5rem;"
      },
      footerText: "Already have an account? ",
      footerLink: { text: "Login here", href: "/adminlogin" }
    };

    res.render("adminSignup", { head, form });
  },

  addFeedback: async (req, res) => {
    const { user_name, user_email, message } = req.body;
    try {
      const [result] = await db.query(
        'INSERT INTO feedback (name, email, message, status) VALUES (?, ?, ?, ?)',
        [user_name, user_email, message, 'Pending']
      );
      res.json({ success: true, id: result.insertId });
    } catch (err) {
      console.error(err);
      res.json({ success: false });
    }
  }
};
