const Deployment = require("../models/Deployment");
const Project = require("../models/Project");
const logActivity = require("../utils/logActivity");

// Create deployment
const createDeployment = async (req, res) => {
    try {
        const { project, version, environment, description } = req.body;

        if (!project || !version) {
            return res.status(400).json({
                message: "Project and version are required",
            });
        }

        const existingProject = await Project.findOne({
            _id: project,
            owner: req.user.id,
        });

        if (!existingProject) {
            return res.status(404).json({
                message: "Project not found",
            });
        }

        const deployment = await Deployment.create({
            project,
            version,
            environment,
            description,
            deployedBy: req.user.id,
        });

        await logActivity({
            user: req.user.id,
            project: existingProject._id,
            action: "Deployment Created",
            description: `Created deployment ${version} for ${existingProject.name}.`,
            entityType: "deployment",
            entityId: deployment._id,
        });

        return res.status(201).json({
            message: "Deployment created successfully",
            deployment,
        });
    } catch (error) {
        console.error("Create deployment error:", error.message);
        return res.status(500).json({
            message: "Failed to create deployment",
        });
    }
};

// Get deployments
const getDeployments = async (req, res) => {
    try {
        const userProjects = await Project.find({
            owner: req.user.id,
        }).select("_id");

        const projectIds = userProjects.map((item) => item._id);

        const deployments = await Deployment.find({
            project: { $in: projectIds },
        })
            .populate("project", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: deployments.length,
            deployments,
        });
    } catch (error) {
        console.error("Fetch deployments error:", error.message);
        return res.status(500).json({
            message: "Failed to fetch deployments",
        });
    }
};

// Update deployment status
const updateDeploymentStatus = async (req, res) => {
    try {
        const deployment = await Deployment.findOne({
            _id: req.params.id,
        });

        if (!deployment) {
            return res.status(404).json({
                message: "Deployment not found",
            });
        }

        const project = await Project.findOne({
            _id: deployment.project,
            owner: req.user.id,
        });

        if (!project) {
            return res.status(404).json({
                message: "Deployment not found",
            });
        }

        const allowedStatuses = [
            "pending",
            "in-progress",
            "successful",
            "failed",
            "rolled-back",
        ];

        if (!allowedStatuses.includes(req.body.status)) {
            return res.status(400).json({
                message: "Invalid deployment status",
            });
        }

        const previousStatus = deployment.status;
        const newStatus = req.body.status;

        deployment.status = newStatus;

        if (newStatus === "successful") {
            deployment.deployedAt = new Date();
        }

        await deployment.save();

        if (previousStatus !== newStatus) {
            await logActivity({
                user: req.user.id,
                project: project._id,
                action:
                    newStatus === "successful"
                        ? "Deployment Successful"
                        : newStatus === "failed"
                            ? "Deployment Failed"
                            : "Deployment Status Updated",
                description: `Deployment ${deployment.version} changed from ${previousStatus} to ${newStatus}.`,
                entityType: "deployment",
                entityId: deployment._id,
            });
        }

        return res.status(200).json({
            message: "Deployment status updated",
            deployment,
        });
    } catch (error) {
        console.error("Update deployment error:", error.message);
        return res.status(500).json({
            message: "Failed to update deployment",
        });
    }
};

module.exports = {
    createDeployment,
    getDeployments,
    updateDeploymentStatus,
};