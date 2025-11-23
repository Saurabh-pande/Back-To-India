const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ---------------------------
// GET: Main Stories Page
// ---------------------------
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // Default community ID for the main stories page
    const defaultCommunityId = 4;

    // Optional query parameter if provided (e.g., /stories?community_id=3)
    const communityId = req.query.community_id || defaultCommunityId;

    // Fetch stories for this community
    const [stories] = await pool.query(
      `
      SELECT s.*, c.category, c.slug AS community_slug
      FROM stories s
      LEFT JOIN community c ON s.community_id = c.community_id
      WHERE s.community_id = ?
      ORDER BY s.created_at DESC
      `,
      [communityId]
    );

    // Fetch community info including global fields
    const [communityRows] = await pool.query(
      `SELECT category, slug, bg_image, page_header, page_description, globalTitle, globalContent, globalSubContent, community_id 
       FROM community 
       WHERE community_id = ?`,
      [communityId]
    );

    const community = communityRows[0] || {};

    res.render("stories", {
      stories,
      story: null,
      communityId,
      username: req.user?.username || null,
      user: req.user,
      pageTitle: community.category || "Success Stories - Back To India",
      pageDescription: community.page_description || "Be inspired by those who have successfully transitioned back to India.",
      headerImage: community.bg_image || "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1500&q=80",
      pageHeader: community.page_header || "Success Stories",
      successMessage: null,
      errorMessage: null,
      globalTitle: community.globalTitle || "",
      globalContent: community.globalContent || "",
      globalSubContent: community.globalSubContent || ""
    });
  } catch (err) {
    console.error("❌ Error fetching stories:", err);
    res.render("stories", {
      stories: [],
      story: null,
      communityId: req.query.community_id || 4,
      username: req.user?.username || null,
      user: req.user,
      pageTitle: "Success Stories - Back To India",
      pageDescription: "",
      headerImage: "",
      successMessage: null,
      errorMessage: "Failed to load stories. Try again later.",
      globalTitle: "",
      globalContent: "",
      globalSubContent: ""
    });
  }
});

// ---------------------------
// POST: Submit New Story
// ---------------------------
router.post("/", isLoggedIn, async (req, res) => {
  const { name, email, title, story_content, community_id } = req.body;

  if (!name?.trim() || !email?.trim() || !title?.trim() || !story_content?.trim()) {
    return res.status(400).json({ success: false, error: "All fields are required" });
  }

  try {
    const pool = await initDatabase();

    // Generate unique slug
    let slug = title.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");
    let finalSlug = slug;
    let counter = 1;
    while (true) {
      const [rows] = await pool.query("SELECT id FROM stories WHERE slug = ?", [finalSlug]);
      if (rows.length === 0) break;
      finalSlug = `${slug}-${counter++}`;
    }

    // Insert new story
    const [result] = await pool.query(
      `INSERT INTO stories (name, email, title, slug, story_content, community_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name.trim(), email.trim(), title.trim(), finalSlug, story_content.trim(), community_id || null]
    );

    const [newStoryRows] = await pool.query("SELECT * FROM stories WHERE id = ?", [result.insertId]);
    res.json({ success: true, story: newStoryRows[0] });
  } catch (err) {
    console.error("❌ Error inserting story:", err);
    res.status(500).json({ success: false, error: "Database error. Try again later." });
  }
});

// ---------------------------
// GET: Fetch by Slug (Community or Story)
// ---------------------------
router.get("/:slug", isLoggedIn, async (req, res) => {
  const slug = req.params.slug.toLowerCase().trim();

  try {
    const pool = await initDatabase();

    // Check if it's a community slug
    const [communityRows] = await pool.query(
      `SELECT category, slug, bg_image, page_header, page_description, globalTitle, globalContent, globalSubContent, community_id 
       FROM community 
       WHERE LOWER(slug) = ?`,
      [slug]
    );

    if (communityRows.length > 0) {
      const community = communityRows[0];

      // Fetch stories for this community
      const [communityStories] = await pool.query(
        `SELECT s.*, c.category, c.slug AS community_slug
         FROM stories s
         LEFT JOIN community c ON s.community_id = c.community_id
         WHERE s.community_id = ?
         ORDER BY s.created_at DESC`,
        [community.community_id]
      );

      return res.render("stories", {
        pageTitle: community.category || "Community Stories",
        pageDescription: community.page_description || "",
        headerImage: community.bg_image || "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1500&q=80",
        pageHeader: community.page_header || community.category,
        community,
        stories: communityStories,
        story: null,
        communityId: community.community_id,
        username: req.user?.username || null,
        user: req.user,
        successMessage: null,
        errorMessage: null,
        globalTitle: community.globalTitle || "",
        globalContent: community.globalContent || "",
        globalSubContent: community.globalSubContent || ""
      });
    }

    // Otherwise check if it's a story slug
    const [storyRows] = await pool.query(
      `SELECT s.*, c.category, c.slug AS community_slug, c.globalTitle, c.globalContent, c.globalSubContent
       FROM stories s
       LEFT JOIN community c ON s.community_id = c.community_id
       WHERE LOWER(s.slug) = ?`,
      [slug]
    );

    if (storyRows.length > 0) {
      const story = storyRows[0];
      return res.render("stories", {
        stories: [],
        story,
        communityId: story.community_id || null,
        username: req.user?.username || null,
        user: req.user,
        pageTitle: story.title || "Story",
        pageDescription: story.description || "",
        headerImage: story.header_image || "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1500&q=80",
        pageHeader: story.title || "Story",
        successMessage: null,
        errorMessage: null,
        globalTitle: story.globalTitle || "",
        globalContent: story.globalContent || "",
        globalSubContent: story.globalSubContent || ""
      });
    }

    // Not found
    res.status(404).render("404", { message: "Page not found" });
  } catch (err) {
    console.error("❌ Error fetching by slug:", err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
