// src/pages/UploadPage.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const UploadPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const supportedTypes = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    // fallback for some browsers: docx may be returned as "application/octet-stream"
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (
      !supportedTypes.includes(f.type) &&
      !f.name.toLowerCase().endsWith(".docx") &&
      !f.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Unsupported file type. Upload PDF or .docx");
      return;
    }
    setError("");
    setFile(f);
  };

  const goToPreview = () => {
    if (!file) return;
    const fileUrl = URL.createObjectURL(file);
    navigate("/preview", {
      state: { fileName: file.name, fileType: file.type, fileUrl },
    });
  };

  return (
    <div style={{ maxWidth: 900, margin: "30px auto", padding: 16 }}>
      <h2>Upload Document</h2>
      <input
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleFileChange}
      />
      {file && <p>Selected: {file.name}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      <div style={{ marginTop: 12 }}>
        <button onClick={goToPreview} disabled={!file}>
          Next: Preview
        </button>
      </div>
    </div>
  );
};

export default UploadPage;
