import { useState, useEffect, useRef } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    FolderKanban,
    Rocket,
    ClipboardCheck,
    AlertTriangle,
    Activity,
    Settings,
    Search,
    Menu,
    X,
    LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Layout() {
    const { user, logout } = useAuth();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);

    const searchRef = useRef(null);

    const location = useLocation();
    const navigate = useNavigate();

    const navigation = [
        { name: "Dashboard", path: "/", icon: LayoutDashboard },
        { name: "Projects", path: "/projects", icon: FolderKanban },
        { name: "Deployments", path: "/deployments", icon: Rocket },
        { name: "Readiness", path: "/readiness", icon: ClipboardCheck },
        { name: "Incidents", path: "/incidents", icon: AlertTriangle },
        { name: "Activity History", path: "/activity", icon: Activity },
        { name: "Settings", path: "/settings", icon: Settings },
    ];

    const currentPage =
        navigation.find((item) => item.path === location.pathname)?.name ||
        "Workspace";

    useEffect(() => {
        function handleOutsideClick(event) {
            if (
                searchRef.current &&
                !searchRef.current.contains(event.target)
            ) {
                setSearchOpen(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    useEffect(() => {
        const query = searchQuery.trim().toLowerCase();

        if (!query) {
            setSearchResults([]);
            setSearchLoading(false);
            return;
        }

        let cancelled = false;

        async function performSearch() {
            setSearchLoading(true);

            try {
                const [projectResponse, deploymentResponse, incidentResponse] =
                    await Promise.all([
                        api.get("/projects"),
                        api.get("/deployments"),
                        api.get("/incidents"),
                    ]);

                if (cancelled) return;

                const getArray = (response, keys) => {
                    const data = response.data;

                    if (Array.isArray(data)) return data;

                    for (const key of keys) {
                        if (Array.isArray(data?.[key])) {
                            return data[key];
                        }
                    }

                    return [];
                };

                const projects = getArray(projectResponse, ["projects"]);
                const deployments = getArray(deploymentResponse, ["deployments"]);
                const incidents = getArray(incidentResponse, ["incidents"]);

                const results = [];

                projects.forEach((project) => {
                    const text = [
                        project.name,
                        project.description,
                    ].join(" ").toLowerCase();

                    if (text.includes(query)) {
                        results.push({
                            id: project._id,
                            title: project.name,
                            subtitle: project.description || "Project",
                            type: "Project",
                            path: "/projects",
                            icon: FolderKanban,
                        });
                    }
                });

                deployments.forEach((deployment) => {
                    const text = [
                        deployment.version,
                        deployment.environment,
                        deployment.status,
                    ].join(" ").toLowerCase();

                    if (text.includes(query)) {
                        results.push({
                            id: deployment._id,
                            title: deployment.version || "Deployment",
                            subtitle: `${deployment.environment || ""} • ${deployment.status || ""}`,
                            type: "Deployment",
                            path: "/deployments",
                            icon: Rocket,
                        });
                    }
                });

                incidents.forEach((incident) => {
                    const text = [
                        incident.title,
                        incident.description,
                        incident.severity,
                        incident.status,
                    ].join(" ").toLowerCase();

                    if (text.includes(query)) {
                        results.push({
                            id: incident._id,
                            title: incident.title,
                            subtitle: `${incident.severity || ""} • ${incident.status || ""}`,
                            type: "Incident",
                            path: "/incidents",
                            icon: AlertTriangle,
                        });
                    }
                });

                setSearchResults(results.slice(0, 10));

            } catch (error) {
                console.error("Search failed:", error);
                setSearchResults([]);
            } finally {
                if (!cancelled) {
                    setSearchLoading(false);
                }
            }
        }

        const timer = setTimeout(performSearch, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [searchQuery]);

    const openResult = (path) => {
        setSearchOpen(false);
        setSearchQuery("");
        navigate(path);
    };

    return (
        <div className="app-layout">

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

                <div className="brand">
                    <div className="brand-icon">
                        <Rocket size={22} />
                    </div>

                    <span>
                        Release<span className="brand-accent">Radar</span>
                    </span>

                    <button
                        className="mobile-close"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X size={20} />
                    </button>
                </div>

                <p className="nav-label">WORKSPACE</p>

                <nav className="navigation">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/"}
                                className={({ isActive }) =>
                                    `nav-item ${isActive ? "active" : ""}`
                                }
                                onClick={() => setSidebarOpen(false)}
                            >
                                <Icon size={19} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="sidebar-bottom">
                    <div className="user-profile">
                        <div className="avatar">
                            {user?.name?.charAt(0).toUpperCase() || "U"}
                        </div>

                        <div>
                            <strong>{user?.name || "User"}</strong>
                            <small>{user?.role || "Developer"}</small>
                        </div>

                        <button
                            onClick={logout}
                            title="Logout"
                            style={{
                                background: "none",
                                border: "none",
                                color: "white",
                                cursor: "pointer",
                            }}
                        >
                            <LogOut size={17} />
                        </button>
                    </div>
                </div>

            </aside>

            <main className="main-content">

                <header className="topbar">

                    <button
                        className="mobile-menu"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <Menu size={22} />
                    </button>

                    <div className="breadcrumb">
                        Workspace <span>/</span> {currentPage}
                    </div>

                    <div className="topbar-actions">

                        <div className="search-box" ref={searchRef}>
                            <Search size={17} />

                            <input
                                type="text"
                                placeholder="Search"
                                value={searchQuery}
                                onChange={(event) => {
                                    setSearchQuery(event.target.value);
                                    setSearchOpen(true);
                                }}
                                onFocus={() => setSearchOpen(true)}
                            />

                            {searchQuery && (
                                <button
                                    className="search-clear"
                                    onClick={() => {
                                        setSearchQuery("");
                                        setSearchResults([]);
                                    }}
                                    type="button"
                                >
                                    <X size={15} />
                                </button>
                            )}

                            {searchOpen && searchQuery.trim() && (
                                <div className="global-search-results">

                                    {searchLoading ? (
                                        <p className="search-message">
                                            Searching...
                                        </p>
                                    ) : searchResults.length > 0 ? (
                                        searchResults.map((result, index) => {
                                            const Icon = result.icon;

                                            return (
                                                <button
                                                    key={`${result.type}-${result.id || index}`}
                                                    className="search-result-item"
                                                    onClick={() => openResult(result.path)}
                                                >
                                                    <div className="search-result-icon">
                                                        <Icon size={18} />
                                                    </div>

                                                    <div className="search-result-text">
                                                        <strong>{result.title}</strong>
                                                        <span>{result.subtitle}</span>
                                                    </div>

                                                    <small>{result.type}</small>
                                                </button>
                                            );
                                        })
                                    ) : (
                                        <p className="search-message">
                                            No matching results found.
                                        </p>
                                    )}

                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="top-avatar"
                            onClick={() => navigate("/settings")}
                            title="Open Settings"
                            aria-label="Open Settings"
                        >
                            {user?.name?.charAt(0).toUpperCase() || "U"}
                        </button>

                    </div>

                </header>

                <Outlet />

            </main>

        </div>
    );
}

export default Layout;
