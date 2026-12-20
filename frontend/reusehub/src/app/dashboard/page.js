
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Dashboard() {

    const [studentName, setStudentName] = useState("");
    const [resources, setResources] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch Resources and Requests
    useEffect(() => {

        Promise.all([
            fetch("http://localhost:3001/api/resources"),
            fetch("http://localhost:3001/api/requests")
        ])
            .then((responses) => {

                if (!responses[0].ok || !responses[1].ok) {
                    throw new Error("Unable to load dashboard data.");
                }

                return Promise.all([
                    responses[0].json(),
                    responses[1].json()
                ]);

            })
            .then((data) => {
                setResources(data[0]);
                setRequests(data[1]);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });

    }, []);

    const name = studentName.trim().toLowerCase();

    // Student's Resources
    const myResources = resources.filter((resource) =>
        name && resource.ownerName?.toLowerCase() === name
    );

    // Requests Received
    const receivedRequests = requests.filter((request) =>
        name &&
        request.resourceId &&
        typeof request.resourceId === "object" &&
        request.resourceId.ownerName?.toLowerCase() === name
    );

    // Requests Sent
    const sentRequests = requests.filter((request) =>
        name && request.requesterName?.toLowerCase() === name
    );

    const pendingRequests = receivedRequests.filter(
        (request) => request.status === "Pending"
    );

    const approvedRequests = receivedRequests.filter(
        (request) => request.status === "Approved"
    );

    const recentResources = [...myResources]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 4);

    return (

        <main className="dashboard-page">

            <div className="container">

                {/* Dashboard Heading */}
                <section className="dashboard-heading">

                    <div>
                        <span className="dashboard-eyebrow">
                            STUDENT OVERVIEW
                        </span>

                        <h1>My Dashboard</h1>

                        <p>
                            Manage your shared resources and keep track
                            of your campus activity.
                        </p>
                    </div>

                    <Link href="/add-resource" className="dashboard-add-btn">
                        <i className="bi bi-plus-lg"></i>
                        Add Resource
                    </Link>

                </section>


                {/* Student Name */}
                <section className="dashboard-name-card">

                    <div className="dashboard-name-icon">
                        <i className="bi bi-person"></i>
                    </div>

                    <div className="dashboard-name-content">
                        <label htmlFor="dashboardName">
                            Enter Your Name
                        </label>

                        <p>
                            Enter the same name used when listing resources
                            or submitting requests.
                        </p>

                        <input
                            id="dashboardName"
                            type="text"
                            placeholder="Enter your student name"
                            value={studentName}
                            onChange={(e) => setStudentName(e.target.value)}
                        />
                    </div>

                </section>


                {loading ? (

                    <div className="dashboard-message">
                        <div className="loading-spinner"></div>
                        <p>Loading your dashboard...</p>
                    </div>

                ) : error ? (

                    <div className="dashboard-message">
                        <i className="bi bi-exclamation-circle"></i>
                        <h3>Unable to Load Dashboard</h3>
                        <p>{error}</p>
                    </div>

                ) : !studentName.trim() ? (

                    <div className="dashboard-message">
                        <i className="bi bi-person-search"></i>
                        <h3>Welcome to ReUseHub</h3>
                        <p>
                            Enter your name above to view your personal
                            dashboard and activity.
                        </p>
                    </div>

                ) : (

                    <>

                        {/* Statistics */}
                        <section className="dashboard-stats">

                            <div className="dashboard-stat-card">
                                <div className="stat-icon green">
                                    <i className="bi bi-box-seam"></i>
                                </div>

                                <span>My Resources</span>
                                <h2>{myResources.length}</h2>
                                <p>Published listings</p>
                            </div>

                            <div className="dashboard-stat-card">
                                <div className="stat-icon gold">
                                    <i className="bi bi-inbox"></i>
                                </div>

                                <span>Received Requests</span>
                                <h2>{receivedRequests.length}</h2>
                                <p>Requests for your resources</p>
                            </div>

                            <div className="dashboard-stat-card">
                                <div className="stat-icon blue">
                                    <i className="bi bi-send"></i>
                                </div>

                                <span>Sent Requests</span>
                                <h2>{sentRequests.length}</h2>
                                <p>Requests you submitted</p>
                            </div>

                            <div className="dashboard-stat-card">
                                <div className="stat-icon orange">
                                    <i className="bi bi-clock-history"></i>
                                </div>

                                <span>Pending Requests</span>
                                <h2>{pendingRequests.length}</h2>
                                <p>Waiting for your response</p>
                            </div>

                        </section>


                        {/* Request Summary */}
                        <section className="dashboard-summary">

                            <div className="dashboard-section-heading">
                                <div>
                                    <span className="dashboard-eyebrow">
                                        REQUEST ACTIVITY
                                    </span>
                                    <h2>Request Summary</h2>
                                </div>

                                <Link href="/requests">
                                    Manage Requests
                                    <i className="bi bi-arrow-up-right"></i>
                                </Link>
                            </div>

                            <div className="summary-grid">

                                <div>
                                    <span>Pending</span>
                                    <strong>{pendingRequests.length}</strong>
                                </div>

                                <div>
                                    <span>Approved</span>
                                    <strong>{approvedRequests.length}</strong>
                                </div>

                                <div>
                                    <span>Rejected</span>
                                    <strong>
                                        {receivedRequests.filter(
                                            (request) => request.status === "Rejected"
                                        ).length}
                                    </strong>
                                </div>

                                <div>
                                    <span>Completed</span>
                                    <strong>
                                        {receivedRequests.filter(
                                            (request) => request.status === "Completed"
                                        ).length}
                                    </strong>
                                </div>

                            </div>

                        </section>


                        {/* Recent Resources */}
                        <section className="dashboard-resources">

                            <div className="dashboard-section-heading">
                                <div>
                                    <span className="dashboard-eyebrow">
                                        YOUR LISTINGS
                                    </span>
                                    <h2>Recently Added Resources</h2>
                                </div>

                                <Link href="/resources">
                                    Browse Marketplace
                                    <i className="bi bi-arrow-up-right"></i>
                                </Link>
                            </div>


                            {recentResources.length === 0 ? (

                                <div className="dashboard-empty">
                                    <i className="bi bi-box"></i>
                                    <h3>No Resources Yet</h3>
                                    <p>
                                        You haven't published any resources
                                        using this name.
                                    </p>

                                    <Link href="/add-resource" className="dashboard-add-btn">
                                        Add Your First Resource
                                    </Link>
                                </div>

                            ) : (

                                <div className="dashboard-resource-list">

                                    {recentResources.map((resource) => (

                                        <div
                                            className="dashboard-resource-item"
                                            key={resource._id}
                                        >

                                            <div className="dashboard-resource-icon">
                                                <i className="bi bi-journal-bookmark"></i>
                                            </div>

                                            <div className="dashboard-resource-info">
                                                <h3>{resource.title}</h3>
                                                <p>
                                                    {resource.categoryId?.categoryName}
                                                    {" · "}
                                                    {resource.sharingType}
                                                </p>
                                            </div>

                                            <span className={`dashboard-availability ${resource.availability.toLowerCase()}`}>
                                                {resource.availability}
                                            </span>

                                            <Link href={`/resources/${resource._id}`}>
                                                <i className="bi bi-arrow-up-right"></i>
                                            </Link>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </section>


                        {/* Quick Actions */}
                        <section className="dashboard-quick-actions">

                            <div>
                                <span className="dashboard-eyebrow">
                                    GET STARTED
                                </span>
                                <h2>Quick Actions</h2>
                            </div>

                            <div className="quick-action-grid">

                                <Link href="/add-resource">
                                    <i className="bi bi-plus-circle"></i>
                                    <h3>Add a Resource</h3>
                                    <p>Share something with your campus.</p>
                                </Link>

                                <Link href="/resources">
                                    <i className="bi bi-search"></i>
                                    <h3>Explore Resources</h3>
                                    <p>Find items shared by other students.</p>
                                </Link>

                                <Link href="/requests">
                                    <i className="bi bi-arrow-left-right"></i>
                                    <h3>Manage Requests</h3>
                                    <p>Track your resource requests.</p>
                                </Link>

                            </div>

                        </section>

                    </>

                )}

            </div>

        </main>

    );
}
