const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ---------------------------
// GET: Render Forum Page (dynamic community_id)
// ---------------------------
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // Optional community_id query param
    let communityId = req.query.community_id;
    if (!communityId) {
      const [firstCommunity] = await pool.query(
        "SELECT * FROM community ORDER BY community_id ASC LIMIT 1"
      );
      if (!firstCommunity.length) {
        return res.status(404).render("forum", {
          posts: [],
          user: req.user,
          pageTitle: "Forum - Back To India",
          pageDescription: "No communities found.",
          headerImage: "",
          pageHeader: "Forum",
          communitySlug: null,
          communityId: null,
          globalTitle: "Welcome to the Community Forum!",
          globalContent:
            "Connect with fellow returnees, ask questions, share tips, and participate in discussions that matter.",
          globalSubContent:
            "Use the form on the right to post your question, or browse existing discussions below.",
          errorMessage: "No community available.",
        });
      }
      communityId = firstCommunity[0].community_id;
    }

    // Fetch the community info
    const [communityRows] = await pool.query(
      "SELECT * FROM community WHERE community_id = ?",
      [communityId]
    );
    if (!communityRows.length) return res.status(404).send("Invalid community.");

    const community = communityRows[0];
    const postsWithReplies = await fetchPostsWithReplies(pool, community.community_id);

    res.render("forum", {
      posts: postsWithReplies,
      user: req.user,
      pageTitle: community.page_header || community.category,
      pageDescription: community.page_description || community.description || "Join the conversation with fellow returnees.",
      headerImage: community.bg_image || "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1500&q=80",
      pageHeader: community.page_header || community.category,
      communitySlug: community.slug || community.link,
      communityId: community.community_id,
      globalTitle: community.globalTitle || "Welcome to the Community Forum!",
      globalContent: community.globalContent || "Connect with fellow returnees, ask questions, share tips, and participate in discussions that matter.",
      globalSubContent: community.globalSubContent || "Use the form on the right to post your question, or browse existing discussions below.",
      errorMessage: null,
    });

  } catch (err) {
    console.error("❌ Error fetching forum page:", err);
    res.status(500).send("Server error");
  }
});

// ---------------------------
// POST: Submit a New Community Question
// ---------------------------
router.post("/submit-community-question", isLoggedIn, async (req, res) => {
  try {
    const { question, community_id } = req.body;
    if (!question?.trim())
      return res.json({ success: false, error: "Question cannot be empty" });

    const pool = await initDatabase();

    let finalCommunityId = community_id;
    if (!finalCommunityId) {
      const [firstCommunity] = await pool.query(
        "SELECT community_id FROM community ORDER BY community_id ASC LIMIT 1"
      );
      finalCommunityId = firstCommunity.length ? firstCommunity[0].community_id : null;
    }

    if (!finalCommunityId) return res.json({ success: false, error: "Invalid community." });

    const [result] = await pool.query(
      `INSERT INTO forum_posts (community_id, user_id, title, content, author_name, author_email, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [
        finalCommunityId,
        req.user.id,
        question.substring(0, 50),
        question,
        req.user.username || "Anonymous",
        req.user.email || "",
      ]
    );

    const [newPostRows] = await pool.query(
      `SELECT p.*, 
              COALESCE(u.username, p.author_name) AS username,
              COALESCE(u.email, p.author_email) AS email,
              u.id AS user_id
       FROM forum_posts p
       LEFT JOIN users u ON u.id = p.user_id
       WHERE p.post_id = ?`,
      [result.insertId]
    );

    res.json({ success: true, question: { ...newPostRows[0], replies: [] } });

  } catch (err) {
    console.error("❌ Error inserting question:", err);
    res.json({ success: false, error: "Database error" });
  }
});

// ---------------------------
// POST: Submit a Forum Reply
// ---------------------------
router.post("/submit-forum-reply", isLoggedIn, async (req, res) => {
  try {
    const { post_id, reply } = req.body;
    if (!post_id || !reply?.trim())
      return res.json({ success: false, error: "Reply is required" });

    const pool = await initDatabase();

    const [result] = await pool.query(
      `INSERT INTO forum_replies (post_id, user_id, reply_content, replier_name, replier_email, created_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [post_id, req.user.id, reply, req.user.username || "Anonymous", req.user.email || ""]
    );

    const [newReplyRows] = await pool.query(
      `SELECT r.*, 
              COALESCE(u.username, r.replier_name) AS username,
              COALESCE(u.email, r.replier_email) AS email,
              u.id AS user_id
       FROM forum_replies r
       LEFT JOIN users u ON u.id = r.user_id
       WHERE r.reply_id = ?`,
      [result.insertId]
    );

    res.json({ success: true, reply: newReplyRows[0] });

  } catch (err) {
    console.error("❌ SQL Error (reply):", err.sqlMessage || err);
    res.json({ success: false, error: err.sqlMessage || "Database error" });
  }
});

// ---------------------------
// GET: Forum Page by Slug
// ---------------------------
router.get("/:slug", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const slug = req.params.slug.replace(/^\/+/, "").toLowerCase().trim();

    const [communityRows] = await pool.query(
      `SELECT * FROM community 
       WHERE REPLACE(LOWER(slug), '/', '') = ? 
          OR REPLACE(LOWER(link), '/', '') = ? 
       LIMIT 1`,
      [slug, slug]
    );

    if (!communityRows.length) return res.status(404).send("Community page not found");

    const community = communityRows[0];
    const postsWithReplies = await fetchPostsWithReplies(pool, community.community_id);

    res.render("forum", {
      posts: postsWithReplies,
      user: req.user,
      pageTitle: community.page_header || community.category,
      pageDescription: community.page_description || community.description || "Join the conversation with fellow returnees.",
      headerImage: community.bg_image || "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1500&q=80",
      pageHeader: community.page_header || community.category,
      communitySlug: community.slug || community.link,
      communityId: community.community_id,
      globalTitle: community.globalTitle || "Welcome to the Community Forum!",
      globalContent: community.globalContent || "Connect with fellow returnees, ask questions, share tips, and participate in discussions that matter.",
      globalSubContent: community.globalSubContent || "Use the form on the right to post your question, or browse existing discussions below."
    });

  } catch (err) {
    console.error("❌ Error fetching forum page by slug:", err);
    res.status(500).send("Server error");
  }
});

// ---------------------------
// Helper: Fetch posts with replies
// ---------------------------
async function fetchPostsWithReplies(pool, community_id) {
  const [posts] = await pool.query(
    `SELECT p.*, 
            COALESCE(u.username, p.author_name) AS username,
            COALESCE(u.email, p.author_email) AS email,
            u.id AS user_id
     FROM forum_posts p
     LEFT JOIN users u ON u.id = p.user_id
     WHERE p.community_id = ? OR p.community_id IS NULL
     ORDER BY p.created_at DESC`,
    [community_id]
  );

  return attachReplies(pool, posts);
}

// ---------------------------
// Helper: Attach replies to posts
// ---------------------------
async function attachReplies(pool, posts) {
  if (!posts.length) return [];

  const postIds = posts.map((p) => p.post_id);

  const [replies] = await pool.query(
    `SELECT r.*, 
            COALESCE(u.username, r.replier_name) AS username,
            COALESCE(u.email, r.replier_email) AS email,
            u.id AS user_id
     FROM forum_replies r
     LEFT JOIN users u ON u.id = r.user_id
     WHERE r.post_id IN (?)
     ORDER BY r.created_at ASC`,
    [postIds]
  );

  return posts.map((post) => ({
    ...post,
    replies: replies.filter((r) => r.post_id === post.post_id),
  }));
}

module.exports = router;
