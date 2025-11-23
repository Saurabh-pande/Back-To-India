const express = require('express');
const session = require('express-session');
const path = require('path');
const db = require('./db'); // DB connection
const fetchCategories = require('./middleware/fetchcategories');
const adminSettingsMiddleware = require("./middleware/adminSettingsMiddleware");
const { isAdminLoggedIn, isAdminLoggedOut, isLoggedOut, isLoggedIn } = require('./middleware/auth');
const { optionalUser, logout } = require("./middleware/auth");
const footerData = require('./middleware/footerData');
const methodOverride = require('method-override');


const app = express();
const cookieParser = require('cookie-parser');
app.use(cookieParser());
// Use footerData middleware for all routes


// ------------------------------
// Import all schema initialization functions
// ------------------------------
const initAdminSchema = require('./schema/adminSchema');
const initAdminFeedbackSchema = require('./schema/adminfeedbackSchema');
const initAdminForgetPasswordSchema = require('./schema/adminforgetpasswordSchema');
const initAdminManageSchema = require('./schema/adminmanageSchema');
const initAdminQuestionsSchema = require('./schema/adminquestionsSchema');
const initAdminSettingSchema = require('./schema/adminsettingSchema');
const initCategoriesSchema = require('./schema/categoriesSchema');
const initCmsSchema = require('./schema/cmsSchema');
const initContactSchema = require('./schema/contactSchema');
const initEducationSchema = require('./schema/educationSchema');
const initExploreSchema = require('./schema/exploreSchema');
const initForumSchema = require('./schema/forumSchema');
const initGroupsSchema = require('./schema/groupsSchema');
const initHealthSchema = require('./schema/healthSchema');
const initHelpCenterSchema = require('./schema/helpcenterSchema');
const initHillsSchema = require('./schema/hillsSchema');
const initHomeSchema = require('./schema/homeSchema');
const initHousingSchema = require('./schema/housingSchema');
const initJobSchema = require('./schema/jobSchema');
const initJoinCommunitySchema = require('./schema/joincommunitySchema');
const initLoginHelpCenterSchema = require('./schema/loginhelpcenterSchema');
const initMapSchema = require('./schema/mapSchema');
const initMentorshipSchema = require('./schema/mentorshipSchema');
const initPrivacyPolicySchema = require('./schema/privacypolicySchema');
const initQuestionsSchema = require('./schema/questionsSchema');
const initSchoolsSchema = require('./schema/schoolsSchema');
const initStoriesSchema = require('./schema/storiesSchema');
const initTaxSchema = require('./schema/taxSchema');
const initTermServiceSchema = require('./schema/termserviceSchema');
const initUsersSchema = require('./schema/usersSchema');
const initSupportSchema = require('./schema/supportSchema');

// ------------------------------
// Middleware
// ------------------------------

app.use(session({ 
  secret: 'your_secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

app.use(footerData);
app.use(methodOverride('_method'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(adminSettingsMiddleware);
// ✅ Attach logged-in user (JWT-based)
app.use(optionalUser);

// ✅ Make user available to all EJS templates
app.use((req, res, next) => {
  res.locals.user = req.user || null;
  next();
});

// ------------------------------
// View Engine
// ------------------------------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// Serve all uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Optional alias for images
app.use('/images', express.static(path.join(__dirname, 'public/uploads')));

app.use('/uploads', express.static('uploads'));


// ------------------------------
// Routes
// ------------------------------
const admincategoriesRoutes = require('./routes/admincategoriesRoutes');
const adminsignupRoutes = require('./routes/adminsignupRoutes');
const signupRoutes = require('./routes/signupRoutes');
const loginRoutes = require('./routes/loginRoutes');
const homeRoutes = require('./routes/homeRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const questionsRoutes = require('./routes/questionsRoutes');
const submitquestionRoutes = require('./routes/submitquestionRoutes');
const submitcommunityquestionRoutes = require('./routes/submitcommunityquestionRoutes');
const citygroupRoutes = require('./routes/citygroupRoutes');
const contactRoutes = require('./routes/contactRoutes');
const profileRoutes = require('./routes/profileRoutes');
const editprofileRoutes = require('./routes/editprofileRoutes');
const cmsRoutes = require('./routes/cmsRoutes');
const adminManageRoutes = require('./routes/adminmanageRoutes');
const adminfeedbackRoutes = require('./routes/adminfeedbackRoutes');
const adminquestionsRoutes = require('./routes/adminquestionsRoutes');
const communityRoutes = require('./routes/communityRoutes');
const educationRoutes = require('./routes/educationRoutes');
const mapRoutes = require('./routes/mapRoutes');
const hillsRoutes = require('./routes/hillsRoutes');
const healthRoutes = require('./routes/healthRoutes');
const schoolRoutes = require('./routes/schoolRoutes');
const housingRoutes = require('./routes/housingRoutes');
const jobRoutes = require('./routes/jobRoutes');
const exploreRoutes = require('./routes/exploreRoutes');
const taxRoutes = require('./routes/taxRoutes');
const helpcenterRoutes = require('./routes/helpcenterRoutes');
const termservicesRoutes = require('./routes/termserviceRoutes');
const privacypolicyRoutes = require('./routes/privacypolicyRoutes');
const forumRoutes = require('./routes/forumRoutes');
const groupsRoutes = require('./routes/groupsRoutes');
const mentorshipRoutes = require('./routes/mentorshipRoutes');
const storiesRoutes = require('./routes/storiesRoutes');
const joincommunityRoutes = require('./routes/joincommunityRoutes');
const adminRoutes = require('./routes/adminRoutes');
const adminloginRoutes = require('./routes/adminloginRoutes');
const blockedusersRoutes = require('./routes/blockedusersRoutes');
const adminsettingsRoutes = require('./routes/adminsettingsRoutes');
const adminprofileRoutes = require('./routes/adminprofileRoutes');
const adminmentorRoutes = require('./routes/adminmentorRoutes');
const admincontactRoutes = require('./routes/admincontactRoutes');
const supportRoutes = require('./routes/supportRoutes');
const adminsupportRoutes = require('./routes/adminsupportRoutes');
const feedback = require('./routes/feedback');
const logoutRoutes = require('./routes/logoutRoutes');
const admincommunityRoutes = require('./routes/admincommunityRoutes');
const cmscommunityRoutes = require('./routes/cmscommunityRoutes');
const addmentorRoutes = require('./routes/addmentorRoutes');
const updatecategoryRoutes = require('./routes/updatecategoryRoutes');

// Use middleware and routes
app.use('/updatecategory', updatecategoryRoutes);
app.use('/addmentor', addmentorRoutes);
app.use('/admincommunity', admincommunityRoutes);
app.use('/cmscommunity', cmscommunityRoutes);
app.use('/', logoutRoutes);
app.use(fetchCategories);
app.use('/', feedback);
app.use('/adminsupport', adminsupportRoutes);
app.use('/questtion-details', questionsRoutes);
app.use('/support', supportRoutes);
app.use('/admincontact', admincontactRoutes);
app.use('/adminmentor', adminmentorRoutes);
app.use('/', adminprofileRoutes);
app.use('/', adminsettingsRoutes);
app.use('/', taxRoutes);
app.use('/', blockedusersRoutes);
app.use('/', adminloginRoutes);
app.use('/', adminRoutes);
app.use('/', adminsignupRoutes);
app.use('/', termservicesRoutes);
app.use('/', privacypolicyRoutes);
app.use('/', joincommunityRoutes);
app.use('/stories', storiesRoutes);
app.use('/mentorship', mentorshipRoutes);
app.use('/groups', groupsRoutes);
app.use('/forum', forumRoutes);
app.use('/', helpcenterRoutes);
app.use('/', exploreRoutes);
app.use('/', hillsRoutes);
app.use('/', healthRoutes);
app.use('/', schoolRoutes);
app.use('/', housingRoutes);
app.use('/', mapRoutes);
app.use('/', educationRoutes);
app.use('/community', communityRoutes);
app.use('/admincategories', admincategoriesRoutes);
app.use("/", adminfeedbackRoutes);
app.use('/adminmanage', adminManageRoutes); 
app.use('/', signupRoutes);
app.use('/', loginRoutes);
app.use('/', homeRoutes);
app.use('/categories', categoryRoutes);
app.use('/questions', questionsRoutes);
app.use('/feedback', feedbackRoutes);
app.use('/submit', submitquestionRoutes);
app.use('/submit-community-question', submitcommunityquestionRoutes);
app.use('/submit-city-group', citygroupRoutes);     
app.use('/contact', contactRoutes);
app.use('/', profileRoutes);
app.use('/profile', editprofileRoutes);
app.use('/job', jobRoutes);
app.use('/', cmsRoutes);
app.use('/adminquestions', adminquestionsRoutes);

// ------------------------------
// Admin Routes
// ------------------------------
app.get('/adminprofile', isAdminLoggedIn, (req, res) => {
  res.render("adminprofile", { username: req.session.adminUsername });
});

app.get('/adminsettings', isAdminLoggedIn, (req, res) => {
  res.render("adminsettings", { username: req.session.adminUsername });
});

app.get('/adminmanage', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM users');
    res.render('adminmanage', { users: rows });
  } catch (err) {
    console.error(err);
    res.render('adminmanage', { users: [] });
  }
});

app.get('/blockedusers', isAdminLoggedIn, (req, res) => {
  res.render("blockedusers", { username: req.session.adminUsername });
});

app.get('/cms', isAdminLoggedIn, async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT content FROM home WHERE section = 'category'`);
    const categories = rows.length ? JSON.parse(rows[0].content) : [];
    res.render("cms", { username: req.session.adminUsername, categories });
  } catch (err) {
    console.error("Error loading CMS:", err);
    res.render("cms", { username: req.session.adminUsername, categories: [] });
  }
});

app.get('/adminlogin', isAdminLoggedOut, (req, res) => res.render('adminlogin'));
app.get('/adminsignup', isAdminLoggedOut, (req, res) => res.render('adminsignup'));
app.get('/adminforgetpassword', isAdminLoggedOut, (req, res) => res.render('adminforgetpassword'));

// Admin Logout
app.get('/adminlogout', (req, res) => {
  req.session.destroy(err => {
    if (err) console.error(err);
    res.redirect('/adminlogin');
  });
});

// ------------------------------
// User Auth Routes
// ------------------------------
app.get('/login', isLoggedOut, (req, res) => res.render('login'));
app.get('/signup', isLoggedOut, (req, res) => res.render('signup'));
app.get('/forgetpassword', isLoggedOut, (req, res) => res.render('forgetpassword'));
app.get('/loginhelpcenter', isLoggedOut, (req, res) => res.render('loginhelpcenter'));

// ------------------------------
// User Pages (Publicly Viewable)
// ------------------------------
app.get('/', (req, res) => res.render("home", { username: req.session?.userUsername || null }));

app.get('/categories', async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM categories`);
    res.render('categories', { username: req.session?.userUsername || null, categories: rows });
  } catch (err) {
    console.error("Error fetching categories:", err);
    res.status(500).send("Server error");
  }
});

app.get('/health', (req,res) => res.render('health', { username: req.session?.userUsername || null }));
app.get('/school', (req,res) => res.render('school', { username: req.session?.userUsername || null }));
app.get('/housing', (req,res) => res.render('housing', { username: req.session?.userUsername || null }));
app.get('/tax', (req,res) => res.render('tax', { username: req.session?.userUsername || null }));
app.get('/map', (req,res) => res.render('map', { username: req.session?.userUsername || null }));
app.get('/hills', (req,res) => res.render('hills', { username: req.session?.userUsername || null }));
app.get('/helpcenter', (req,res) => res.render('helpcenter', { username: req.session?.userUsername || null }));
app.get('/termservice', (req,res) => res.render('termservice', { username: req.session?.userUsername || null }));
app.get('/privacypolicy', (req,res) => res.render('privacypolicy', { username: req.session?.userUsername || null }));
app.get('/joincommunity', (req,res) => res.render('joincommunity', { username: req.session?.userUsername || null }));
app.get('/groups', (req, res) => res.render('groups', { username: req.session?.userUsername || null }));

// ✅ Keep posting/reply routes protected
app.use('/submit', isLoggedIn, submitquestionRoutes);
app.use('/submit-community-question', isLoggedIn, submitcommunityquestionRoutes);
app.use('/submit-city-group', isLoggedIn, citygroupRoutes);

// ✅ JWT-based logout (fixed)
app.get('/logout', (req, res) => {
  res.clearCookie('token');
  req.session.destroy(() => {
    res.redirect('/');
  });
});

// ------------------------------
// Initialize all schemas and start server
// ------------------------------
async function initSchemas() {
  try {
    await initAdminSchema();
    await initAdminFeedbackSchema();
    await initAdminForgetPasswordSchema();
    await initAdminManageSchema();
    await initAdminQuestionsSchema();
    await initAdminSettingSchema();
    await initCategoriesSchema();
    await initCmsSchema();
    await initContactSchema();
    await initEducationSchema();
    await initExploreSchema();
    await initForumSchema();
    await initGroupsSchema();
    await initHealthSchema();
    await initHelpCenterSchema();
    await initHillsSchema();
    await initHomeSchema();
    await initHousingSchema();
    await initJobSchema();
    await initJoinCommunitySchema();
    await initLoginHelpCenterSchema();
    await initMapSchema();
    await initMentorshipSchema();
    await initPrivacyPolicySchema();
    await initQuestionsSchema();
    await initSchoolsSchema();
    await initStoriesSchema();
    await initTaxSchema();
    await initTermServiceSchema();
    await initUsersSchema();
    await initSupportSchema();
    console.log('✅ All schemas initialized successfully!');
  } catch (err) {
    console.error('❌ Error initializing schemas:', err);
    process.exit(1);
  }
}

(async () => {
  await initSchemas();
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
})();
