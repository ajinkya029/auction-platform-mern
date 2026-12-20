import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

const bidSchema = new mongoose.Schema(
  {
    bidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);

const auctionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, default: "Other", index: true },
    image: { type: String, default: "" },
    startingPrice: { type: Number, required: true, min: 0 },
    currentPrice: { type: Number, default: 0 },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    endsAt: { type: Date, required: true, index: true },
    bids: [bidSchema],
  },
  { timestamps: true },
);

auctionSchema.virtual("status").get(function () {
  return new Date() >= this.endsAt ? "ended" : "live";
});
auctionSchema.set("toJSON", { virtuals: true });

export const User = mongoose.model("User", userSchema);
export const Auction = mongoose.model("Auction", auctionSchema);
