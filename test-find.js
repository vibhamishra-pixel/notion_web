
import mongoose from "mongoose";

const MONGO_URI = "mongodb://127.0.0.1:27017/notion_dump"; 
const SpanSchema = new mongoose.Schema(
  {
    text: String,
    tag: String,
    className: String,
    href: String,
    color: String,
    backgroundColor: String,
    fontWeight: String,
    fontStyle: String,
    textDecoration: String,
    isBold: Boolean,
    isItalic: Boolean,
    isUnderline: Boolean,
    isStrike: Boolean,
    isHighlight: Boolean
  },
  { _id: false }
);

const BlockSchema = new mongoose.Schema(
  {
    block_id: String,
    type: String,
    text: String,
    html: String,
    outer_html: String,
    spans: [SpanSchema]
  },
  { _id: false }
);

const DomNotionPageSchema = new mongoose.Schema(
  {
    page_url: String,
    title: String,
    blocks: [BlockSchema]
  },
  {
    collection: "pages",
    timestamps: true
  }
);

const DomNotionPage = mongoose.model("DomNotionPage", DomNotionPageSchema);

async function main() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to Mongo:", mongoose.connection.db.databaseName);

    
    const docs = await DomNotionPage.find({}, "_id title page_url")
      .limit(5)
      .lean();

    console.log("📄 First docs:");
    console.log(docs);

    
    const id = "691c6b1ebe136b8e65410284"; 

    const one = await DomNotionPage.findById(id);
    console.log("🔎 Result of findById:", one ? "FOUND" : "NOT FOUND");
    if (one) {
      console.log({
        _id: one._id.toString(),
        title: one.title,
        page_url: one.page_url
      });
    }

    await mongoose.disconnect();
    console.log("🔚 Done");
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

main();
