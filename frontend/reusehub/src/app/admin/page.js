
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {

    const router = useRouter();

    const [resources, setResources] = useState([]);
    const [requests, setRequests] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Check Admin Authentication and Fetch Dashboard Data
    useEffect(() => {

        fetch("http://localhost:3001/api/auth/me", {
            credentials: "include"
        })
            .then((response) => {

                if (!response.ok) {
                    router.replace("/admin/login");
                    throw new Error("Authentication required.");
                }

                return response.json();

            })
            .then((authData) => {

                if (!authData.authenticated) {
                    router.replace("/admin/login");
                    throw new Error("Authentication required.");
                }

                // Fetch Dashboard Data
              return Promise.all([
    fetch("http://localhost:3001/api/resources", {
        credentials: "include"
    }),

    fetch("http://localhost:3001/api/requests", {
        credentials: "include"
    }),

    fetch("http://localhost:3001/api/categories", {
        credentials: "include"
    })
]);
            })
            .then((responses) => {

                if (responses.some((response) => !response.ok)) {
                    throw new Error("Unable to load admin dashboard.");
                }

                return Promise.all(
                    responses.map((response) => response.json())
                );

            })
            .then((data) => {

                setResources(data[0]);
                setRequests(data[1]);
                setCategories(data[2]);

                setLoading(false);

            })
            .catch((error) => {

                if (error.message !== "Authentication required.") {
                    setError(error.message);
                }

                setLoading(false);

            });

    }, [router]);


    // Admin Logout
    function handleLogout() {

        fetch("http://localhost:3001/api/auth/logout", {
            method: "POST",
            credentials: "include"
        })
            .then((response) => {

                if (!response.ok) {
                    throw new Error("Logout failed.");
                }

                router.replace("/admin/login");

            })
            .catch((error) => {

                setError("Unable to logout. Please try again.");

            });

    }


    // Statistics
    const availableResources = resources.filter(
        (resource) => resource.availability === "Available"
    );

    const pendingRequests = requests.filter(
        (request) => request.status === "Pending"
    );

    const approvedRequests = requests.filter(
        (request) => request.status === "Approved"
    );

    const completedRequests = requests.filter(
        (request) => request.status === "Completed"
    );

    const recentResources = [...resources]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    const recentRequests = [...requests]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);


    if (loading) {
        return (
            <div className="admin-loading">
                <div className="loading-spinner"></div>
                <p>Loading admin dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-loading">
                <i className="bi bi-exclamation-circle"></i>
                <h2>Unable to Load Dashboard</h2>
                <p>{error}</p>
            </div>
        );
    }


    return (

        <main className="admin-dashboard">

            <div className="container">

                {/* Header */}
                <section className="admin-heading">

                    <div>
                        <span className="admin-eyebrow">
                            PLATFORM MANAGEMENT
                        </span>

                        <h1>Admin Dashboard</h1>

                        <p>
                            Monitor resources, manage requests and
                            oversee ReUseHub campus activities.
                        </p>
                    </div>

                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        flexWrap: "wrap"
                    }}>

                        <span className="admin-role">
                            <i className="bi bi-shield-check"></i>
                            Administrator
                        </span>

                        <button
                            type="button"
                            onClick={handleLogout}
                            style={{
                                padding: "10px 18px",
                                border: "1px solid #236B50",
                                borderRadius: "8px",
                                background: "transparent",
                                color: "#236B50",
                                cursor: "pointer",
                                fontWeight: "600"
                            }}
                        >
                            <i className="bi bi-box-arrow-right"></i>
                            {" "}Logout
                        </button>

                    </div>

                </section>


                {/* Statistics */}
                <section className="admin-stats">

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon green">
                            <i className="bi bi-box-seam"></i>
                        </div>

                        <span>Total Resources</span>
                        <h2>{resources.length}</h2>
                        <p>All listed resources</p>
                    </div>

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon blue">
                            <i className="bi bi-check-circle"></i>
                        </div>

                        <span>Available Resources</span>
                        <h2>{availableResources.length}</h2>
                        <p>Ready for requests</p>
                    </div>

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon gold">
                            <i className="bi bi-arrow-left-right"></i>
                        </div>

                        <span>Total Requests</span>
                        <h2>{requests.length}</h2>
                        <p>All submitted requests</p>
                    </div>

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon orange">
                            <i className="bi bi-clock-history"></i>
                        </div>

                        <span>Pending Requests</span>
                        <h2>{pendingRequests.length}</h2>
                        <p>Waiting for a response</p>
                    </div>

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon purple">
                            <i className="bi bi-grid"></i>
                        </div>

                        <span>Total Categories</span>
                        <h2>{categories.length}</h2>
                        <p>Resource categories</p>
                    </div>

                </section>


                {/* Request Summary */}
                <section className="admin-panel">

                    <div className="admin-section-heading">
                        <div>
                            <span className="admin-eyebrow">
                                REQUEST MONITORING
                            </span>

                            <h2>Request Status Overview</h2>
                        </div>

                        <Link href="/admin/requests">
                            Manage Requests
                            <i className="bi bi-arrow-up-right"></i>
                        </Link>
                    </div>

                    <div className="admin-request-summary">

                        <div>
                            <span className="status-indicator pending-dot"></span>
                            <p>Pending</p>
                            <strong>{pendingRequests.length}</strong>
                        </div>

                        <div>
                            <span className="status-indicator approved-dot"></span>
                            <p>Approved</p>
                            <strong>{approvedRequests.length}</strong>
                        </div>

                        <div>
                            <span className="status-indicator rejected-dot"></span>
                            <p>Rejected</p>
                            <strong>
                                {requests.filter(
                                    (request) => request.status === "Rejected"
                                ).length}
                            </strong>
                        </div>

                        <div>
                            <span className="status-indicator completed-dot"></span>
                            <p>Completed</p>
                            <strong>{completedRequests.length}</strong>
                        </div>

                    </div>

                </section>


                {/* Recent Activity */}
                <div className="admin-activity-grid">

                    {/* Recent Resources */}
                    <section className="admin-panel">

                        <div className="admin-section-heading">
                            <div>
                                <span className="admin-eyebrow">
                                    MARKETPLACE
                                </span>

                                <h2>Recent Resources</h2>
                            </div>

                            <Link href="/admin/resources">
                                View All
                                <i className="bi bi-arrow-up-right"></i>
                            </Link>
                        </div>

                        {recentResources.length === 0 ? (

                            <p className="admin-no-data">
                                No resources have been added yet.
                            </p>

                        ) : (

                            <div className="admin-activity-list">

                                {recentResources.map((resource) => (

                                    <div className="admin-activity-item" key={resource._id}>

                                        <div className="admin-activity-icon">
                                            <i className="bi bi-journal-bookmark"></i>
                                        </div>

                                        <div className="admin-activity-info">
                                            <h3>{resource.title}</h3>

                                            <p>
                                                {resource.ownerName}
                                                {" · "}
                                                {resource.categoryId?.categoryName}
                                            </p>
                                        </div>

                                        <span className={`admin-availability ${resource.availability.toLowerCase()}`}>
                                            {resource.availability}
                                        </span>

                                    </div>

                                ))}

                            </div>

                        )}

                    </section>


                    {/* Recent Requests */}
                    <section className="admin-panel">

                        <div className="admin-section-heading">
                            <div>
                                <span className="admin-eyebrow">
                                    STUDENT ACTIVITY
                                </span>

                                <h2>Recent Requests</h2>
                            </div>

                            <Link href="/admin/requests">
                                View All
                                <i className="bi bi-arrow-up-right"></i>
                            </Link>
                        </div>

                        {recentRequests.length === 0 ? (

                            <p className="admin-no-data">
                                No requests have been submitted yet.
                            </p>

                        ) : (

                            <div className="admin-activity-list">

                                {recentRequests.map((request) => (

                                    <div className="admin-activity-item" key={request._id}>

                                        <div className="admin-activity-icon request-icon">
                                            <i className="bi bi-send"></i>
                                        </div>

                                        <div className="admin-activity-info">
                                            <h3>
                                                {request.resourceId?.title || "Resource unavailable"}
                                            </h3>

                                            <p>
                                                {request.requesterName}
                                                {" · "}
                                                {request.requestType}
                                            </p>
                                        </div>

                                        <span className={`admin-request-status ${request.status.toLowerCase()}`}>
                                            {request.status}
                                        </span>

                                    </div>

                                ))}

                            </div>

                        )}

                    </section>

                </div>


                {/* Management Links */}
                <section className="admin-management">

                    <div>
                        <span className="admin-eyebrow">
                            ADMINISTRATION
                        </span>

                        <h2>Platform Management</h2>

                        <p>
                            Access the main management sections of ReUseHub.
                        </p>
                    </div>

                    <div className="admin-management-grid">

                        <Link href="/admin/resources">
                            <i className="bi bi-box-seam"></i>
                            <h3>Manage Resources</h3>
                            <p>Review and remove resource listings.</p>
                            <span>Open Section <i className="bi bi-arrow-right"></i></span>
                        </Link>

                        <Link href="/admin/requests">
                            <i className="bi bi-clipboard-check"></i>
                            <h3>Manage Requests</h3>
                            <p>Monitor all student requests.</p>
                            <span>Open Section <i className="bi bi-arrow-right"></i></span>
                        </Link>

                        <Link href="/admin/categories">
                            <i className="bi bi-grid"></i>
                            <h3>Manage Categories</h3>
                            <p>Add, update and organize categories.</p>
                            <span>Open Section <i className="bi bi-arrow-right"></i></span>
                        </Link>

                    </div>

                </section>

            </div>

        </main>

    );

}
