import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, Auction } from "./models.js";

const router = Router();
const sign = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Adds bidCount and winner (highest bidder once the auction has ended)
const format = (a) => {
  const o = a.toJSON();
  const last = a.bids.at(-1);
  o.bidCount = a.bids.length;
  o.winner = a.status === "ended" && last ? last.bidder : null;
  return o;
};

export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Please log in first" });
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ message: "Session expired, please log in again" });
  }
}

// ---------- Auth ----------
router.post("/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res
      .status(400)
      .json({
        message: "Name, email and a password of 6+ characters are required",
      });
  if (await User.exists({ email: email.toLowerCase() }))
    return res
      .status(409)
      .json({ message: "That email is already registered" });
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
  });
  res.status(201).json({ token: sign(user), user: publicUser(user) });
});

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).select(
    "+password",
  );
  if (!user || !(await bcrypt.compare(password || "", user.password)))
    return res.status(401).json({ message: "Incorrect email or password" });
  res.json({ token: sign(user), user: publicUser(user) });
});

router.get("/auth/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: "Account not found" });
  res.json({ user: publicUser(user) });
});

// ---------- Auctions ----------
router.get("/auctions", async (req, res) => {
  const { search = "", category, status } = req.query;
  const filter = {};
  if (search)
    filter.title = {
      $regex: escapeRegex(String(search).trim()),
      $options: "i",
    };
  if (category && category !== "All") filter.category = category;
  if (status === "live") filter.endsAt = { $gt: new Date() };
  if (status === "ended") filter.endsAt = { $lte: new Date() };
  const auctions = await Auction.find(filter).sort({ endsAt: 1 }).limit(100);
  res.json(auctions.map(format));
});

router.get("/auctions/:id", async (req, res) => {
  const a = await Auction.findById(req.params.id)
    .populate("seller", "name")
    .populate("bids.bidder", "name");
  if (!a) return res.status(404).json({ message: "Auction not found" });
  res.json(format(a));
});

router.post("/auctions", requireAuth, async (req, res) => {
  const { title, description, category, image, startingPrice, endsAt } =
    req.body;
  if (
    !title ||
    !description ||
    !(Number(startingPrice) >= 0) ||
    !(new Date(endsAt) > new Date())
  )
    return res
      .status(400)
      .json({
        message: "Fill every field and choose an end date in the future",
      });
  const a = await Auction.create({
    title,
    description,
    category,
    image,
    startingPrice: Number(startingPrice),
    currentPrice: Number(startingPrice),
    endsAt,
    seller: req.userId,
  });
  res.status(201).json(format(a));
});

router.post("/auctions/:id/bids", requireAuth, async (req, res) => {
  const amount = Number(req.body.amount);
  const a = await Auction.findById(req.params.id);
  if (!a) return res.status(404).json({ message: "Auction not found" });
  if (new Date() >= a.endsAt)
    return res.status(400).json({ message: "This auction has already ended" });
  if (a.seller.equals(req.userId))
    return res
      .status(400)
      .json({ message: "You can't bid on your own listing" });
  const min = a.bids.length ? a.currentPrice + 1 : a.startingPrice;
  if (!(amount >= min))
    return res
      .status(400)
      .json({ message: `Your bid must be at least $${min}` });
  a.bids.push({ bidder: req.userId, amount });
  a.currentPrice = amount;
  await a.save();
  await a.populate([
    { path: "seller", select: "name" },
    { path: "bids.bidder", select: "name" },
  ]);
  res.status(201).json(format(a));
});

// ---------- Dashboard ----------
router.get("/my/auctions", requireAuth, async (req, res) => {
  const list = await Auction.find({ seller: req.userId }).sort({ endsAt: 1 });
  res.json(list.map(format));
});

router.get("/my/bids", requireAuth, async (req, res) => {
  const list = await Auction.find({ "bids.bidder": req.userId }).sort({
    endsAt: 1,
  });
  res.json(
    list.map((a) => ({
      ...format(a),
      leading: a.bids.at(-1).bidder.equals(req.userId),
    })),
  );
});

export default router;
