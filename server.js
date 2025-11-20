// server.js
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import { DomNotionPage } from "./models/domnotionpage.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/notion_export";

app.use(cors());
app.use(express.json());

// optional but useful: disable mongoose buffering so errors are immediate
mongoose.set("bufferCommands", false);

// log every request
app.use((req, res, next) => {
  console.log(`➡ ${req.method} ${req.url}`);
  next();
});

// mongo connection events
mongoose.connection.on("connected", () => {
  console.log("✅ MongoDB connected");
});
mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB connection error:", err);
});

// ---------- ROUTES ----------

// list all docs (for debugging / frontend sidebar)
app.get("/api/dom-pages", async (req, res) => {
  const docs = await DomNotionPage.find({}, { _id: 1, title: 1 }).lean();
  res.json(docs);
});

// get single page
app.get("/api/dom-pages/:id", async (req, res) => {
  const rawId = req.params.id.trim();
  console.log("🔎 GET /api/dom-pages/:id", rawId);

  if (!mongoose.Types.ObjectId.isValid(rawId)) {
    return res.status(400).json({ error: "Invalid id format", id: rawId });
  }

  const page = await DomNotionPage.findById(rawId).lean();
  if (!page) {
    return res.status(404).json({ error: "DOM page not found", id: rawId });
  }

  res.json(page);
});

// update title (or any field you send in body)
app.put("/api/dom-pages/:id", async (req, res) => {
  const rawId = req.params.id.trim();
  console.log("📝 PUT /api/dom-pages/:id", rawId, req.body);

  if (!mongoose.Types.ObjectId.isValid(rawId)) {
    return res.status(400).json({ error: "Invalid id format", id: rawId });
  }

  try {
    const update = req.body; // e.g. { title: "new title" }

    const page = await DomNotionPage.findByIdAndUpdate(
      rawId,
      { $set: update },
      { new: true, runValidators: true }
    ).lean();

    if (!page) {
      return res.status(404).json({ error: "DOM page not found", id: rawId });
    }

    console.log("✅ Updated document title:", page.title);
    res.json(page);
  } catch (err) {
    console.error("💥 Error in PUT /api/dom-pages/:id", err);
    res.status(500).json({ error: err.message });
  }
});

// ---------- START AFTER CONNECT ----------

async function start() {
  try {
    console.log("🔌 Connecting to Mongo:", MONGO_URI);
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000, // fail fast if server unreachable
    });

    console.log("🚀 Starting Express server…");
    app.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to connect to MongoDB:", err);
    process.exit(1);
  }
}

start();
