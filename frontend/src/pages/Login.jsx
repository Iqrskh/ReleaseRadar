import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Rocket, Mail, Lock } from "lucide-react";

function Login() {
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(email, password);
            window.location.href = "/";
        } catch (err) {
            setError(
                err.response?.data?.message || "Invalid email or password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <Rocket size={25} />
                </div>

                <h1>Welcome back</h1>

                <p className="auth-subtitle">
                    Sign in to your ReleaseRadar workspace
                </p>

                {error && <div className="auth-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <label>Email address</label>

                    <div className="auth-input">
                        <Mail size={18} />
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-password-heading">
                        <label>Password</label>
                        <Link to="/forgot-password">
                            Forgot Password?
                        </Link>
                    </div>

                    <div className="auth-input">
                        <Lock size={18} />
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button className="auth-submit" disabled={loading}>
                        {loading ? "Signing in..." : "Login"}
                    </button>
                </form>

                <div className="auth-register-link">
                    Don't have an account?{" "}
                    <Link to="/register">Create an account</Link>
                </div>

                <p className="auth-footer">
                    Secure deployment management with ReleaseRadar.
                </p>
            </div>
        </div>
    );
}

export default Login;