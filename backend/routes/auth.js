const { Router } = require("express");
const bcrypt = require("bcrypt");
const prisma = require("../prisma");
const { signToken } = require("../utils/jwt");
const { sendWelcomeEmail, sendOTPEmail } = require("../utils/email");

const router = Router();

/* =====================================
   REGISTER → SEND OTP (NO USER CREATED)
===================================== */
router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ error: "Email already exists" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await prisma.emailOTP.upsert({
      where: { email },
      update: {
        otp,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000)
      },
      create: {
        email,
        otp,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000)
      }
    });

    await sendOTPEmail(email, otp);

    res.json({ success: true, message: "OTP sent to email" });
  } catch (err) {
    console.error("REGISTER OTP ERROR:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/* =====================================
   VERIFY OTP → CREATE ACCOUNT
===================================== */
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, password, name, otp } = req.body;

    if (!email || !password || !otp) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const record = await prisma.emailOTP.findUnique({
      where: { email }
    });

    if (
      !record ||
      record.otp !== otp ||
      record.expiresAt < new Date()
    ) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    const hashed = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        name
      }
    });

    await prisma.emailOTP.delete({ where: { email } });

    // ⚠️ Email should NEVER block login
    try {
      await sendWelcomeEmail(email, name);
    } catch (e) {
      console.warn("Welcome email failed:", e);
    }

    const token = signToken({ userId: user.id });

   const isProd = process.env.NODE_ENV === "production";

res.cookie("token", token, {
  httpOnly: true,
  secure: isProd,            
  sameSite: isProd ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000
});


    res.json({
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (err) {
    console.error("VERIFY OTP ERROR:", err);

    if (err.code === "P2002") {
      return res.status(400).json({ error: "Email already exists" });
    }

    res.status(500).json({ error: "Internal server error" });
  }
});

/* =====================================
   LOGIN (UNCHANGED)
===================================== */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = signToken({ userId: user.id });

   const isProd = process.env.NODE_ENV === "production";

res.cookie("token", token, {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000
});


    res.json({
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/* =====================================
   LOGOUT (UNCHANGED)
===================================== */
router.post("/logout", (_, res) => {
  res.clearCookie("token", {
  secure: true,
  sameSite: "none"
});

  res.json({ success: true });
});

module.exports = router;