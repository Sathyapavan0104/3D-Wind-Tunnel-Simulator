/**
 * simulationEngine.js - Mock Aerodynamic Simulation Engine
 * FUTURE INTEGRATION POINT: Replace mock functions with OpenFOAM solver calls
 */
const AIR_DENSITY = 1.225;

const TURBULENCE_FACTORS = {
  low:    { cdMultiplier: 1.00, clMultiplier: 1.00, intensityPercent: 5  },
  medium: { cdMultiplier: 1.18, clMultiplier: 0.92, intensityPercent: 15 },
  high:   { cdMultiplier: 1.42, clMultiplier: 0.78, intensityPercent: 30 },
};

const SHAPE_COEFFICIENTS = {
  generic:    { baseCd: 0.30, baseCl: 0.15 },
  blunt:      { baseCd: 0.80, baseCl: 0.05 },
  streamlined:{ baseCd: 0.10, baseCl: 0.40 },
  sphere:     { baseCd: 0.47, baseCl: 0.00 },
  cylinder:   { baseCd: 1.20, baseCl: 0.00 },
  wing:       { baseCd: 0.05, baseCl: 1.20 },
};

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
const addNoise = (value, range = 0.01) => value + (Math.random() * 2 - 1) * range;

const calculateReynoldsNumber = (velocity, L = 1.0) => {
  const mu = 1.81e-5;
  return (AIR_DENSITY * velocity * L) / mu;
};

const estimateFrontalArea = (dimensions = {}) =>
  (dimensions.width || 1.0) * (dimensions.height || 1.0);

const generatePressureMap = (velocity, turbulence) => {
  const baseP   = 0.5 * AIR_DENSITY * velocity ** 2;
  const tMult   = turbulence === "high" ? 1.3 : turbulence === "medium" ? 1.1 : 1.0;
  return Array.from({ length: 60 }, () => {
    const x = (Math.random() - 0.5) * 4;
    const y = (Math.random() - 0.5) * 2;
    const z = (Math.random() - 0.5) * 2;
    const p = clamp((baseP * Math.exp(-Math.abs(x) * 0.8) * tMult) / (baseP * 1.3), 0, 1);
    return { x: +x.toFixed(3), y: +y.toFixed(3), z: +z.toFixed(3), pressure: +p.toFixed(4) };
  });
};

const generateParticleSeeds = (velocity, turbulence) => {
  const tF = turbulence === "high" ? 0.4 : turbulence === "medium" ? 0.2 : 0.05;
  return Array.from({ length: 30 }, () => ({
    position: { x: -5 + Math.random() * 0.5, y: +(( Math.random()-0.5)*3).toFixed(3), z: +((Math.random()-0.5)*3).toFixed(3) },
    velocity: { x: +(velocity*0.1).toFixed(3), y: +((Math.random()-0.5)*tF).toFixed(4), z: +((Math.random()-0.5)*tF).toFixed(4) },
    lifetime: +(2 + Math.random() * 3).toFixed(2),
  }));
};

const runSimulation = ({ windSpeed=10, turbulence="low", shapeType="generic", dimensions={}, modelFileName="unknown" }) => {
  const velocity     = clamp(Number(windSpeed), 0.1, 340);
  const turbKey      = TURBULENCE_FACTORS[turbulence]     ? turbulence  : "low";
  const shapeKey     = SHAPE_COEFFICIENTS[shapeType]      ? shapeType   : "generic";
  const { baseCd, baseCl } = SHAPE_COEFFICIENTS[shapeKey];
  const { cdMultiplier, clMultiplier, intensityPercent } = TURBULENCE_FACTORS[turbKey];

  let Cd = addNoise(baseCd * cdMultiplier, 0.005);
  let Cl = addNoise(baseCl * clMultiplier, 0.005);
  const Re = calculateReynoldsNumber(velocity);
  // FUTURE INTEGRATION POINT: OpenFOAM drag crisis correction
  if (Re > 500000) Cd *= 0.85;
  Cd = clamp(Cd, 0.001, 3.0);
  Cl = clamp(Cl, -2.0,  3.0);

  const area             = estimateFrontalArea(dimensions);
  const dynamicPressure  = 0.5 * AIR_DENSITY * velocity ** 2;
  const dragForce        = dynamicPressure * area * Cd;
  const liftForce        = dynamicPressure * area * Cl;

  return {
    input:          { windSpeed: velocity, turbulence: turbKey, shapeType: shapeKey, area, modelFileName },
    coefficients:   { Cd: +Cd.toFixed(4), Cl: +Cl.toFixed(4) },
    forces:         { dragForce: +dragForce.toFixed(3), liftForce: +liftForce.toFixed(3), dynamicPressure: +dynamicPressure.toFixed(3) },
    flowConditions: { reynoldsNumber: Re.toExponential(3), machNumber: +(velocity/343).toFixed(4), airDensity: AIR_DENSITY, turbulenceIntensity: intensityPercent+"%" },
    visualisation:  { pressureMap: generatePressureMap(velocity, turbKey), particleData: generateParticleSeeds(velocity, turbKey) },
    meta: { simulationEngine: "MockCFD v1.0", timestamp: new Date().toISOString(),
            solverNote: "Mock results. OpenFOAM integration ready." },
  };
};

module.exports = { runSimulation, calculateReynoldsNumber, SHAPE_COEFFICIENTS, TURBULENCE_FACTORS };
