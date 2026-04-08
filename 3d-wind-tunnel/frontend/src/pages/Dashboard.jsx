import React, { useState, useEffect } from "react";
import { Container, Navbar, Nav, Button, Row, Col, Badge } from "react-bootstrap";
import UploadForm   from "../components/UploadForm";
import Controls     from "../components/Controls";
import WindTunnel   from "../components/WindTunnel";
import ResultsPanel from "../components/ResultsPanel";
import { getModels, getSimulationHistory } from "../services/api";

const Dashboard = ({ user, onLogout }) => {
  const [models,      setModels]      = useState([]);
  const [history,     setHistory]     = useState([]);
  const [simResult,   setSimResult]   = useState(null);
  const [activeTab,   setActiveTab]   = useState("simulate");
  const [simParams,   setSimParams]   = useState({ windSpeed: 20, turbulence: "low", shapeType: "generic" });

  const fetchModels  = async () => { try { const r = await getModels();              setModels(r.data.models); } catch(e){} };
  const fetchHistory = async () => { try { const r = await getSimulationHistory();   setHistory(r.data.simulations); } catch(e){} };

  useEffect(() => { fetchModels(); fetchHistory(); }, []);

  const handleSimComplete = (result) => {
    setSimResult(result);
    fetchHistory();
  };

  return (
    <>
      {/* ── Navbar ── */}
      <Navbar bg="dark" variant="dark" expand="lg" className="px-3 shadow">
        <Navbar.Brand className="fw-bold fs-5">🌬️ Wind Tunnel Simulator</Navbar.Brand>
        <Navbar.Toggle/>
        <Navbar.Collapse className="justify-content-end">
          <Nav className="align-items-center gap-3">
            <span className="text-light">
              <i className="bi bi-person-circle me-1"/>
              {user?.name}
              <Badge bg="secondary" className="ms-2">{user?.role}</Badge>
            </span>
            <Button variant="outline-danger" size="sm" onClick={onLogout}>
              <i className="bi bi-box-arrow-right me-1"/>Logout
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Navbar>

      <Container fluid className="py-3 bg-light min-vh-100">
        {/* ── Tab buttons ── */}
        <div className="d-flex gap-2 mb-3 px-2">
          {[["simulate","🧪 Simulate"],["upload","📁 Upload Model"],["history","📜 History"]].map(([key,label])=>(
            <Button key={key} variant={activeTab===key?"primary":"outline-secondary"} size="sm"
              onClick={() => setActiveTab(key)}>{label}</Button>
          ))}
        </div>

        {/* ── SIMULATE TAB ── */}
        {activeTab === "simulate" && (
          <Row className="g-3">
            <Col lg={8}>
              <div className="card shadow-sm border-0 h-100">
                <div className="card-header bg-dark text-white fw-semibold">
                  <i className="bi bi-badge-3d me-2"/>3D Wind Tunnel Viewport
                </div>
                <div className="card-body p-0" style={{ height: 480 }}>
                  <WindTunnel models={models} simResult={simResult} simParams={simParams} />
                </div>
              </div>
            </Col>
            <Col lg={4}>
              <Controls
                models={models}
                simParams={simParams}
                setSimParams={setSimParams}
                onSimComplete={handleSimComplete}
              />
              {simResult && <ResultsPanel result={simResult} />}
            </Col>
          </Row>
        )}

        {/* ── UPLOAD TAB ── */}
        {activeTab === "upload" && (
          <Row className="justify-content-center">
            <Col md={7}>
              <UploadForm onUploadSuccess={fetchModels} />
              {/* Models list */}
              <div className="card shadow-sm border-0 mt-3">
                <div className="card-header bg-dark text-white fw-semibold">
                  <i className="bi bi-folder2-open me-2"/>Your Models ({models.length})
                </div>
                <ul className="list-group list-group-flush">
                  {models.length === 0 && (
                    <li className="list-group-item text-muted text-center py-4">No models uploaded yet.</li>
                  )}
                  {models.map((m) => (
                    <li key={m._id} className="list-group-item d-flex justify-content-between align-items-center">
                      <span>
                        <i className="bi bi-file-earmark-code me-2 text-primary"/>
                        <strong>{m.displayName}</strong>
                        <Badge bg="info" className="ms-2 text-uppercase">{m.fileType}</Badge>
                      </span>
                      <small className="text-muted">{(m.fileSize/1024).toFixed(1)} KB</small>
                    </li>
                  ))}
                </ul>
              </div>
            </Col>
          </Row>
        )}

        {/* ── HISTORY TAB ── */}
        {activeTab === "history" && (
          <Row>
            <Col>
              <div className="card shadow-sm border-0">
                <div className="card-header bg-dark text-white fw-semibold">
                  <i className="bi bi-clock-history me-2"/>Simulation History ({history.length})
                </div>
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-secondary">
                      <tr>
                        <th>Date</th><th>Model</th><th>Wind Speed</th>
                        <th>Turbulence</th><th>Shape</th>
                        <th>Cd</th><th>Cl</th><th>Drag (N)</th><th>Lift (N)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.length === 0 && (
                        <tr><td colSpan={9} className="text-center text-muted py-4">No simulations yet.</td></tr>
                      )}
                      {history.map((s) => (
                        <tr key={s._id}>
                          <td><small>{new Date(s.createdAt).toLocaleString()}</small></td>
                          <td>{s.model?.displayName || s.model?.originalName || "—"}</td>
                          <td>{s.windSpeed} m/s</td>
                          <td><Badge bg={s.turbulence==="high"?"danger":s.turbulence==="medium"?"warning":"success"}>
                            {s.turbulence}</Badge></td>
                          <td>{s.shapeType}</td>
                          <td className="text-primary fw-bold">{s.Cd}</td>
                          <td className="text-success fw-bold">{s.Cl}</td>
                          <td>{s.dragForce} N</td>
                          <td>{s.liftForce} N</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Col>
          </Row>
        )}
      </Container>
    </>
  );
};

export default Dashboard;
