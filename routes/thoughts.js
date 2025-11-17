const express = require("express");
const router = express.Router();
const db = require("../conf/database");
const { isLoggedIn } = require("../middleware/auth");
const {getAllThoughts} = require("../middleware/posts");


// --- GET /thoughts  → list all thoughts ---
router.get("/", getAllThoughts, (req, res) => {
    res.render("thoughts", {
        title: "All Thoughts",
        showNav: true,
        showHeader: false,
        showThoughts: true,
        thoughts: res.locals.thoughts
    });
});

// --- GET /thoughts/new → render form (place BEFORE :id) ---
router.get("/new", isLoggedIn, (req, res) => {
    // adjust view name to your file (e.g., "newthought" or "thoughts/new")
    res.render("newthought", {
        title: "Create a Thought",
        showNav: true,
        showHeader: false
    });
});

// --- POST /thoughts ---
router.post("/", isLoggedIn, async (req, res, next) => {
    const userId = req.session.user.userId;
    const { title, description, textpost } = req.body;

    if (!title || !textpost) {
        req.flash("error", "Post must have a title and body.");
        return req.session.save(err => {
            if (err) return next(err);
            return res.redirect("/thoughts/new"); // was /thoughts
        });
    }

    try {
        const [resultObj] = await db.query(
            `INSERT INTO thoughts (title, description, textpost, fk_user_id)
       VALUES (?, ?, ?, ?)`,
            [title, description || null, textpost, userId]
        );

        const ok = resultObj.affectedRows === 1;
        req.flash(ok ? "success" : "error", ok ? "Your thought has been created." : "Your thought could not be created.");
        return req.session.save(err => {
            if (err) return next(err);
            return res.redirect(ok ? `/thoughts/${resultObj.insertId}` : "/thoughts/new");
        });
    } catch (err) {
        next(err);
    }
});

// --- GET /thoughts/:id → single thought (restrict id to digits) ---
router.get("/:id(\\d+)", async (req, res, next) => {
    const thoughtId = req.params.id;
    try {
        const [rows] = await db.query(
            `SELECT t.*, u.username
         FROM thoughts t
         JOIN users u ON t.fk_user_id = u.id
        WHERE t.id = ?`,
            [thoughtId]
        );

        if (rows.length === 0) {
            return next(new Error(`Thought with ID ${thoughtId} not found.`));
        }

        const thought = rows[0];
        res.render("singlethought", {
            title: thought.title,
            thought,
            showNav: true,
            showHeader: false
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
