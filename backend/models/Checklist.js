
const mongoose = require("mongoose");

const checklistSchema = new mongoose.Schema(
    {
        deployment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Deployment",
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        isCompleted: {
            type: Boolean,
            default: false,
        },
        completedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        completedAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Checklist", checklistSchema);
