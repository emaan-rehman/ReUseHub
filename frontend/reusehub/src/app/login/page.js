
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function StudentLogin() {

    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    function handleLogin(e) {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        fetch("http://localhost:3001/api/student-auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                email,
                password
            })
        })
            .then((response) => {
                return response.json().then((data) => ({
                    ok: response.ok,
                    data
                }));
            })
            .then(({ ok, data }) => {

                if (!ok) {
                    throw new Error(data.message || "Login failed.");
                }

                setMessage("Login successful!");

                setTimeout(() => {
                    router.push("/");
                }, 1000);

            })
            .catch((error) => {
                setMessage(error.message);
            })
            .finally(() => {
                setLoading(false);
            });
    }

    return (
        <div className="auth-container">

            <div className="auth-card">

                <h1>Student Login</h1>

                <p>Welcome back to ReUseHub!</p>

                <form onSubmit={handleLogin}>

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                {message && <p>{message}</p>}

                <p>
                    Don't have an account?{" "}
                    <Link href="/register">Register</Link>
                </p>

            </div>

        </div>
    );
}
