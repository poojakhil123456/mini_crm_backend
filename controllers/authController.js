const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { asyncWrap } = require("../middleware/errorHandler");

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const toPublic = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

exports.signup = asyncWrap(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ msg: "name, email and password are required" });
  }

  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(409).json({ msg: "Email already registered" });
  }


  let assignedRole = "user";
  if (role === "admin") {
    const adminExists = await User.exists({ role: "admin" });
    if (!adminExists) assignedRole = "admin";
  }

  const user = await User.create({ name, email, password, role: assignedRole });

  res.status(201).json({
    msg: "Signup success",
    token: signToken(user),
    user: toPublic(user),
  });
});

exports.login = asyncWrap(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ msg: "email and password are required" });
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return res.status(401).json({ msg: "Invalid credentials" });
  }

  const ok = await user.comparePassword(password);
  if (!ok) {
    return res.status(401).json({ msg: "Invalid credentials" });
  }

  res.json({
    msg: "Login success",
    token: signToken(user),
    user: toPublic(user),
  });
});

exports.me = asyncWrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ msg: "User not found" });
  res.json({ user: toPublic(user) });
});
