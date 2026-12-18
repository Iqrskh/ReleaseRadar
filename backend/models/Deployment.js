
const mongoose = require("mongoose");

const deploymentSchema = new mongoose.Schema(
    {
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },
        version: {
            type: String,
            required: true,
            trim: true,
        },
        environment: {
            type: String,
            enum: ["development", "staging", "production"],
            default: "development",
        },
        status: {
            type: String,
            enum: ["pending", "in-progress", "successful", "failed", "rolled-back"],
            default: "pending",
        },
        description: {
            type: String,
            trim: true,
        },
        deployedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        deployedAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Deployment", deploymentSchema);
