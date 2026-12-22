
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Register() {

    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    function handleRegister(e) {
        e.preventDefault();
        setMessage("");

        if (password !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        fetch("http://localhost:3001/api/student-auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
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
                    throw new Error(data.message || "Registration failed.");
                }

                setMessage("Registration successful!");

                setTimeout(() => {
                    router.push("/login");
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

                <h1>Create Student Account</h1>

                <p>Join ReUseHub and start sharing campus resources.</p>

                <form onSubmit={handleRegister}>

                    <input
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />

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
                        minLength={6}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Creating Account..." : "Register"}
                    </button>

                </form>

                {message && <p>{message}</p>}

                <p>
                    Already have an account?{" "}
                    <Link href="/login">Login</Link>
                </p>

            </div>

        </div>
    );
}
