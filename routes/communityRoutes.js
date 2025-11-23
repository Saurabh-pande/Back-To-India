const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ------------------------------
// GET: All communities page
// ------------------------------
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    const [communityCards] = await pool.query(`
      SELECT community_id, category, description, icon, link, button_name
      FROM community
      ORDER BY community_id ASC
    `);

    res.render("community", {
      username: req.session?.userUsername || null,
      communityCards: communityCards || []
    });

  } catch (err) {
    console.error("❌ Error rendering community page:", err);
    res.status(500).send("Server Error");
  }
});

// ------------------------------
// GET: Individual community page by slug
// Example URL: /community/my-community-slug
// ------------------------------
router.get("/:slug", isLoggedIn, async (req, res) => {
  try {
    const { slug } = req.params;
    const pool = await initDatabase();

    // Fetch community info by slug
    const [communityRows] = await pool.query(
      `SELECT * FROM community WHERE link = ?`,
      [slug]
    );

    if (!communityRows.length) return res.status(404).render("404", { pageTitle: "Community Not Found" });

    const community = communityRows[0];

    // Fetch forum posts for this community
    const [posts] = await pool.query(
      `SELECT * FROM forum_posts WHERE community_id = ? ORDER BY created_at DESC`,
      [community.community_id]
    );

    let postsWithReplies = [];
    if (posts.length) {
      const postIds = posts.map(p => p.post_id);
      const [replies] = await pool.query(
        `SELECT * FROM forum_replies WHERE post_id IN (?) ORDER BY created_at ASC`,
        [postIds]
      );

      postsWithReplies = posts.map(post => ({
        ...post,
        replies: replies.filter(r => r.post_id === post.post_id)
      }));
    }

    res.render("forum", {
      posts: postsWithReplies,
      username: req.session?.userUsername || null,
      userId: req.session?.userId || null,
      profilePic: req.session?.profilePic || null,
      pageTitle: community.page_header || community.category,
      pageDescription: community.page_description || "",
      headerImage: community.bg_image || "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1500&q=80",
      pageHeader: community.page_header || community.category,
      communitySlug: community.link
    });

  } catch (err) {
    console.error("❌ Error fetching community page:", err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
