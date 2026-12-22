
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {

    const router = useRouter();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin(e) {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const response = await fetch(
                "http://localhost:3001/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        username,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            // Verify admin session
            const authResponse = await fetch(
                "http://localhost:3001/api/auth/me",
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            const authData = await authResponse.json();

            if (!authResponse.ok || !authData.authenticated) {
                throw new Error("Admin session could not be established.");
            }

            router.replace("/admin");

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }

    }

    return (

        <div className="admin-login-container">

            <div className="admin-login-card">

                <h2>Admin Login</h2>

                <p>Login to access the administration panel.</p>

                <form onSubmit={handleLogin}>

                    <div className="form-group">

                        <label>Username</label>

                        <input
                            type="text"
                            placeholder="Enter username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                    </div>

                    {error && (
                        <p className="login-error">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

            </div>

        </div>

    );

}
