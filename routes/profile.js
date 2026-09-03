const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const { isLoggedIn, isMyProfile} = require("../middleware/auth");
const db = require("../conf/database");
const {getProfilePictureById, getAllUsers, getAllUsersInformation, getUserInformationById, getProfileById} = require("../middleware/posts");

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/images/profile');  // Destination folder for uploaded images
    },
    filename: function (req, file, cb) {
        const userId = req.session.user.userId;  // Logged-in user (isLoggedIn runs before the uploader)
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;  // Avoid overwriting on re-upload
        const fileExt = path.extname(file.originalname) || `.${file.mimetype.split("/")[1]}`;
        cb(null, `profile-${userId}-${uniqueSuffix}${fileExt}`);
    }
});

const uploader = multer({ storage: storage });

// Route to handle profile picture upload and update
router.post('/edit', isLoggedIn, uploader.single('profilePicUpload'), async function (req, res, next) {
    const userId = req.session.user.userId;  // Get the logged-in user's ID from the session
    const profilepicture = req.file ? req.file.path : null;  // Get the uploaded file's path

    try {
        // Ensure the file was uploaded and exists
        if (!profilepicture) {
            req.flash('error', 'Please upload a valid image.');
            return res.redirect('/profile');
        }

        // Update the user's profile picture in the database
        const [resultObj] = await db.query(
            `UPDATE users SET profilepicture = ? WHERE id = ?`,
            [profilepicture, userId]
        );

        if (resultObj.affectedRows === 1) {
            req.flash("success", "Profile picture updated successfully.");
            return req.session.save((err) => {
                if (err) return next(err);
                return res.redirect(`/profile/${userId}`);
            });
        } else {
            req.flash("error", "Failed to update profile picture.");
            return res.redirect('/profile');
        }
    } catch (err) {
        return next(err);
    }
});

router.get('/:id(\\d+)', isLoggedIn, getProfileById, async function (req, res, next) {
        // Render the profile template and pass the user data to it
        const infoArray = res.locals.userArray;

        res.render('profile', {
            infoArray,
            title: 'User Profile',  // Additional data if needed
            showNav: true,  // You can pass other flags like showNav, etc.
            showHeader: false,
            showProfileCard:true,
        });

});

router.get('/:id/edit', isLoggedIn, isMyProfile, async function (req, res, next) {
    const userId = req.params.id;

    try {
        const [rows, _] = await db.execute(`
            SELECT id, username, email, display_name, profilepicture
            FROM users 
            WHERE id = ?;
        `, [userId]);

        const user = rows[0];

        if (!user) {
            req.flash('error', 'User not found.');
            return res.redirect('/profile/' + userId);
        }

        // Render the edit profile page, passing the user data to the template
        res.render('editProfile', {
            title: 'Edit Profile',
            showNav: true,
            user: user
        });
    } catch (err) {
        next(err);
    }
});

// POST route for updating profile
router.post('/:id/edit', isLoggedIn, isMyProfile, uploader.single('profilePicUpload'), async function (req, res, next) {
    const userId = req.params.id;
    const { username, email, display_name } = req.body;
    const profilepicture = req.file ? req.file.path : null;  // Get the uploaded file's path if it exists

    try {
        // Base query for updating username, email, and display_name
        let query = `
            UPDATE users 
            SET username = ?, email = ?, display_name = ?`;
        let params = [username, email, display_name];

        // If a profile picture was uploaded, add it to the query
        if (profilepicture) {
            query += `, profilepicture = ?`;
            params.push(profilepicture);
        }

        // Complete the query with the WHERE clause
        query += ` WHERE id = ?;`;
        params.push(userId);

        // Execute the query
        const [result] = await db.execute(query, params);

        // Check if the update was successful
        if (result.affectedRows === 0) {
            req.flash('error', 'Failed to update profile.');
            return res.redirect('/profile/' + userId + '/edit');
        }

        req.flash('success', 'Profile updated successfully.');
        res.redirect('/profile/' + userId);
    } catch (err) {
        next(err);
    }
});

module.exports = router;








module.exports = router;
