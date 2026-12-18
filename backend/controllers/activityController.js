
const ActivityLog = require("../models/ActivityLog");
const Project = require("../models/Project");

const getActivities = async (req, res) => {
    try {
        const projects = await Project.find({
            owner: req.user.id,
        }).select("_id");

        const projectIds = projects.map((project) => project._id);

        const activities = await ActivityLog.find({
            project: { $in: projectIds },
        })
            .populate("user", "name email")
            .populate("project", "name")
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        return res.status(200).json({
            success: true,
            count: activities.length,
            activities,
        });
    } catch (error) {
        console.error("Activity history error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch activity history",
            error: error.message,
        });
    }
};

module.exports = { getActivities };

