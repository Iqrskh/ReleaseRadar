
import { useEffect, useState } from "react";
import { FolderKanban, Plus, Pencil, Trash2, X } from "lucide-react";
import api from "../services/api";

function Projects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        name: "",
        description: "",
        repositoryUrl: "",
    });

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const response = await api.get("/projects");
            setProjects(response.data.projects || []);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Could not load projects.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const openCreateForm = () => {
        setEditingId(null);
        setForm({ name: "", description: "", repositoryUrl: "" });
        setShowForm(true);
        setError("");
    };

    const openEditForm = (project) => {
        setEditingId(project._id);
        setForm({
            name: project.name || "",
            description: project.description || "",
            repositoryUrl: project.repositoryUrl || "",
        });
        setShowForm(true);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await api.put(`/projects/${editingId}`, form);
            } else {
                await api.post("/projects", form);
            }

            setShowForm(false);
            setForm({ name: "", description: "", repositoryUrl: "" });
            setEditingId(null);
            fetchProjects();
        } catch (err) {
            setError(err.response?.data?.message || "Could not save project.");
        }
    };

    const deleteProject = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/projects/${id}`);
            fetchProjects();
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete project.");
        }
    };

    return (
        <div className="dashboard-content">
            <div className="welcome-section">
                <div>
                    <p className="eyebrow">WORKSPACE</p>
                    <h1>Projects</h1>
                    <p className="welcome-description">
                        Manage your projects and their deployment workspaces.
                    </p>
                </div>

                <button className="primary-button" onClick={openCreateForm}>
                    <Plus size={17} /> New Project
                </button>
            </div>

            {error && <div className="auth-error">{error}</div>}

            {showForm && (
                <div className="project-form-overlay">
                    <div className="project-form-card">
                        <div className="project-form-header">
                            <h2>{editingId ? "Edit Project" : "Create Project"}</h2>
                            <button
                                type="button"
                                className="project-close"
                                onClick={() => setShowForm(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <label>Project name *</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter project name"
                                required
                                maxLength={100}
                            />

                            <label>Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe your project"
                                rows="3"
                                maxLength={1000}
                            />

                            <label>Repository URL</label>
                            <input
                                type="url"
                                name="repositoryUrl"
                                value={form.repositoryUrl}
                                onChange={handleChange}
                                placeholder="https://github.com/username/project"
                            />

                            <div className="project-form-actions">
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <button type="submit" className="primary-button">
                                    {editingId ? "Save Changes" : "Create Project"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="panel">Loading projects...</div>
            ) : projects.length === 0 ? (
                <div className="panel project-empty">
                    <FolderKanban size={35} />
                    <h3>No projects yet</h3>
                    <p>Create your first project to get started.</p>
                    <button className="primary-button" onClick={openCreateForm}>
                        <Plus size={16} /> Create Project
                    </button>
                </div>
            ) : (
                <div className="projects-grid">
                    {projects.map((project) => (
                        <div className="panel project-card" key={project._id}>
                            <div className="project-card-top">
                                <div className="project-folder-icon">
                                    <FolderKanban size={22} />
                                </div>

                                <span className={`project-status ${project.status}`}>
                                    {project.status}
                                </span>
                            </div>

                            <h3>{project.name}</h3>
                            <p className="project-description">
                                {project.description || "No description provided."}
                            </p>

                            {project.repositoryUrl && (
                                <a
                                    href={project.repositoryUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="repository-link"
                                >
                                    View repository
                                </a>
                            )}

                            <div className="project-card-footer">
                                <small>
                                    Created{" "}
                                    {new Date(project.createdAt).toLocaleDateString()}
                                </small>

                                <div>
                                    <button
                                        className="project-action"
                                        title="Edit project"
                                        onClick={() => openEditForm(project)}
                                    >
                                        <Pencil size={16} />
                                    </button>

                                    <button
                                        className="project-action delete"
                                        title="Delete project"
                                        onClick={() => deleteProject(project._id)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Projects;
