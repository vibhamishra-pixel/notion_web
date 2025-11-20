import { useEffect, useState } from "react";

const API_BASE = "http://localhost:4000"; 

export default function DomPageViewer({ pageId }) {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(false);

  
  useEffect(() => {
    if (!pageId) return;
    setLoading(true);

    fetch(`${API_BASE}/api/dom-pages/${pageId}`)
      .then(res => res.json())
      .then(data => {
        setPage(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [pageId]);

  if (!pageId) return <p>Give me a pageId prop.</p>;
  if (loading) return <p>Loading…</p>;
  if (!page) return <p>No page found.</p>;

  return (
    <div style={{ padding: "1rem" }}>
      <h1>{page.title}</h1>
      <p style={{ fontSize: "0.85rem", color: "#777" }}>{page.page_url}</p>

      {page.blocks.map((block, idx) => (
        <div
          key={idx}
          className={`dom-block dom-block-${block.type || "unknown"}`}
          style={{ marginBottom: "0.75rem" }}
          dangerouslySetInnerHTML={{
            __html: block.html || block.outer_html || ""
          }}
        />
      ))}
    </div>
  );
}
