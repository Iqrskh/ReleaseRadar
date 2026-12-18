const Checklist = require("../models/Checklist");
const Deployment = require("../models/Deployment");
const Project = require("../models/Project");
const logActivity = require("../utils/logActivity");

// Verify that deployment belongs to logged-in user
const findUserDeployment = async (deploymentId, userId) => {
    const deployment = await Deployment.findById(deploymentId);

    if (!deployment) return null;

    const project = await Project.findOne({
        _id: deployment.project,
        owner: userId,
    });

    return project ? deployment : null;
};

// Create checklist item
const createChecklistItem = async (req, res) => {
    try {
        const { title } = req.body;
        const { deploymentId } = req.params;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Checklist title is required",
            });
        }

        const deployment = await findUserDeployment(
            deploymentId,
            req.user.id
        );

        if (!deployment) {
            return res.status(404).json({
                message: "Deployment not found",
            });
        }

        const item = await Checklist.create({
            deployment: deploymentId,
            title: title.trim(),
        });

        await logActivity({
            user: req.user.id,
            project: deployment.project,
            action: "Checklist Item Added",
            description: `Added checklist item "${item.title}" to deployment ${deployment.version}.`,
            entityType: "checklist",
            entityId: item._id,
        });

        return res.status(201).json({
            message: "Checklist item created",
            item,
        });
    } catch (error) {
        console.error("Create checklist error:", error.message);
        return res.status(500).json({
            message: "Failed to create checklist item",
        });
    }
};

// Get checklist items and readiness score
const getChecklist = async (req, res) => {
    try {
        const { deploymentId } = req.params;

        const deployment = await findUserDeployment(
            deploymentId,
            req.user.id
        );

        if (!deployment) {
            return res.status(404).json({
                message: "Deployment not found",
            });
        }

        const items = await Checklist.find({
            deployment: deploymentId,
        }).sort({ createdAt: 1 });

        const total = items.length;
        const completed = items.filter(
            (item) => item.isCompleted
        ).length;

        const readinessScore =
            total === 0 ? 0 : Math.round((completed / total) * 100);

        return res.status(200).json({
            total,
            completed,
            pending: total - completed,
            readinessScore,
            items,
        });
    } catch (error) {
        console.error("Fetch checklist error:", error.message);
        return res.status(500).json({
            message: "Failed to fetch checklist",
        });
    }
};

// Update checklist item
const updateChecklistItem = async (req, res) => {
    try {
        const { deploymentId, itemId } = req.params;

        const deployment = await findUserDeployment(
            deploymentId,
            req.user.id
        );

        if (!deployment) {
            return res.status(404).json({
                message: "Deployment not found",
            });
        }

        const item = await Checklist.findOne({
            _id: itemId,
            deployment: deploymentId,
        });

        if (!item) {
            return res.status(404).json({
                message: "Checklist item not found",
            });
        }

        if (typeof req.body.isCompleted !== "boolean") {
            return res.status(400).json({
                message: "isCompleted must be true or false",
            });
        }

        const wasCompleted = item.isCompleted;
        const isCompleted = req.body.isCompleted;

        item.isCompleted = isCompleted;
        item.completedBy = isCompleted ? req.user.id : null;
        item.completedAt = isCompleted ? new Date() : null;

        await item.save();

        if (wasCompleted !== isCompleted) {
            await logActivity({
                user: req.user.id,
                project: deployment.project,
                action: isCompleted
                    ? "Checklist Item Completed"
                    : "Checklist Item Reopened",
                description: `${isCompleted ? "Completed" : "Reopened"} checklist item "${item.title}".`,
                entityType: "checklist",
                entityId: item._id,
            });
        }

        return res.status(200).json({
            message: "Checklist item updated",
            item,
        });
    } catch (error) {
        console.error("Update checklist error:", error.message);
        return res.status(500).json({
            message: "Failed to update checklist item",
        });
    }
};

// Delete checklist item
const deleteChecklistItem = async (req, res) => {
    try {
        const { deploymentId, itemId } = req.params;

        const deployment = await findUserDeployment(
            deploymentId,
            req.user.id
        );

        if (!deployment) {
            return res.status(404).json({
                message: "Deployment not found",
            });
        }

        const item = await Checklist.findOneAndDelete({
            _id: itemId,
            deployment: deploymentId,
        });

        if (!item) {
            return res.status(404).json({
                message: "Checklist item not found",
            });
        }

        await logActivity({
            user: req.user.id,
            project: deployment.project,
            action: "Checklist Item Deleted",
            description: `Deleted checklist item "${item.title}".`,
            entityType: "checklist",
            entityId: item._id,
        });

        return res.status(200).json({
            message: "Checklist item deleted",
        });
    } catch (error) {
        console.error("Delete checklist error:", error.message);
        return res.status(500).json({
            message: "Failed to delete checklist item",
        });
    }
};

module.exports = {
    createChecklistItem,
    getChecklist,
    updateChecklistItem,
    deleteChecklistItem,
};