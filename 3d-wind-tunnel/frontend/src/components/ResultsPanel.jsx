import React, { useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const Stat = ({ label, formula, value, unit, color }) => (
  <div className="col-6 mb-3">
    <div className={`card border-0 bg-${color || "light"} h-100`}>
      <div className="card-body py-2 px-3">
        <div className="small text-muted fw-bold">{label}</div>
        {formula && <div style={{fontSize: "10px", color: "#888", fontFamily: "monospace"}}>{formula}</div>}
        <div className="fw-bold fs-5 mt-1">{value} <span className="small text-muted">{unit}</span></div>
      </div>
    </div>
  </div>
);

const ResultsPanel = ({ result }) => {
  const panelRef = useRef(null);

  const handleDownloadPdf = async () => {
    if (!panelRef.current) return;
    try {
      const canvas = await html2canvas(panelRef.current, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`WindTunnel_Report_${result?.input?.windSpeed}ms.pdf`);
    } catch (err) {
      console.error("Failed to generate PDF", err);
    }
  };

  if (!result) return null;
  const { coefficients, forces, flowConditions, input, meta } = result;

  const getCdColor = (cd) => cd < 0.3 ? "success" : cd < 0.7 ? "warning" : "danger";
  const getClColor = (cl) => cl > 0.5 ? "primary" : cl < 0 ? "warning" : "info";

  return (
    <div className="card shadow-sm border-0 mt-2" ref={panelRef}>
      <div className="card-header bg-success text-white fw-semibold d-flex justify-content-between align-items-center">
        <span><i className="bi bi-graph-up me-2"/>Simulation Results</span>
        <button className="btn btn-sm btn-light text-dark fw-bold" onClick={handleDownloadPdf}>
          <i className="bi bi-file-earmark-pdf text-danger me-1"/> PDF
        </button>
      </div>
      <div className="card-body py-3">
        {/* Key coefficients */}
        <div className="row g-2 mb-3">
          <div className="col-6">
            <div className={`card border-${getCdColor(coefficients.Cd)} h-100`}>
              <div className="card-body text-center py-3">
                <div className="text-muted small">Drag Coefficient</div>
                <div className={`fw-bold fs-3 text-${getCdColor(coefficients.Cd)}`}>{coefficients.Cd}</div>
                <div className="small text-muted">Cd</div>
              </div>
            </div>
          </div>
          <div className="col-6">
            <div className={`card border-${getClColor(coefficients.Cl)} h-100`}>
              <div className="card-body text-center py-3">
                <div className="text-muted small">Lift Coefficient</div>
                <div className={`fw-bold fs-3 text-${getClColor(coefficients.Cl)}`}>{coefficients.Cl}</div>
                <div className="small text-muted">Cl</div>
              </div>
            </div>
          </div>
        </div>

        {/* Force metrics */}
        <h6 className="text-muted small text-uppercase fw-bold mb-2">Force Results</h6>
        <div className="row g-2">
          <Stat label="Drag Force"       formula="D = 1/2 ρ V² S C_D" value={forces.dragForce}       unit="N"  color="light" />
          <Stat label="Lift Force"       formula="L = 1/2 ρ V² S C_L" value={forces.liftForce}       unit="N"  color="light" />
          <Stat label="Dynamic Pressure" formula="q = 1/2 ρ V²"       value={forces.dynamicPressure} unit="Pa" color="light" />
          <Stat label="Power Req."       formula="P = F × V"          value={(parseFloat(forces.dragForce) * parseFloat(input.windSpeed)).toFixed(2)} unit="W" color="light" />
        </div>

        {/* Flow conditions */}
        <h6 className="text-muted small text-uppercase fw-bold mt-2 mb-2">Flow Conditions</h6>
        <div className="row g-2">
          <Stat label="Reynolds Number"   formula="Re = ρ V L / μ" value={flowConditions.reynoldsNumber} unit=""   color="light" />
          <Stat label="Mach Number"       formula="M = V / a"      value={flowConditions.machNumber}     unit=""   color="light" />
          <Stat label="Speed of Sound"    formula="a = √(γ R T)"   value={343.2} /* standard approx */   unit="m/s" color="light" />
          <Stat label="Wind Speed"        formula="V"              value={input.windSpeed}               unit="m/s" color="light" />
        </div>

        <div className="alert alert-secondary py-2 mt-2 small mb-0">
          <i className="bi bi-info-circle me-1"/>
          {meta.solverNote}
        </div>
      </div>
    </div>
  );
};

export default ResultsPanel;
