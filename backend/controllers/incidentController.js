const Incident = require("../models/Incident");
const Project = require("../models/Project");
const Deployment = require("../models/Deployment");
const ActivityLog = require("../models/ActivityLog");

// Helper function to record activity
const logActivity = async (data) => {
    try {
        await ActivityLog.create(data);
    } catch (error) {
        console.error("Activity logging failed:", error.message);
    }
};

// Create a new incident
const createIncident = async (req, res) => {
    try {
        const {
            project,
            deployment,
            title,
            description,
            severity,
        } = req.body;

        if (!project || !title || !description) {
            return res.status(400).json({
                success: false,
                message: "Project, title and description are required",
            });
        }

        const existingProject = await Project.findOne({
            _id: project,
            owner: req.user.id,
        });

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        if (deployment) {
            const existingDeployment = await Deployment.findOne({
                _id: deployment,
                project,
            });

            if (!existingDeployment) {
                return res.status(400).json({
                    success: false,
                    message: "Deployment does not belong to this project",
                });
            }
        }

        const incident = await Incident.create({
            project,
            deployment: deployment || undefined,
            title,
            description,
            severity,
            reportedBy: req.user.id,
        });

        await logActivity({
            user: req.user.id,
            project,
            action: "Incident Created",
            description: `Reported incident: ${title}`,
            entityType: "incident",
            entityId: incident._id,
        });

        res.status(201).json({
            success: true,
            message: "Incident reported successfully",
            incident,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get incidents belonging to the user's projects
const getIncidents = async (req, res) => {
    try {
        const projects = await Project.find({
            owner: req.user.id,
        }).select("_id");

        const projectIds = projects.map((project) => project._id);

        const incidents = await Incident.find({
            project: { $in: projectIds },
        })
            .populate("project", "name")
            .populate("reportedBy", "name email")
            .populate("assignedTo", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: incidents.length,
            incidents,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update incident status
const updateIncidentStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "open",
            "in-progress",
            "resolved",
            "closed",
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident status",
            });
        }

        const incident = await Incident.findById(req.params.id);

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found",
            });
        }

        const project = await Project.findOne({
            _id: incident.project,
            owner: req.user.id,
        });

        if (!project) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to update this incident",
            });
        }

        const previousStatus = incident.status;

        incident.status = status;
        incident.resolvedAt =
            status === "resolved" ? new Date() : null;

        await incident.save();

        if (previousStatus !== status) {
            await logActivity({
                user: req.user.id,
                project: incident.project,
                action: "Incident Status Updated",
                description: `Changed incident "${incident.title}" from ${previousStatus} to ${status}`,
                entityType: "incident",
                entityId: incident._id,
            });
        }

        res.status(200).json({
            success: true,
            message: "Incident status updated successfully",
            incident,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createIncident,
    getIncidents,
    updateIncidentStatus,
};
