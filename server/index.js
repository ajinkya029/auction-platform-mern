import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import router from "./routes.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", router);
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  const status =
    err.name === "CastError" || err.name === "ValidationError" ? 400 : 500;
  if (status === 500) console.error(err);
  res
    .status(status)
    .json({ message: status === 500 ? "Server error" : err.message });
});

mongoose.connect(process.env.MONGO_URI).then(() => {
  app.listen(process.env.PORT || 5000, () =>
    console.log(`API running on port ${process.env.PORT || 5000}`),
  );
});
