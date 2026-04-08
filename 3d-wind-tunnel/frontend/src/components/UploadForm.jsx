import React, { useState } from "react";
import { uploadModel } from "../services/api";

const UploadForm = ({ onUploadSuccess }) => {
  const [file,        setFile]        = useState(null);
  const [displayName, setDisplayName] = useState("");
  const [errors,      setErrors]      = useState({});
  const [message,     setMessage]     = useState(null);
  const [loading,     setLoading]     = useState(false);

  const validate = () => {
    const errs = {};
    if (!file) { errs.file = "Please select a 3D model file (STL, OBJ, GLB, GLTF)."; }
    else {
      const ext = file.name.split(".").pop().toLowerCase();
      if (!["stl","obj","glb","gltf"].includes(ext)) errs.file = "Only .stl, .obj, .glb, and .gltf files are allowed.";
      if (file.size > 52428800)         errs.file = "File must be under 50 MB.";
    }
    if (!displayName.trim()) errs.displayName = "Please give your model a name.";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setErrors({}); setMessage(null); setLoading(true);
    try {
      const fd = new FormData();
      fd.append("modelFile",   file);
      fd.append("displayName", displayName.trim());
      await uploadModel(fd);
      setMessage({ type: "success", text: `"${displayName}" uploaded successfully!` });
      setFile(null); setDisplayName("");
      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      setMessage({ type: "danger", text: err.response?.data?.message || "Upload failed." });
    } finally { setLoading(false); }
  };

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-dark text-white fw-semibold">
        <i className="bi bi-upload me-2"/>Upload 3D Model
      </div>
      <div className="card-body">
        {message && <div className={`alert alert-${message.type} py-2`}>{message.text}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label fw-semibold">Model Name</label>
            <input type="text" className={`form-control ${errors.displayName ? "is-invalid" : ""}`}
              placeholder="e.g. F1 Car Body"
              value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            {errors.displayName && <div className="invalid-feedback">{errors.displayName}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold">3D Model File</label>
            <input type="file" accept=".stl,.obj,.glb,.gltf"
              className={`form-control ${errors.file ? "is-invalid" : ""}`}
              onChange={(e) => setFile(e.target.files[0] || null)} />
            {errors.file
              ? <div className="invalid-feedback">{errors.file}</div>
              : <div className="form-text">Supported formats: .stl, .obj, .glb, .gltf (max 50 MB)</div>
            }
          </div>
          {file && (
            <div className="alert alert-info py-2 small">
              <strong>{file.name}</strong> — {(file.size/1024).toFixed(1)} KB
            </div>
          )}
          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2"/>Uploading...</> : "Upload Model"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadForm;
