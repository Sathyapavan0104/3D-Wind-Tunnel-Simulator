const express = require("express");
const router  = express.Router();
const { body } = require("express-validator");
const { protect }   = require("../middleware/authMiddleware");
const { upload }    = require("../middleware/uploadMiddleware");
const { uploadModel, getModels, getModelById, deleteModel } = require("../controllers/modelController");

router.post("/upload", protect, upload.single("modelFile"), [
  body("displayName").optional().trim().isLength({ max: 100 }),
], uploadModel);

router.get("/",    protect, getModels);
router.get("/:id", protect, getModelById);
router.delete("/:id", protect, deleteModel);

module.exports = router;
