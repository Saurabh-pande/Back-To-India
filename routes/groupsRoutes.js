const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// Utility: Generate unique slug
function generateSlug(name) {
  return name.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------------------------
// GET: Render Groups Page (auto community_id)
// ---------------------------
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const defaultCommunityId = 2;
    const communityId = req.query.community_id || defaultCommunityId;

    // Fetch community info
    const [communityRows] = await pool.query(
      `SELECT * FROM community WHERE community_id = ?`,
      [communityId]
    );
    const community = communityRows[0] || {};

    // Fetch groups for this community
    const [groups] = await pool.query(
      `SELECT g.*, c.category, c.slug AS community_slug, c.globalTitle, c.globalContent, c.globalSubContent
       FROM city_groups g
       LEFT JOIN community c ON g.community_id = c.community_id
       WHERE g.community_id = ?
       ORDER BY g.created_at DESC`,
      [communityId]
    );

    groups.forEach(g => {
      g.telegram_link = g.telegram_link || '';
      g.whatsapp_link = g.whatsapp_link || '';
    });

    res.render("groups", {
      groups,
      group: null,
      communityId,
      username: req.user?.username || null,
      user: req.user,
      userEmail: req.user?.email || null,
      pageTitle: community.category ? `${community.category} - City Groups` : "City Groups - Back To India",
      pageDescription: community.page_description || "Connect with returnees in your city and share local tips.",
      headerImage: community.bg_image || (groups.length ? groups[0].bg_image : "/images/city groups.jpeg"),
      pageHeader: community.page_header || community.category || "City Groups",
      globalTitle: community.globalTitle || "",
      globalContent: community.globalContent || "",
      globalSubContent: community.globalSubContent || "",
      successMessage: null,
      errorMessage: null,
    });

  } catch (err) {
    console.error("❌ Error fetching groups:", err);
    res.status(500).render("groups", {
      groups: [],
      group: null,
      communityId: req.query.community_id || 2,
      username: req.user?.username || null,
      user: req.user,
      userEmail: req.user?.email || null,
      pageTitle: "City Groups - Back To India",
      pageDescription: "Connect with returnees in your city and share local tips.",
      headerImage: "/images/city groups.jpeg",
      pageHeader: "City Groups",
      globalTitle: "",
      globalContent: "",
      globalSubContent: "",
      successMessage: null,
      errorMessage: "Server error while fetching groups.",
    });
  }
});

// ---------------------------
// POST: Create a new city group
// ---------------------------
router.post("/submit-city-group", isLoggedIn, async (req, res) => {
  try {
    const { group_name, description, city, telegram_link, whatsapp_link, community_id } = req.body;

    if (!group_name?.trim() || !description?.trim() || !city?.trim()) {
      return res.status(400).json({ success: false, error: "Group name, description, and city are required." });
    }
    if (!telegram_link && !whatsapp_link) {
      return res.status(400).json({ success: false, error: "At least one group link is required." });
    }

    const pool = await initDatabase();
    const organizer = req.user?.username || "Unknown";
    const organizer_email = req.user?.email || "";

    let communityId = null;
    if (community_id && !isNaN(Number(community_id))) {
      const [communityRows] = await pool.query("SELECT community_id FROM community WHERE community_id = ?", [community_id]);
      if (communityRows.length > 0) communityId = Number(community_id);
    }

    let slug = group_name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    let finalSlug = slug;
    let counter = 1;
    while (true) {
      const [rows] = await pool.query("SELECT group_id FROM city_groups WHERE link = ?", [finalSlug]);
      if (!rows.length) break;
      finalSlug = `${slug}-${counter++}`;
    }

    const [result] = await pool.query(
      `INSERT INTO city_groups
      (group_name, description, organizer, organizer_email, city, telegram_link, whatsapp_link, link, community_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [group_name, description, organizer, organizer_email, city, telegram_link || "", whatsapp_link || "", finalSlug, communityId]
    );

    const [newGroupRows] = await pool.query("SELECT * FROM city_groups WHERE group_id = ?", [result.insertId]);
    const group = newGroupRows[0];
    group.telegram_link = group.telegram_link || "";
    group.whatsapp_link = group.whatsapp_link || "";

    res.json({ success: true, group });

  } catch (err) {
    console.error("❌ Error creating group:", err);
    res.status(500).json({ success: false, error: "Server error. Check console logs." });
  }
});

// ---------------------------
// GET: Fetch Group or Community by Slug
// ---------------------------
router.get("/:slug", isLoggedIn, async (req, res) => {
  const slug = req.params.slug.toLowerCase().trim();

  try {
    const pool = await initDatabase();

    // 1️⃣ Check if the slug matches a community
    const [communityRows] = await pool.query(
      "SELECT * FROM community WHERE LOWER(slug) = ?",
      [slug]
    );

    if (communityRows.length > 0) {
      const community = communityRows[0];

      const [communityGroups] = await pool.query(
        `SELECT g.*, c.category, c.slug AS community_slug
         FROM city_groups g
         LEFT JOIN community c ON g.community_id = c.community_id
         WHERE g.community_id = ?
         ORDER BY g.created_at DESC`,
        [community.community_id]
      );

      communityGroups.forEach(g => {
        g.telegram_link = g.telegram_link || "";
        g.whatsapp_link = g.whatsapp_link || "";
      });

      return res.render("groups", {
        pageTitle: community.category || "City Groups",
        pageDescription: community.page_description || "Connect with returnees in your city and share local tips.",
        headerImage: community.bg_image || "/images/city groups.jpeg",
        pageHeader: community.page_header || community.category,
        groups: communityGroups,
        group: null,
        communityId: community.community_id,
        username: req.user?.username || null,
        user: req.user,
        userEmail: req.user?.email || null,
        globalTitle: community.globalTitle || "",
        globalContent: community.globalContent || "",
        globalSubContent: community.globalSubContent || "",
        successMessage: null,
        errorMessage: null,
      });
    }

    // 2️⃣ Otherwise check if the slug matches a specific group
    const [groupRows] = await pool.query(
      `SELECT g.*, c.category, c.slug AS community_slug, c.globalTitle, c.globalContent, c.globalSubContent
       FROM city_groups g
       LEFT JOIN community c ON g.community_id = c.community_id
       WHERE LOWER(g.link) = ?`,
      [slug]
    );

    if (groupRows.length > 0) {
      const group = groupRows[0];
      group.telegram_link = group.telegram_link || "";
      group.whatsapp_link = group.whatsapp_link || "";

      const [allGroups] = await pool.query(
        "SELECT * FROM city_groups WHERE community_id = ? ORDER BY created_at DESC",
        [group.community_id]
      );
      allGroups.forEach(g => {
        g.telegram_link = g.telegram_link || "";
        g.whatsapp_link = g.whatsapp_link || "";
      });

      return res.render("groups", {
        pageTitle: `${group.group_name} - City Group`,
        pageDescription: group.description || "Connect with returnees in your city and share local tips.",
        headerImage: group.bg_image || "/images/city groups.jpeg",
        pageHeader: group.group_name,
        groups: allGroups,
        group,
        communityId: group.community_id || null,
        username: req.user?.username || null,
        user: req.user,
        userEmail: req.user?.email || null,
        globalTitle: group.globalTitle || "",
        globalContent: group.globalContent || "",
        globalSubContent: group.globalSubContent || "",
        successMessage: null,
        errorMessage: null,
      });
    }

    // 3️⃣ Not found
    res.status(404).render("404", { message: "Page not found" });

  } catch (err) {
    console.error("❌ Error fetching group or community by slug:", err);
    res.status(500).render("groups", {
      groups: [],
      group: null,
      communityId: null,
      username: req.user?.username || null,
      user: req.user,
      userEmail: req.user?.email || null,
      pageTitle: "City Groups - Back To India",
      pageDescription: "Connect with returnees in your city and share local tips.",
      headerImage: "/images/city groups.jpeg",
      pageHeader: "City Groups",
      globalTitle: "",
      globalContent: "",
      globalSubContent: "",
      successMessage: null,
      errorMessage: "Server error while fetching group or community."
    });
  }
});

module.exports = router;
