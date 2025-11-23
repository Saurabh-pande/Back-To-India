const jwt = require("jsonwebtoken");
const { initDatabase } = require("../db");

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";

// ============================================================
// 🔐 Helper: Verify JWT
// ============================================================
function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

// ============================================================
// 🧩 ADMIN AUTH MIDDLEWARE
// ============================================================
async function isAdminLoggedIn(req, res, next) {
  try {
    const token = req.cookies?.adminToken;

    // ❌ No token → redirect to login
    if (!token) {
      res.clearCookie("adminToken", { path: "/" });
      return res.redirect("/adminlogin");
    }

    // 🔍 Verify token
    const decoded = verifyToken(token);
    if (!decoded?.adminId) {
      res.clearCookie("adminToken", { path: "/" });
      return res.redirect("/adminlogin");
    }

    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT admin_id, username FROM admin WHERE admin_id = ?",
      [decoded.adminId]
    );

    // ❌ Invalid or expired admin
    if (!rows.length) {
      res.clearCookie("adminToken", { path: "/" });
      return res.redirect("/adminlogin");
    }

    // ✅ Auth success
    req.admin = rows[0];
    res.locals.admin = rows[0];
    next();
  } catch (err) {
    console.error("❌ Admin auth error:", err.message);
    res.clearCookie("adminToken", { path: "/" });
    return res.redirect("/adminlogin");
  }
}

// ✅ Prevent logged-in admin from accessing login/signup
function isAdminLoggedOut(req, res, next) {
  const token = req.cookies?.adminToken;
  if (!token) return next();

  const decoded = verifyToken(token);
  if (decoded?.adminId) {
    return res.redirect("/admin");
  }
  res.clearCookie("adminToken", { path: "/" });
  next();
}

// ============================================================
// 👤 USER AUTH MIDDLEWARE
// ============================================================
async function isLoggedIn(req, res, next) {
  try {
    const token =
      req.cookies?.token || req.headers["authorization"]?.split(" ")[1];

    // Allow public GET requests
    if (!token && req.method === "GET") return next();
    if (!token)
      return res.status(401).json({ success: false, message: "Login required" });

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      res.clearCookie("token", { path: "/" });
      return res.status(403).json({ success: false, message: "Invalid token" });
    }

    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT id, username, email, status FROM users WHERE id = ?",
      [decoded.userId]
    );

    if (!rows.length || rows[0].status === "Blocked") {
      res.clearCookie("token", { path: "/" });
      return res.status(403).json({ success: false, message: "User blocked" });
    }

    req.user = rows[0];
    res.locals.user = rows[0];
    next();
  } catch (err) {
    console.error("❌ User auth error:", err.message);
    res.clearCookie("token", { path: "/" });
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
}

// ✅ Optional user data (for navbar/profile)
async function optionalUser(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) return next();

    const decoded = verifyToken(token);
    if (!decoded?.userId) return next();

    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT id, username, email, status FROM users WHERE id = ?",
      [decoded.userId]
    );

    if (rows.length && rows[0].status !== "Blocked") {
      req.user = rows[0];
      res.locals.user = rows[0];
    }

    next();
  } catch (err) {
    console.error("❌ optionalUser error:", err.message);
    next();
  }
}

// ✅ Prevent logged-in users from login/register
function isLoggedOut(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return next();

  const decoded = verifyToken(token);
  if (decoded?.userId) return res.redirect("/");
  res.clearCookie("token", { path: "/" });
  next();
}

// ============================================================
// 🔍 TOKEN VERIFY HELPERS (For APIs)
// ============================================================
async function verifyUserToken(req, res, next) {
  try {
    const token =
      req.cookies?.token || req.headers["authorization"]?.split(" ")[1];
    if (!token)
      return res.status(401).json({ success: false, message: "Token missing" });

    const decoded = verifyToken(token);
    if (!decoded?.userId)
      return res.status(403).json({ success: false, message: "Invalid token" });

    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT id, username, email, status FROM users WHERE id = ?",
      [decoded.userId]
    );

    if (!rows.length || rows[0].status === "Blocked")
      return res.status(403).json({ success: false, message: "User blocked" });

    req.user = rows[0];
    next();
  } catch (err) {
    console.error("❌ verifyUserToken error:", err.message);
    res.status(401).json({ success: false, message: "Unauthorized" });
  }
}

async function verifyAdminToken(req, res, next) {
  try {
    const token =
      req.cookies?.adminToken || req.headers["authorization"]?.split(" ")[1];
    if (!token) return res.redirect("/adminlogin");

    const decoded = verifyToken(token);
    if (!decoded?.adminId) {
      res.clearCookie("adminToken", { path: "/" });
      return res.redirect("/adminlogin");
    }

    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT admin_id, username FROM admin WHERE admin_id = ?",
      [decoded.adminId]
    );

    if (!rows.length) {
      res.clearCookie("adminToken", { path: "/" });
      return res.redirect("/adminlogin");
    }

    req.admin = rows[0];
    next();
  } catch (err) {
    console.error("❌ verifyAdminToken error:", err.message);
    res.clearCookie("adminToken", { path: "/" });
    return res.redirect("/adminlogin");
  }
}

// ============================================================
// 🚪 LOGOUT HANDLERS
// ============================================================
function logout(req, res) {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
    console.log("✅ User logged out");
    return res.redirect("/login");
  } catch (err) {
    console.error("❌ Logout Error:", err.message);
    return res.redirect("/login");
  }
}

function adminLogout(req, res) {
  try {
    res.clearCookie("adminToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
    console.log("✅ Admin logged out");
    return res.redirect("/adminlogin");
  } catch (err) {
    console.error("❌ Admin Logout Error:", err.message);
    return res.redirect("/adminlogin");
  }
}

// ============================================================
// ⚙️ Helper: Handle Unauthorized Admin Access
// ============================================================
function handleUnauthorized(req, res) {
  if (
    req.headers["content-type"]?.includes("application/json") ||
    req.xhr ||
    req.path.startsWith("/cms") ||
    req.path.startsWith("/admincommunity")
  ) {
    return res.status(401).json({ error: "Not authorized" });
  }
  return res.redirect("/adminlogin");
}

// ============================================================
// 🚀 EXPORTS
// ============================================================
module.exports = {
  // Admin
  isAdminLoggedIn,
  isAdminLoggedOut,
  verifyAdminToken,
  adminLogout,
  handleUnauthorized,

  // User
  isLoggedIn,
  isLoggedOut,
  optionalUser,
  verifyUserToken,
  logout,
};
