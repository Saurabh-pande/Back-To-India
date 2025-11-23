const { initDatabase } = require('../db');

async function footerData(req, res, next) {
  try {
    const pool = await initDatabase();

    // Fetch social links from DB
    const [socialLinksRows] = await pool.query('SELECT platform, url FROM social_links');
    const socialLinks = socialLinksRows.length ? socialLinksRows : [
      { platform: 'Instagram', url: '#' },
      { platform: 'Facebook', url: '#' },
      { platform: 'YouTube', url: '#' },
      { platform: 'Twitter', url: '#' }
    ];

    // Fetch visit info from DB
    const [visitInfoRows] = await pool.query('SELECT info_text FROM visit_info LIMIT 1');
    const visitInfo = visitInfoRows[0] || {
      info_text: "Back To India HQ\nNew Delhi, India\nMon - Fri: 10am - 6pm"
    };

    // Fetch footer CMS text
    const [footerRows] = await pool.query('SELECT footer_text FROM cms_footer LIMIT 1');
    const footerText = footerRows[0]?.footer_text || "&copy; 2025 Back To India. All rights reserved.";

    // Attach to res.locals for EJS
    res.locals.socialLinks = socialLinks;
    res.locals.visitInfo = { info_text: visitInfo.info_text };
    res.locals.cmsFooterText = footerText; // ✅ footer text available in all templates

    next();
  } catch (err) {
    console.error("Footer middleware error:", err);

    // Fallback data
    res.locals.socialLinks = [
      { platform: 'Instagram', url: '#' },
      { platform: 'Facebook', url: '#' },
      { platform: 'YouTube', url: '#' },
      { platform: 'Twitter', url: '#' }
    ];
    res.locals.visitInfo = {
      info_text: "Back To India HQ\nNew Delhi, India\nMon - Fri: 10am - 6pm"
    };
    res.locals.cmsFooterText = "&copy; 2025 Back To India. All rights reserved.";

    next();
  }
}

module.exports = footerData;
