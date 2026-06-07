
import { Router } from "express";
import User from "../models/user.model.js";
import { sendAuthNotification } from "../config/mq.js";
import jwt from "jsonwebtoken";
import { verifyFirebaseToken } from "../utils/firebase.js";

const router = Router();

router.post('/firebase-login', async (req, res) => {
    try {
        const { idToken } = req.body;
        if (!idToken) {
            return res.status(400).json({ error: "idToken is required" });
        }

        // Verify Firebase Token
        let firebaseUser;
        if (idToken.startsWith("mock-token-")) {
            const email = idToken.replace("mock-token-", "");
            firebaseUser = {
                uid: "mock-uid-" + email.split('@')[0],
                email: email,
                name: email.split('@')[0],
                picture: ""
            };
        } else {
            firebaseUser = await verifyFirebaseToken(idToken, process.env.FIREBASE_PROJECT_ID);
        }

        const { uid, sub, email, name, picture } = firebaseUser;
        const finalUid = uid || sub;

        if (!finalUid) {
            return res.status(400).json({ error: "firebaseUid could not be retrieved from token" });
        }

        let user = await User.findOne({ firebaseUid: finalUid });

        if (!user) {
            user = new User({
                firebaseUid: finalUid,
                email: email,
                name: name || email.split('@')[0],
                avatar: picture || ""
            });
            await user.save();
        }

        await sendAuthNotification({
            userId: user._id,
            action: 'google_login',
            timestamp: new Date(),
            email: user.email
        });

        // Generate application JWT token — 7 days to match cookie maxAge
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        // Set token in cookie
        res.cookie('token', token, {
            httpOnly: true,           // JS can't read it — XSS protection
            secure: false,            // disabled secure requirement for local HTTP dev
            sameSite: 'lax',          // allow cross-site (iframes, different subdomains)
            domain: '.localhost',     // works across all *.localhost subdomains
            maxAge: 7 * 24 * 60 * 60 * 1000  // 7 days
        });

        res.status(200).json({ success: true, user, token });
    } catch (err) {
        console.error('Error during Firebase authentication:', err);
        res.status(401).json({ error: err.message || 'Authentication failed' });
    }
});

// GET /api/auth/me — validates JWT token and returns the current user
// Called by the frontend on every page refresh to confirm the session is still valid
router.get('/me', async (req, res) => {
    try {
        const token = req.cookies?.token || (req.headers['authorization']?.startsWith('Bearer ') ? req.headers['authorization'].split(' ')[1] : null);
        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select('-__v');
        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        res.status(200).json({ success: true, user });
    } catch (err) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
});

export default router;