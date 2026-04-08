const WindModel = require("../models/WindModel");

const uploadModel = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });

  try {
    const model = await WindModel.create({
      user: req.user.id,
      displayName: req.body.displayName || req.file.originalname,
      fileName: req.file.filename,
      fileSize: req.file.size,
    });
    res.status(201).json(model);
  } catch (error) {
    res.status(500).json({ message: "Error uploading model", error: error.message });
  }
};

const getModels = async (req, res) => {
  try {
    const models = await WindModel.find({ user: req.user.id }).sort("-createdAt");
    res.json({ models });
  } catch (error) {
    res.status(500).json({ message: "Error fetching models" });
  }
};

const getModelById = async (req, res) => {
  try {
    const model = await WindModel.findById(req.params.id);
    if (!model || model.user.toString() !== req.user.id) {
      return res.status(404).json({ message: "Model not found" });
    }
    res.json(model);
  } catch (error) {
    res.status(500).json({ message: "Error fetching model" });
  }
};

const deleteModel = async (req, res) => {
  try {
    const model = await WindModel.findById(req.params.id);
    if (!model || model.user.toString() !== req.user.id) {
      return res.status(404).json({ message: "Model not found" });
    }
    await model.deleteOne();
    res.json({ message: "Model removed" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting model" });
  }
};

module.exports = { uploadModel, getModels, getModelById, deleteModel };
