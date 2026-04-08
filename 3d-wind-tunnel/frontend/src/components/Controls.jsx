import React, { useState } from "react";
import { runSimulation } from "../services/api";

const SHAPES = ["generic","streamlined","blunt","sphere","cylinder","wing"];
const TURBULENCE = ["low","medium","high"];

const Controls = ({ models, simParams, setSimParams, onSimComplete }) => {
  const [errors,  setErrors]  = useState({});
  const [apiErr,  setApiErr]  = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!simParams.modelId) errs.model = "Please select a model.";
    return errs;
  };

  const handleRun = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setErrors({}); setApiErr(""); setLoading(true);
    try {
      const { data } = await runSimulation({ ...simParams });
      onSimComplete(data.result);
    } catch (err) {
      setApiErr(err.response?.data?.message || "Simulation failed.");
    } finally { setLoading(false); }
  };

  const turbColor = { low: "success", medium: "warning", high: "danger" };

  return (
    <div className="card shadow-sm border-0 mb-3">
      <div className="card-header bg-dark text-white fw-semibold">
        <i className="bi bi-sliders me-2"/>Simulation Controls
      </div>
      <div className="card-body">
        {apiErr && <div className="alert alert-danger py-2 small">{apiErr}</div>}
        <form onSubmit={handleRun} noValidate>

          {/* Model selector */}
          <div className="mb-3">
            <label className="form-label fw-semibold small">Select Model</label>
            <select className={`form-select form-select-sm ${errors.model ? "is-invalid" : ""}`}
              value={simParams.modelId || ""} onChange={(e) => setSimParams({ ...simParams, modelId: e.target.value })}>
              <option value="">-- Choose a model --</option>
              {(models || []).map((m) => <option key={m._id} value={m._id}>{m.displayName}</option>)}
            </select>
            {errors.model && <div className="invalid-feedback">{errors.model}</div>}
          </div>

          {/* Wind speed slider */}
          <div className="mb-3">
            <label className="form-label fw-semibold small d-flex justify-content-between">
              Wind Speed
              <span className="badge bg-primary">{simParams.windSpeed} m/s</span>
            </label>
            <input type="range" className="form-range" min="1" max="100" step="1"
              value={simParams.windSpeed}
              onChange={(e) => setSimParams({ ...simParams, windSpeed: parseInt(e.target.value) })} />
            <div className="d-flex justify-content-between small text-muted">
              <span>1 m/s</span><span>50 m/s</span><span>100 m/s</span>
            </div>
          </div>

          {/* Turbulence */}
          <div className="mb-3">
            <label className="form-label fw-semibold small">Turbulence Level</label>
            <div className="d-flex gap-2">
              {TURBULENCE.map((t) => (
                <button key={t} type="button"
                  className={`btn btn-sm flex-fill btn-${simParams.turbulence===t ? turbColor[t] : "outline-secondary"}`}
                  onClick={() => setSimParams({ ...simParams, turbulence: t })}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Shape type */}
          <div className="mb-3">
            <label className="form-label fw-semibold small">Shape Preset</label>
            <select className="form-select form-select-sm"
              value={simParams.shapeType}
              onChange={(e) => setSimParams({ ...simParams, shapeType: e.target.value })}>
              {SHAPES.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-success w-100 fw-semibold" disabled={loading}>
            {loading
              ? <><span className="spinner-border spinner-border-sm me-2"/>Running Simulation...</>
              : <><i className="bi bi-play-fill me-2"/>Run Simulation</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Controls;
