const mongoose = require("mongoose");

const simulationResultSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
    model: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "WindModel" },
    windSpeed: { type: Number, required: true },
    turbulence: { type: String, required: true },
    dragCoefficient: { type: Number },
    downforce: { type: Number },
    frontalArea: { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SimulationResult", simulationResultSchema);
