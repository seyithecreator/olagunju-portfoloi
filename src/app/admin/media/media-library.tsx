"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "portfolio-assets";
const MAX_FILE_SIZE = 25 * 1024 * 1024;

type StoredItem = { name: string; size: number | null; createdAt: string | null };
type ProjectAsset = {
  id: string;
  file_name: string;
  public_url: string | null;
  media_kind: string;
  caption: string | null;
  created_at: string;
};

const formatSize = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

export function MediaLibrary() {
  const [file, setFile] = useState<File | null>(null);
  const [items, setItems] = useState<StoredItem[]>([]);
  const [projectMedia, setProjectMedia] = useState<ProjectAsset[]>([]);
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    const supabase = createClient();
    const [{ data, error }, { data: assets }] = await Promise.all([
      supabase.storage.from(BUCKET).list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } }),
      supabase
        .from("media_assets")
        .select("id,file_name,public_url,media_kind,caption,created_at")
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    if (error) throw new Error(error.message);
    // Folder placeholders (like "projects/") come back without an id; only list real files.
    setItems(
      (data ?? [])
        .filter((item) => item.id)
        .map((item) => ({ name: item.name, size: item.metadata?.size ?? null, createdAt: item.created_at ?? null })),
    );
    setProjectMedia(assets ?? []);
  }, []);

  const load = useCallback(async () => {
    setBusy(true);
    setMessage(null);
    try {
      await refresh();
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Could not load media.", tone: "error" });
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  useEffect(() => {
    void load();
  }, [load]);

  async function upload() {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      setMessage({ text: "This file is larger than 25 MB. Choose a smaller file.", tone: "error" });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const supabase = createClient();
      const safeName = file.name
        .normalize("NFKD")
        .replace(/[^a-zA-Z0-9._-]/g, "-")
        .replace(/-+/g, "-");
      const path = `${Date.now()}-${safeName}`;
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { upsert: false, contentType: file.type || "application/octet-stream" });
      if (error) throw new Error(error.message);
      setFile(null);
      if (picker.current) picker.current.value = "";
      await refresh();
      setMessage({ text: "Upload complete. Copy its public URL into a project's cover image field.", tone: "ok" });
    } catch (error) {
      setMessage({
        text: error instanceof Error ? `Upload failed: ${error.message}` : "Upload failed.",
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  async function copyPublicUrl(name: string) {
    try {
      const { data } = createClient().storage.from(BUCKET).getPublicUrl(name);
      await navigator.clipboard.writeText(data.publicUrl);
      setMessage({ text: "Public URL copied. Paste it into the project's cover image URL field.", tone: "ok" });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Could not copy URL.", tone: "error" });
    }
  }

  return (
    <>
      <div className="admin-form">
        <div className="eyebrow">Upload asset / Max 25 MB</div>
        <div className="field">
          <label htmlFor="media-file-picker">Choose an image, video, or PDF</label>
          <input
            ref={picker}
            id="media-file-picker"
            type="file"
            accept="image/*,video/*,application/pdf"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </div>
        <p className="muted admin-small">
          Selected: {file ? `${file.name} · ${formatSize(file.size)}` : "No file selected"}
        </p>
        <div className="admin-form-actions">
          <button className="button" disabled={!file || busy} onClick={upload}>
            {busy ? "Working…" : "Upload file ↥"}
          </button>
          <button className="button" disabled={busy} onClick={load}>
            {busy ? "Loading…" : "Refresh library ↻"}
          </button>
        </div>
        {message && (
          <p
            role="status"
            className={`admin-banner ${message.tone === "error" ? "admin-banner-error" : "admin-banner-ok"}`}
          >
            {message.text}
          </p>
        )}
      </div>

      <section className="admin-media-section">
        <div className="admin-topline">
          <div>
            <div className="eyebrow">Project-linked uploads / {projectMedia.length} listed</div>
            <h2 className="pixel admin-subtitle">PROJECT MEDIA</h2>
          </div>
        </div>
        <div className="admin-list">
          {projectMedia.map((asset) => (
            <div key={asset.id} className="card admin-entry admin-entry-row">
              <div>
                <strong className="admin-small">{asset.file_name}</strong>
                <div className="muted admin-small">
                  {asset.media_kind} · {asset.caption ?? "Portfolio media"} ·{" "}
                  {new Date(asset.created_at).toLocaleDateString()}
                </div>
              </div>
              {asset.public_url && (
                <a className="button" href={asset.public_url} target="_blank" rel="noreferrer">
                  Open media ↗
                </a>
              )}
            </div>
          ))}
          {projectMedia.length === 0 && (
            <p className="muted admin-small">Project uploads will appear here with their project name.</p>
          )}
        </div>
      </section>

      <section className="admin-media-section">
        <div className="admin-topline">
          <div>
            <div className="eyebrow">Storage / {items.length} listed</div>
            <h2 className="pixel admin-subtitle">STORED ASSETS</h2>
          </div>
          <span className="muted admin-small">Bucket: {BUCKET}</span>
        </div>
        <div className="admin-list">
          {items.map((item) => (
            <div key={item.name} className="card admin-entry admin-entry-row">
              <div>
                <strong className="admin-small">{item.name}</strong>
                <div className="muted admin-small">
                  {item.size == null ? "Size unavailable" : formatSize(item.size)}
                  {item.createdAt ? ` · ${new Date(item.createdAt).toLocaleDateString()}` : ""}
                </div>
              </div>
              <button className="button" onClick={() => copyPublicUrl(item.name)}>
                Copy public URL ↗
              </button>
            </div>
          ))}
          {items.length === 0 && <p className="muted admin-small">No loose files in the bucket root yet.</p>}
        </div>
      </section>
    </>
  );
}
