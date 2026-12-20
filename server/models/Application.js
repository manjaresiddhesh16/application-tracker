const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },
    jobRole: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
    },
    jobDescriptionFile: {
      originalName: { type: String, default: "" },
      fileUrl: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      default: "Applied",
      trim: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Application", applicationSchema);
