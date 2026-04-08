const mongoose = require("mongoose");

const modelSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
    displayName: { type: String, required: true },
    fileName: { type: String, required: true },
    fileSize: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("WindModel", modelSchema);
