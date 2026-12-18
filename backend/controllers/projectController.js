const Project = require("../models/Project");
const logActivity = require("../utils/logActivity");

// Create a project
const createProject = async (req, res) => {
    try {
        const { name, description, repositoryUrl } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name is required",
            });
        }

        const project = await Project.create({
            name: name.trim(),
            description,
            repositoryUrl,
            owner: req.user.id,
        });

        await logActivity({
            user: req.user.id,
            project: project._id,
            action: "Project Created",
            description: `Created project "${project.name}".`,
            entityType: "project",
            entityId: project._id,
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            project,
        });
    } catch (error) {
        console.error("Create project error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to create project",
        });
    }
};

// Get all projects
const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            owner: req.user.id,
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: projects.length,
            projects,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch projects",
        });
    }
};

// Update a project
const updateProject = async (req, res) => {
    try {
        const { name, description, repositoryUrl } = req.body;

        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user.id,
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        if (name !== undefined) project.name = name.trim();
        if (description !== undefined) project.description = description;
        if (repositoryUrl !== undefined) project.repositoryUrl = repositoryUrl;

        await project.save();

        await logActivity({
            user: req.user.id,
            project: project._id,
            action: "Project Updated",
            description: `Updated project "${project.name}".`,
            entityType: "project",
            entityId: project._id,
        });

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project,
        });
    } catch (error) {
        console.error("Update project error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to update project",
        });
    }
};

// Delete a project
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findOneAndDelete({
            _id: req.params.id,
            owner: req.user.id,
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully",
        });
    } catch (error) {
        console.error("Delete project error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to delete project",
        });
    }
};

module.exports = {
    createProject,
    getProjects,
    updateProject,
    deleteProject,
};
