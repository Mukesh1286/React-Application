import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Document, Page, pdfjs } from "react-pdf";

import { renderAsync } from "docx-preview";
import Draggable, { DraggableData, DraggableEvent } from "react-draggable";
import { v4 as uuidv4 } from "uuid";

// Use bundled worker instead of CDN
pdfjs.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js";

type LocationState = {
  fileUrl?: string;
  fileType?: string;
  fileName?: string;
};

type SignatureItem = {
  id: string;
  label: string;
  xPct: number; // 0..1
  yPct: number; // 0..1
  nodeRef: React.RefObject<HTMLDivElement | null>;
};

const PreviewPage: React.FC = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const loc = (state || {}) as LocationState;

  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = useState({
    width: 800,
    height: 1000,
  });
  const [numPages, setNumPages] = useState<number | null>(null);

  const [form, setForm] = useState({
    documentName: loc.fileName || "",
    receiverName: "",
    receiverEmail: "",
  });

  const [signatures, setSignatures] = useState<SignatureItem[]>([]);

  // update container size
  const updateContainerSize = () => {
    const el = previewContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setContainerSize({ width: rect.width, height: rect.height || 800 });
  };

  useEffect(() => {
    if (!loc.fileUrl) {
      navigate("/upload");
      return;
    }

    updateContainerSize();
    const onResize = () => updateContainerSize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // render DOCX files
  useEffect(() => {
    if (!loc.fileUrl) return;
    if (
      loc.fileType?.includes("word") ||
      loc.fileName?.toLowerCase().endsWith(".docx")
    ) {
      (async () => {
        try {
          const res = await fetch(loc.fileUrl!);
          const ab = await res.arrayBuffer();
          const container = document.getElementById("docx-container");
          if (container) {
            container.innerHTML = "";
            await renderAsync(ab, container);
            setTimeout(updateContainerSize, 250);
          }
        } catch (err) {
          console.error("docx render failed", err);
        }
      })();
    }
  }, [loc.fileUrl, loc.fileType, loc.fileName]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setTimeout(updateContainerSize, 200);
  };

  const addSignature = () => {
    const id = uuidv4();
    const r = React.createRef<HTMLDivElement | null>();
    const newItem: SignatureItem = {
      id,
      label: `Sig ${signatures.length + 1}`,
      xPct: 0.1,
      yPct: 0.1,
      nodeRef: r,
    };
    setSignatures((s) => [...s, newItem]);
  };

  const handleStop = (id: string, data: DraggableData) => {
    const el = previewContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(1, data.x / rect.width));
    const yPct = Math.max(0, Math.min(1, data.y / rect.height));
    setSignatures((sigs) =>
      sigs.map((s) => (s.id === id ? { ...s, xPct, yPct } : s))
    );
  };

  const removeSignature = (id: string) =>
    setSignatures((s) => s.filter((sig) => sig.id !== id));

  const handleSaveJSON = () => {
    const payload = {
      form,
      fileName: loc.fileName,
      fileType: loc.fileType,
      signatures: signatures.map((s) => ({
        id: s.id,
        label: s.label,
        xPct: s.xPct,
        yPct: s.yPct,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      (loc.fileName?.replace(/\.\w+$/, "") || "document") + "-signed.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const signaturePositionPx = (s: SignatureItem) => ({
    x: Math.round(s.xPct * containerSize.width),
    y: Math.round(s.yPct * containerSize.height),
  });

  return (
    <div style={{ padding: 16 }}>
      <h2>Preview & Sign</h2>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 18 }}
      >
        {/* LEFT: preview area */}
        <div
          ref={previewContainerRef}
          style={{
            border: "1px solid #ddd",
            minHeight: 600,
            position: "relative",
            padding: 8,
            overflow: "auto",
            background: "#fff",
          }}
        >
          {/* PDF or DOCX */}
          {loc.fileType?.includes("pdf") ||
          loc.fileName?.toLowerCase().endsWith(".pdf") ? (
            <Document file={loc.fileUrl} onLoadSuccess={onDocumentLoadSuccess}>
              <Page
                pageNumber={1}
                width={Math.min(containerSize.width - 24, 900)}
              />
            </Document>
          ) : (
            <div id="docx-container" style={{ width: "100%" }} />
          )}

          {/* Draggable signatures */}
          {signatures.map((sig) => {
            const pos = signaturePositionPx(sig);
            const key = `${sig.id}-${containerSize.width}-${containerSize.height}-${sig.xPct}-${sig.yPct}`;
            return (
              <Draggable
                key={key}
                nodeRef={sig.nodeRef}
                bounds="parent"
                defaultPosition={{ x: pos.x, y: pos.y }}
                onStop={(e: DraggableEvent, data: DraggableData) =>
                  handleStop(sig.id, data)
                }
              >
                <div
                  ref={sig.nodeRef}
                  style={{
                    position: "absolute",
                    width: 140,
                    height: 40,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "2px dashed #0077ff",
                    background: "rgba(0,120,255,0.06)",
                    cursor: "move",
                    userSelect: "none",
                    zIndex: 50,
                  }}
                >
                  <div
                    style={{ display: "flex", gap: 6, alignItems: "center" }}
                  >
                    <span>{sig.label}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSignature(sig.id);
                      }}
                      style={{
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        color: "#cc0000",
                        fontWeight: 700,
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              </Draggable>
            );
          })}
        </div>

        {/* RIGHT: form & controls */}
        <div style={{ border: "1px solid #eee", padding: 12, borderRadius: 6 }}>
          <h3>Document Details</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <input
              name="documentName"
              placeholder="Document Name"
              value={form.documentName}
              onChange={onFormChange}
            />
            <input
              name="receiverName"
              placeholder="Receiver Name"
              value={form.receiverName}
              onChange={onFormChange}
            />
            <input
              name="receiverEmail"
              placeholder="Receiver Email"
              type="email"
              value={form.receiverEmail}
              onChange={onFormChange}
            />
          </div>

          <div style={{ marginTop: 12 }}>
            <h4>Signatures</h4>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <button onClick={addSignature}>Add Signature</button>
              <button onClick={handleSaveJSON}>Save JSON</button>
            </div>

            <div>
              <h5>Signature List</h5>
              <ul>
                {signatures.map((s) => (
                  <li key={s.id}>
                    {s.label} — {Math.round(s.xPct * 100)}% /{" "}
                    {Math.round(s.yPct * 100)}%
                  </li>
                ))}
                {signatures.length === 0 && (
                  <li style={{ color: "#666" }}>No signature added yet</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreviewPage;
