import os
from bson import ObjectId
from flask import Flask, jsonify, request
from flask import Response
from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime

# Load env vars
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/notion_dump")
PORT = int(os.getenv("PORT", 4000))

# Flask app
app = Flask(__name__)

# ----- MongoDB connection -----
client = MongoClient(MONGO_URI)
db = client.get_database()  # uses the DB from URI (notion_dump)
collection = db["pages"]    # like collection: "pages"

print("==================================================")
print("✅ MongoDB connected")
print("   URI     :", MONGO_URI)
print("   DB name :", db.name)
print("==================================================")
print("📂 Collections in this DB:", db.list_collection_names())
total_docs = collection.count_documents({})
print("📄 DomNotionPage documents count:", total_docs)
print("==================================================")


# ----- Global request logger -----
@app.before_request
def log_request_info():
    print(f"➡ {request.method} {request.path} at {datetime.now().isoformat()}")


# ----- Helper: convert Mongo doc to JSON-safe -----
def serialize_doc(doc):
    """Convert _id ObjectId to string for JSON."""
    if not doc:
        return None
    doc = dict(doc)
    if "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc


# ----- List all docs (id + title) -----
@app.get("/api/dom-pages")
def list_dom_pages():
    cursor = collection.find({}, {"_id": 1, "title": 1})
    docs = [serialize_doc(d) for d in cursor]
    print("📋 /api/dom-pages docs:", docs)
    return jsonify(docs)


# ----- Get one doc by id -----
@app.get("/api/dom-pages/<id>")
def get_dom_page(id):
    raw_id = id.strip()
    print("🔎 GET /api/dom-pages/<id>", raw_id)

    # Validate ObjectId
    if not ObjectId.is_valid(raw_id):
        print("❌ Invalid ObjectId:", raw_id)
        return jsonify({"error": "Invalid id format", "id": raw_id}), 400

    try:
        doc = collection.find_one({"_id": ObjectId(raw_id)})
        print("🔍 find_one result:", doc)

        if not doc:
            print("⚠ No document found for id:", raw_id)
            return jsonify({"error": "DOM page not found", "id": raw_id}), 404

        serialized = serialize_doc(doc)
        print("✅ Found document title:", serialized.get("title"))
        return jsonify(serialized)
    except Exception as e:
        print("💥 Error in find_one:", repr(e))
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print(f"🚀 Flask server running on http://localhost:{PORT}")
    app.run(host="0.0.0.0", port=PORT, debug=True)
