const mongoose = require("mongoose");
const Application = require("../models/Application");
const {
  uploadToCloudinary,
  deleteFromCloudinary,
} = require("../config/cloudinary");

/**
 * Get all internship/job applications, newest first.
 */
const getApplications = async (req, res) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    res.status(200).json(applications);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch applications", error: error.message });
  }
};

/**
 * Create a new internship/job application (with optional PDF/DOCX upload).
 */
const createApplication = async (req, res) => {
  try {
    const { companyName, jobRole, deadline, status, notes } = req.body;

    if (!companyName || !jobRole) {
      return res
        .status(400)
        .json({ message: "Company name and job role are required" });
    }

    let jobDescriptionFile;
    if (req.file) {
      jobDescriptionFile = await uploadToCloudinary(
        req.file.buffer,
        req.file.originalname
      );
    }

    const application = await Application.create({
      companyName,
      jobRole,
      jobDescriptionFile,
      deadline: deadline || null,
      status: status || "Applied",
      notes: notes || "",
    });

    res.status(201).json(application);
  } catch (error) {
    res
      .status(400)
      .json({ message: "Failed to create application", error: error.message });
  }
};

/**
 * Update an existing internship/job application by ID (with optional file replacement).
 */
const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid application ID" });
    }

    const existing = await Application.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Application not found" });
    }

    const updates = {};
    const fields = ["companyName", "jobRole", "status", "notes"];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (req.body.deadline !== undefined) {
      updates.deadline = req.body.deadline || null;
    }

    if (req.file) {
      const uploaded = await uploadToCloudinary(
        req.file.buffer,
        req.file.originalname
      );
      if (existing.jobDescriptionFile?.publicId) {
        await deleteFromCloudinary(existing.jobDescriptionFile.publicId);
      }
      updates.jobDescriptionFile = uploaded;
    }

    const updated = await Application.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json(updated);
  } catch (error) {
    res
      .status(400)
      .json({ message: "Failed to update application", error: error.message });
  }
};

/**
 * Delete an internship/job application by ID (and remove its file from Cloudinary if present).
 */
const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid application ID" });
    }

    const deleted = await Application.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Application not found" });
    }

    if (deleted.jobDescriptionFile?.publicId) {
      await deleteFromCloudinary(deleted.jobDescriptionFile.publicId);
    }

    res.status(200).json({ message: "Application deleted", id: deleted._id });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to delete application", error: error.message });
  }
};

module.exports = {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
};
