const SimulationResult = require("../models/SimulationResult");
const WindModel = require("../models/WindModel");

const runSimulationController = async (req, res) => {
  const { modelId, windSpeed, turbulence } = req.body;
  try {
    const model = await WindModel.findById(modelId);
    if (!model) return res.status(404).json({ message: "Model not found" });

    // Mock physics metrics since physics run locally in React's WindTunnel engine visualization!
    const dragCoefficient = Math.random() * (0.45 - 0.2) + 0.2;
    const downforce = (windSpeed * windSpeed * 1.225 * dragCoefficient) / 2;
    
    const result = await SimulationResult.create({
      user: req.user.id,
      model: model._id,
      windSpeed,
      turbulence,
      dragCoefficient: parseFloat(dragCoefficient.toFixed(3)),
      downforce: parseFloat(downforce.toFixed(2)),
      frontalArea: 2.2, // mock frontal
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: "Simulation Error", error: error.message });
  }
};

const getSimulationHistory = async (req, res) => {
  try {
    const results = await SimulationResult.find({ user: req.user.id })
      .populate("model", "displayName fileName")
      .sort("-createdAt");
    res.json({ simulations: results });
  } catch (error) {
    res.status(500).json({ message: "Error fetching history" });
  }
};

const getSimulationById = async (req, res) => {
  try {
    const result = await SimulationResult.findById(req.params.id).populate("model");
    if (!result || result.user.toString() !== req.user.id) {
      return res.status(404).json({ message: "Result not found" });
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Error fetching result" });
  }
};

const deleteSimulation = async (req, res) => {
  try {
    const result = await SimulationResult.findById(req.params.id);
    if (!result || result.user.toString() !== req.user.id) {
      return res.status(404).json({ message: "Result not found" });
    }
    await result.deleteOne();
    res.json({ message: "Result deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting result" });
  }
};

module.exports = { runSimulationController, getSimulationHistory, getSimulationById, deleteSimulation };
