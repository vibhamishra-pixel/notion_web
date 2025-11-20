
import mongoose from "mongoose";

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

export const DomNotionPage = mongoose.model(
  "DomNotionPage",
  DomNotionPageSchema
);
