
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Dashboard() {

    const router = useRouter();

    const [student, setStudent] = useState(null);
    const [resources, setResources] = useState([]);
    const [receivedRequests, setReceivedRequests] = useState([]);
    const [sentRequests, setSentRequests] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteMessage, setDeleteMessage] = useState("");
    const [deletingId, setDeletingId] = useState("");

    // Fetch Student and Dashboard Data
    useEffect(() => {

        fetch("http://localhost:3001/api/student-auth/me", {
            credentials: "include"
        })
            .then((response) => {

                if (!response.ok) {
                    router.replace("/login");
                    return null;
                }

                return response.json();

            })
            .then((data) => {

                if (!data || !data.authenticated) {
                    router.replace("/login");
                    return null;
                }

                setStudent(data.student);

                return Promise.all([

                    fetch("http://localhost:3001/api/resources"),

                    fetch("http://localhost:3001/api/requests/incoming", {
                        credentials: "include"
                    }),

                    fetch("http://localhost:3001/api/requests/sent", {
                        credentials: "include"
                    })

                ]).then((responses) => ({

                    responses: responses,
                    studentId: data.student._id

                }));

            })
            .then((result) => {

                if (!result) return;

                const { responses, studentId } = result;

                if (responses.some((response) => !response.ok)) {
                    throw new Error("Unable to load dashboard data.");
                }

                return Promise.all(
                    responses.map((response) => response.json())
                ).then((data) => ({

                    data: data,
                    studentId: studentId

                }));

            })
            .then((result) => {

                if (!result) return;

                const { data, studentId } = result;

                const allResources = data[0];

                setResources(
                    allResources.filter((resource) =>
                        resource.ownerId?.toString() === studentId
                    )
                );

                setReceivedRequests(data[1]);
                setSentRequests(data[2]);

                setLoading(false);

            })
            .catch((error) => {

                setError(error.message);
                setLoading(false);

            });

    }, []);


    const pendingRequests = receivedRequests.filter(
        (request) => request.status === "Pending"
    );

    const approvedRequests = receivedRequests.filter(
        (request) => request.status === "Approved"
    );

    const recentResources = [...resources]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 4);


    // Delete Student's Resource
    function deleteResource(resourceId) {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this resource?"
        );

        if (!confirmDelete) return;

        setDeletingId(resourceId);
        setDeleteMessage("");

        fetch(`http://localhost:3001/api/resources/${resourceId}`, {

            method: "DELETE",
            credentials: "include"

        })
            .then((response) => {

                return response.json().then((data) => ({

                    status: response.status,
                    data: data

                }));

            })
            .then((result) => {

                if (result.status !== 200) {
                    throw new Error(
                        result.data.message || "Unable to delete resource."
                    );
                }

                setResources((previousResources) =>
                    previousResources.filter(
                        (resource) => resource._id !== resourceId
                    )
                );

                setDeleteMessage(
                    result.data.message || "Resource deleted successfully!"
                );

            })
            .catch((error) => {

                setDeleteMessage(error.message);

            })
            .finally(() => {

                setDeletingId("");

            });

    }


    // Student Logout
    function handleLogout() {

        fetch("http://localhost:3001/api/student-auth/logout", {

            method: "POST",
            credentials: "include"

        })
            .then((response) => {

                if (!response.ok) {
                    throw new Error("Logout failed.");
                }

                router.replace("/login");
                router.refresh();

            })
            .catch((error) => {

                setError(error.message);

            });

    }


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

                    <div>

                        <button
                            onClick={handleLogout}
                            className="dashboard-add-btn"
                        >
                            Logout
                        </button>

                        <Link href="/add-resource" className="dashboard-add-btn">
                            <i className="bi bi-plus-lg"></i>
                            Add Resource
                        </Link>

                    </div>

                </section>


                {/* Student Information */}
                <section className="dashboard-name-card">

                    <div className="dashboard-name-icon">
                        <i className="bi bi-person"></i>
                    </div>

                    <div className="dashboard-name-content">

                        <label>Welcome, {student?.name}</label>

                        <p>{student?.email}</p>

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

                        <Link href="/login">Go to Login</Link>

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

                                <h2>{resources.length}</h2>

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


                            {deleteMessage && (

                                <p className="request-action-feedback">
                                    {deleteMessage}
                                </p>

                            )}


                            {recentResources.length === 0 ? (

                                <div className="dashboard-empty">

                                    <i className="bi bi-box"></i>

                                    <h3>No Resources Yet</h3>

                                    <p>
                                        You haven't published any resources yet.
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


                                            <button
                                                type="button"
                                                className="reject-btn"
                                                disabled={deletingId === resource._id}
                                                onClick={() => deleteResource(resource._id)}
                                            >
                                                {deletingId === resource._id
                                                    ? "Deleting..."
                                                    : "Delete"}
                                            </button>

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
