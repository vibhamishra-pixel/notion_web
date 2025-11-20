import json
from pathlib import Path

from pymongo import MongoClient
from bson import ObjectId


def import_json_to_mongo(
    json_path: str,
    mongo_uri: str = "mongodb://localhost:27017/",
    db_name: str = "notion_export",
    collection_name: str = "pages",
    add_object_id: bool = True,
):
    """
    Load a JSON file (like dompage.json) and insert it into MongoDB,
    preserving ALL keys and values exactly as they are.

    - If the top-level JSON is an object -> one document.
    - If it's a list -> many documents.
    """

    path = Path(json_path)
    with path.open("r", encoding="utf-8") as f:
        data = json.load(f)

    client = MongoClient(mongo_uri)
    collection = client[db_name][collection_name]

    # Helper to ensure _id is present without changing any other fields
    def ensure_id(doc):
        if add_object_id and "_id" not in doc:
            # Only add _id; do not touch anything else
            doc["_id"] = ObjectId()
        return doc

    if isinstance(data, dict):
        # Single document
        doc = ensure_id(data)
        result = collection.insert_one(doc)
        print(f"Inserted one document with _id={result.inserted_id}")

    elif isinstance(data, list):
        # Multiple documents
        docs = [ensure_id(d) for d in data if isinstance(d, dict)]
        if not docs:
            raise ValueError("Top-level JSON list is empty or does not contain objects.")
        result = collection.insert_many(docs)
        print(f"Inserted {len(result.inserted_ids)} documents")

    else:
        raise ValueError("Top-level JSON must be an object or a list of objects.")

    client.close()


if __name__ == "__main__":
    # Example usage for your file:
    # Make sure dompage.json is in the same folder as this script,
    # or give an absolute path.
    import_json_to_mongo(
        json_path="dompage2.json",
        mongo_uri="mongodb://localhost:27017/",
        db_name="notion_export",
        collection_name="pages",
    )
