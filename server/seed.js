import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User, Auction } from "./models.js";

const DAY = 864e5;
const bid = (bidder, amount, minsAgo = 30) => ({
  bidder,
  amount,
  createdAt: new Date(Date.now() - minsAgo * 6e4),
});
const img = (seed) => `https://picsum.photos/seed/${seed}/900/600`;

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany({}), Auction.deleteMany({})]);
  console.log("Cleared old data");

  const password = await bcrypt.hash("password123", 10);
  const [alice, bob, carla] = await User.insertMany([
    { name: "Alice Morgan", email: "alice@example.com", password },
    { name: "Bob Chen", email: "bob@example.com", password },
    { name: "Carla Diaz", email: "carla@example.com", password },
  ]);

  const items = [
    {
      title: "Vintage Leica M3 Camera",
      category: "Collectibles",
      image: img("leica"),
      description:
        "Fully serviced 1960s Leica M3 body with a clean rangefinder and original leatherette. Includes a 50mm Summicron lens.",
      startingPrice: 800,
      seller: alice._id,
      endsAt: Date.now() + 2 * DAY,
      bids: [bid(bob._id, 950, 90), bid(carla._id, 1100, 15)],
    },
    {
      title: "Oil Painting — Sunset Coast",
      category: "Art",
      image: img("painting"),
      description:
        "Original oil on canvas, 60 × 80 cm, signed by the artist. Hand-framed in walnut.",
      startingPrice: 300,
      seller: bob._id,
      endsAt: Date.now() + 4 * DAY,
      bids: [],
    },
    {
      title: 'MacBook Pro 16" M3 Max',
      category: "Electronics",
      image: img("macbook"),
      description:
        "Excellent condition, 36GB RAM, 1TB SSD. Under AppleCare until 2027. Original box included.",
      startingPrice: 1500,
      seller: carla._id,
      endsAt: Date.now() + 1 * DAY,
      bids: [bid(alice._id, 1700, 5)],
    },
    {
      title: "Mid-Century Accent Chair",
      category: "Home",
      image: img("chair"),
      description:
        "Walnut frame with a teal boucle seat. Solid and comfortable, minor wear on one armrest.",
      startingPrice: 220,
      seller: alice._id,
      endsAt: Date.now() + 3 * DAY,
      bids: [bid(bob._id, 260, 120)],
    },
    {
      title: "Limited Sneaker Drop — Size 10",
      category: "Fashion",
      image: img("sneakers"),
      description:
        "Deadstock, never worn, with original tags and box. Authenticity receipt included.",
      startingPrice: 180,
      seller: bob._id,
      endsAt: Date.now() + 12 * 36e5,
      bids: [bid(carla._id, 240, 200), bid(alice._id, 310, 10)],
    },
    {
      title: "Restored 1967 Vespa 150",
      category: "Vehicles",
      image: img("vespa"),
      description:
        "Frame-off restoration completed in 2024. Runs well, new tyres, and fresh paint in original cream.",
      startingPrice: 2500,
      seller: carla._id,
      endsAt: Date.now() + 6 * DAY,
      bids: [],
    },
    {
      title: "Rare Pokémon Card Lot",
      category: "Collectibles",
      image: img("cards"),
      description:
        "Lot of 12 vintage holo cards, sleeved and graded where noted. Ended auction for demo.",
      startingPrice: 400,
      seller: alice._id,
      endsAt: Date.now() - 1 * DAY,
      bids: [bid(bob._id, 520, 1440)],
    },
    {
      title: "Wireless Noise-Cancelling Headphones",
      category: "Electronics",
      image: img("headphones"),
      description:
        "Lightly used for two months. Battery health above 95 percent. Ended auction for demo.",
      startingPrice: 120,
      seller: bob._id,
      endsAt: Date.now() - 2 * DAY,
      bids: [],
    },
  ].map((o) => ({
    ...o,
    currentPrice: o.bids.at(-1)?.amount ?? o.startingPrice,
  }));

  await Auction.insertMany(items);
  console.log(`Seeded 3 users and ${items.length} auctions`);
  console.log(
    "Login with alice@example.com / bob@example.com / carla@example.com — password: password123",
  );
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
