// import-dom-json.js
import fs from "fs";
import mongoose from "mongoose";
import dotenv from "dotenv";
import * as cheerio from "cheerio";
import { DomNotionPage } from "./models/domnotionpage.js";

dotenv.config();

const { MONGO_URI } = process.env;

function analyzeHtml(html_block) {
  const $ = cheerio.load(html_block);

  const hasBold      = $("strong, b").length > 0;
  const hasUnderline = $("u").length > 0;
  const hasStrike    = $("s, del").length > 0;
  const hasColor     = $('[style*="color:"]').length > 0;
  const hasHighlight = $('[style*="background-color:"]').length > 0;
  const hasLink      = $("a").length > 0;

  return {
    has_bold: hasBold,
    has_underline: hasUnderline,
    has_strike: hasStrike,
    has_color: hasColor,
    has_highlight: hasHighlight,
    has_link: hasLink
  };
}

async function main() {
  // 1. Read JSON dumped from Notion DOM
  const raw = fs.readFileSync("./dompage.json", "utf8");
  const payload = JSON.parse(raw);

  // 2. Map blocks + compute flags from HTML tags
  const mappedBlocks = (payload.blocks || []).map(b => ({
    block_id: b.block_id || null,
    type: b.type || null,
    html: b.html || "",
    outer_html: b.outer_html || "",
    text: b.text || "",
    flags: analyzeHtml(b.outer_html || b.html || "")
  }));

  const doc = {
    page_url: payload.page_url,
    title: payload.title || "",
    blocks: mappedBlocks
  };

  // 3. Save to Mongo
  await mongoose.connect(MONGO_URI);
  console.log("✅ Mongo connected");

  const saved = await DomNotionPage.findOneAndUpdate(
    { page_url: doc.page_url },
    doc,
    { upsert: true, new: true }
  );

  console.log(`✅ Stored DOM page: ${saved.title || saved.page_url}`);
  console.log(`📦 Blocks stored: ${saved.blocks.length}`);

  await mongoose.disconnect();
  console.log("🔚 Mongo disconnected");
}

main().catch(err => {
  console.error("❌ Fatal error:", err);
  process.exit(1);
});
