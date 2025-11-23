const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ---------------------------
// GET: Mentorship Page (all mentors & community info)
// ---------------------------
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // 1️⃣ Fetch all communities
    const [communities] = await pool.query("SELECT * FROM community ORDER BY community_id ASC");

    if (!communities.length) {
      return res.render("mentorship", {
        mentors: [],
        posts: [],
        communities: [],
        mentor: null,
        user: req.user || null,
        username: req.user?.username || null,
        userId: req.user?.id || null,
        profilePic: req.user?.profile_photo || null,
        communityId: null,
        pageTitle: "Mentorship - Back To India",
        pageDescription: "",
        headerImage: "/images/mentorship.webp",
        pageHeader: "Mentorship Program",
        successMessage: null,
        errorMessage: "No communities available."
      });
    }

    // 2️⃣ Determine which community to display (default: first)
    let communityId = req.query.community_id || communities[0].community_id;

    // 3️⃣ Fetch selected community info
    const [communityRows] = await pool.query(
      "SELECT * FROM community WHERE community_id = ?",
      [communityId]
    );
    const community = communityRows.length ? communityRows[0] : communities[0];

    // 4️⃣ Fetch only mentors for this community (slug = community.link)
    let mentors = [];
    if (community) {
      [mentors] = await pool.query(
        `SELECT mentor_id, name, expertise, city, bio, bg_image
         FROM mentors
         WHERE slug = ?
         ORDER BY name ASC`,
        [community.link]
      );
    }

    // 5️⃣ Fetch mentorship posts
    const [posts] = await pool.query("SELECT * FROM mentorship_posts ORDER BY display_order ASC");

    // 6️⃣ Render EJS
    res.render("mentorship", {
      mentors,             // mentors for selected community
      posts,               // optional posts
      communities,         // navigation/sidebar
      mentor: community,   // selected community
      user: req.user || null,
      username: req.user?.username || null,
      userId: req.user?.id || null,
      profilePic: req.user?.profile_photo || null,
      communityId: community.community_id,
      pageTitle: community.page_header || "Mentorship - Back To India",
      pageDescription: community.page_description || community.description || "Get guidance from experienced returnees to ease your transition back to India.",
      headerImage: community.bg_image || "/images/mentorship.webp",
      pageHeader: community.page_header || "Mentorship Program",
      globalTitle: community.globalTitle || null,
      globalContent: community.globalContent || null,
      globalSubContent: community.globalSubContent || null,
      successMessage: null,
      errorMessage: null
    });

  } catch (err) {
    console.error("❌ Error fetching mentorship page:", err);
    res.render("mentorship", {
      mentors: [],
      posts: [],
      communities: [],
      mentor: null,
      user: req.user || null,
      username: req.user?.username || null,
      userId: req.user?.id || null,
      profilePic: req.user?.profile_photo || null,
      communityId: null,
      pageTitle: "Mentorship - Back To India",
      pageDescription: "",
      headerImage: "/images/mentorship.webp",
      pageHeader: "Mentorship Program",
      successMessage: null,
      errorMessage: "Failed to load mentors or community content. Try again later."
    });
  }
});

// ---------------------------
// POST: Submit Mentorship Request
// ---------------------------
router.post("/", isLoggedIn, async (req, res) => {
  const { requester_name, requester_email, city, needs, mobile } = req.body;

  if (!requester_name?.trim() || !requester_email?.trim() || !city?.trim() || !needs?.trim() || !mobile?.trim()) {
    return res.json({ success: false, error: "All fields are required" });
  }

  try {
    const pool = await initDatabase();

    // Insert mentorship request
    const [result] = await pool.query(
      `INSERT INTO mentorship_requests (requester_name, requester_email, city, needs, mobile)
       VALUES (?, ?, ?, ?, ?)`,
      [requester_name, requester_email, city, needs, mobile]
    );

    // Fetch newly created request
    const [newRequestRows] = await pool.query(
      "SELECT * FROM mentorship_requests WHERE request_id = ?",
      [result.insertId]
    );
    const newRequest = newRequestRows[0];

    // Fetch mentors from the same city
    const [mentors] = await pool.query(
      `SELECT name, expertise, bio, city, slug
       FROM mentors
       WHERE city = ?
       ORDER BY name ASC`,
      [city]
    );

    newRequest.mentors = mentors;

    return res.json({
      success: true,
      message: "Mentorship request submitted successfully!",
      request: newRequest
    });
  } catch (err) {
    console.error("❌ Error submitting mentorship request:", err);
    return res.status(500).json({ success: false, error: "Server error" });
  }
});

// ---------------------------
// GET: Mentorship Page by Slug
// ---------------------------
router.get("/:slug", isLoggedIn, async (req, res) => {
  const slugParam = req.params.slug.toLowerCase().trim();

  try {
    const pool = await initDatabase();

    // 1️⃣ Fetch community by slug or link
    const [communityRows] = await pool.query(
      `SELECT * FROM community 
       WHERE REPLACE(LOWER(slug), '/', '') = ? 
          OR REPLACE(LOWER(link), '/', '') = ? 
       LIMIT 1`,
      [slugParam, slugParam]
    );

    if (!communityRows.length) return res.status(404).send("Community not found");

    const community = communityRows[0];

    // 2️⃣ Fetch mentors associated with this community
    // Here, mentor.slug = community.link
    const [mentors] = await pool.query(
      `SELECT mentor_id, name, expertise, city, bio, bg_image
       FROM mentors
       WHERE slug = ?
       ORDER BY name ASC`,
      [community.link]
    );

    // 3️⃣ Fetch mentorship posts
    const [posts] = await pool.query(
      "SELECT * FROM mentorship_posts ORDER BY display_order ASC"
    );

    // 4️⃣ Fetch all communities for navigation
    const [communities] = await pool.query(
      "SELECT * FROM community ORDER BY community_id ASC"
    );

    // 5️⃣ Render the mentorship page
    res.render("mentorship", {
      mentors,             // mentors for this community
      posts,               // optional posts
      communities,         // navigation/sidebar
      mentor: community,   // selected community
      user: req.user || null,
      username: req.user?.username || null,
      userId: req.user?.id || null,
      profilePic: req.user?.profile_photo || null,
      communityId: community.community_id,
      pageTitle: community.page_header || community.category,
      pageDescription: community.page_description || community.description,
      headerImage: community.bg_image || "/images/mentorship.webp",
      pageHeader: community.page_header || community.category,
      globalTitle: community.globalTitle || null,
      globalContent: community.globalContent || null,
      globalSubContent: community.globalSubContent || null,
      successMessage: null,
      errorMessage: null
    });

  } catch (err) {
    console.error("❌ Error fetching mentorship by slug:", err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
