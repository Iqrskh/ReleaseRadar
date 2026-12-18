
import { useEffect, useState } from "react";
import { Rocket, Plus, X, RefreshCw } from "lucide-react";
import api from "../services/api";

function Deployments() {
    const [deployments, setDeployments] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [form, setForm] = useState({
        project: "",
        version: "",
        environment: "development",
        description: "",
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [deploymentResponse, projectResponse] = await Promise.all([
                api.get("/deployments"),
                api.get("/projects"),
            ]);

            setDeployments(deploymentResponse.data.deployments || []);
            setProjects(projectResponse.data.projects || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load deployments.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleCreate = async (e) => {
        e.preventDefault();

        try {
            setError("");

            await api.post("/deployments", form);

            setShowForm(false);
            setForm({
                project: "",
                version: "",
                environment: "development",
                description: "",
            });

            await fetchData();
        } catch (err) {
            setError(err.response?.data?.message || "Could not create deployment.");
        }
    };

    const updateStatus = async (id, status) => {
        try {
            setError("");
            await api.patch(`/deployments/${id}/status`, { status });
            await fetchData();
        } catch (err) {
            setError(err.response?.data?.message || "Could not update status.");
        }
    };

    const statusClass = (status) => {
        return `deployment-status ${status}`;
    };

    return (
        <section className="dashboard-content">
            <div className="welcome-section">
                <div>
                    <p className="eyebrow">WORKSPACE</p>
                    <h1>Deployments</h1>
                    <p className="welcome-description">
                        Manage application releases across your environments.
                    </p>
                </div>

                <button className="primary-button" onClick={() => setShowForm(true)}>
                    <Plus size={17} /> New Deployment
                </button>
            </div>

            {error && <div className="auth-error">{error}</div>}

            {showForm && (
                <div className="project-form-overlay">
                    <div className="project-form-card">
                        <div className="project-form-header">
                            <h2>Create Deployment</h2>
                            <button
                                className="project-close"
                                type="button"
                                onClick={() => setShowForm(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {projects.length === 0 ? (
                            <p>Create a project before adding a deployment.</p>
                        ) : (
                            <form onSubmit={handleCreate}>
                                <label>Project *</label>
                                <select
                                    name="project"
                                    value={form.project}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select a project</option>
                                    {projects.map((project) => (
                                        <option key={project._id} value={project._id}>
                                            {project.name}
                                        </option>
                                    ))}
                                </select>

                                <label>Version *</label>
                                <input
                                    name="version"
                                    value={form.version}
                                    onChange={handleChange}
                                    placeholder="e.g. v1.0.1"
                                    required
                                    maxLength={50}
                                />

                                <label>Environment</label>
                                <select
                                    name="environment"
                                    value={form.environment}
                                    onChange={handleChange}
                                >
                                    <option value="development">Development</option>
                                    <option value="staging">Staging</option>
                                    <option value="production">Production</option>
                                </select>

                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Deployment details"
                                    rows="3"
                                    maxLength={1000}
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
                                        Create Deployment
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

            <div className="panel deployment-list-panel">
                <div className="panel-header">
                    <div>
                        <h3>All Deployments</h3>
                        <p>{deployments.length} deployment records</p>
                    </div>
                    <Rocket size={21} className="panel-icon" />
                </div>

                {loading ? (
                    <p>Loading deployments...</p>
                ) : deployments.length === 0 ? (
                    <div className="project-empty">
                        <Rocket size={35} />
                        <h3>No deployments yet</h3>
                        <p>Create your first deployment to get started.</p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>VERSION</th>
                                    <th>PROJECT</th>
                                    <th>ENVIRONMENT</th>
                                    <th>STATUS</th>
                                    <th>UPDATE STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {deployments.map((deployment) => (
                                    <tr key={deployment._id}>
                                        <td><strong>{deployment.version}</strong></td>
                                        <td>{deployment.project?.name || "Project"}</td>
                                        <td>
                                            <span className="environment">
                                                {deployment.environment}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={statusClass(deployment.status)}>
                                                {deployment.status}
                                            </span>
                                        </td>
                                        <td>
                                            <select
                                                value={deployment.status}
                                                onChange={(e) =>
                                                    updateStatus(deployment._id, e.target.value)
                                                }
                                                aria-label={`Update status for ${deployment.version}`}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="in-progress">In Progress</option>
                                                <option value="successful">Successful</option>
                                                <option value="failed">Failed</option>
                                                <option value="rolled-back">Rolled Back</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <button className="secondary-button refresh-button" onClick={fetchData}>
                <RefreshCw size={15} /> Refresh
            </button>
        </section>
    );
}

export default Deployments;
