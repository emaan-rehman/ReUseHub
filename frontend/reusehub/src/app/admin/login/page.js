"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {

    const router = useRouter();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    function handleLogin(e) {

        e.preventDefault();

        if (username === "admin" && password === "admin123") {

            sessionStorage.setItem("isAdmin", "true");

            router.push("/admin");

        } else {

            setError("Invalid username or password");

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

                    <button type="submit">
                        Login
                    </button>

                </form>

            </div>

        </div>

    );
}