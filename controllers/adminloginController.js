const { text } = require("express");
const adminloginModel = require("../models/adminloginModel");

module.exports = {
  // Render Login Page
  getLoginPage: (req, res) => {
    const head = {
      heading: "Admin Login",
      subheading: "Access your admin dashboard securely"
    };

    const form = {
      action: "/adminlogin",
      method: "POST",
      fields: [
        { label: "Email / Username", type: "text", name: "email", placeholder: "Enter email or username", required: true },
        { label: "Password", type: "password", name: "password", placeholder: "Enter password", required: true }
      ],
      options: {
        rememberMe: true,
        forgotPassword: true
      },
      button: {
        text: "Login",
        style: "background:#2563eb; color:white; font-weight:bold; border:none; border-radius:25px; padding:0.7rem 1.5rem;"
      },
      footerText: "Don’t have an account? ",
      footerLink: { text: "Signup here", href: "/adminsignup" }
    };

    res.render("adminLogin", { head, form });
  },

  // Handle Login Submission
  postLogin: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).send("All fields are required");
      }

      const admin = await adminModel.findOne({ email });

      if (!admin || admin.password !== password) {
        return res.status(401).send("Invalid email or password");
      }

      // ✅ On success redirect
      res.redirect("/admin");
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).send("Server error");
    }
  },

  // Render Signup Page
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
        style: "background:#2563eb; color:white; font-weight:bold; border:none; border-radius:25px; padding:0.7rem 1.5rem;"
      },
      footerText: "Already have an account? ",
      footerLink: { text: "Login here", href: "/adminlogin" }
    };

    res.render("adminSignup", { head, form });
  },

  // Handle Signup Submission
  postSignup: async (req, res) => {
    try {
      const { name, email, password, confirmPassword } = req.body;

      if (!name || !email || !password || !confirmPassword) {
        return res.status(400).send("All fields are required");
      }

      if (password !== confirmPassword) {
        return res.status(400).send("Passwords do not match");
      }

      const existingAdmin = await adminModel.findOne({ email });
      if (existingAdmin) {
        return res.status(400).send("Admin already exists with this email");
      }

      const newAdmin = new adminModel({ name, email, password });
      await newAdmin.save();

      res.redirect("/adminlogin");
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).send("Server error");
    }
  }
};
