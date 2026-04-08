const express = require("express");
const router  = express.Router();
const { body } = require("express-validator");
const { protect } = require("../middleware/authMiddleware");
const { runSimulationController, getSimulationHistory, getSimulationById, deleteSimulation } =
  require("../controllers/simulationController");

router.post("/run", protect, [
  body("modelId").notEmpty().withMessage("Model ID is required"),
  body("windSpeed").isFloat({ min: 0.1, max: 340 }).withMessage("Wind speed must be between 0.1 and 340 m/s"),
  body("turbulence").isIn(["low", "medium", "high"]).withMessage("Turbulence must be low, medium, or high"),
], runSimulationController);

router.get("/history", protect, getSimulationHistory);
router.get("/:id",     protect, getSimulationById);
router.delete("/:id",  protect, deleteSimulation);

module.exports = router;
