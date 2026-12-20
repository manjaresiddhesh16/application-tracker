const express = require("express");
const upload = require("../middleware/upload");
const {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} = require("../controllers/applicationController");

const router = express.Router();

router
  .route("/")
  .get(getApplications)
  .post(upload.single("jobDescriptionFile"), createApplication);

router
  .route("/:id")
  .put(upload.single("jobDescriptionFile"), updateApplication)
  .delete(deleteApplication);

module.exports = router;
