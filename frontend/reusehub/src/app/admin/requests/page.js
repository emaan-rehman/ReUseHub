
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function AdminRequests() {

    const router = useRouter();

    const [requests, setRequests] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState("");
    const [error, setError] = useState("");

    // Check Admin Authentication
    useEffect(() => {

        fetch("http://localhost:3001/api/auth/me", {
            credentials: "include"
        })
            .then((response) => {

                if (!response.ok) {
                    throw new Error("Authentication required.");
                }

                return response.json();
            })
            .then((data) => {

                if (!data.authenticated) {
                    router.replace("/admin/login");
                    return;
                }

                fetchRequests();
            })
            .catch(() => {
                router.replace("/admin/login");
            });

    }, []);

 // Get All Requests
function fetchRequests() {

    fetch("http://localhost:3001/api/requests", {
        credentials: "include"
    })
        .then((response) => {

            if (response.status === 401 || response.status === 403) {
                router.replace("/admin/login");
                throw new Error("Admin authentication required.");
            }

            if (!response.ok) {
                throw new Error("Unable to fetch requests.");
            }

            return response.json();

        })
        .then((data) => {

            setRequests(data);
            setLoading(false);

        })
        .catch((error) => {

            setError(error.message);
            setLoading(false);

        });

}

    // Update Request Status
    function updateStatus(id, status) {

        if (!window.confirm(`Are you sure you want to ${status.toLowerCase()} this request?`)) {
            return;
        }

        setActionId(id);
        setError("");

        fetch(`http://localhost:3001/api/requests/${id}/status`, {
            method: "PUT",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: status })
        })
            .then((response) => {

                return response.json().then((data) => {

                    if (response.status === 401 || response.status === 403) {
                        router.replace("/admin/login");
                        throw new Error("Admin authentication required.");
                    }

                    if (!response.ok) {
                        throw new Error(data.message || "Unable to update request.");
                    }

                    return data;
                });
            })
            .then(() => {
                fetchRequests();
                setActionId("");
            })
            .catch((error) => {
                setError(error.message);
                setActionId("");
            });

    }

    // Search and Filter Requests
    const filteredRequests = requests.filter((request) => {

        const resourceTitle = request.resourceId?.title || "Deleted Resource";
        const requester = request.requesterName || "";

        const searchMatch =
            resourceTitle.toLowerCase().includes(search.toLowerCase()) ||
            requester.toLowerCase().includes(search.toLowerCase());

        const statusMatch =
            statusFilter === "All" || request.status === statusFilter;

        return searchMatch && statusMatch;

    });

    // Request Statistics
    const pendingCount = requests.filter(
        (request) => request.status === "Pending"
    ).length;

    const approvedCount = requests.filter(
        (request) => request.status === "Approved"
    ).length;

    const rejectedCount = requests.filter(
        (request) => request.status === "Rejected"
    ).length;

    const completedCount = requests.filter(
        (request) => request.status === "Completed"
    ).length;

    if (loading) {
        return (
            <main className="admin-requests-page">
                <div className="admin-requests-container">
                    <p className="admin-request-message">Loading requests...</p>
                </div>
            </main>
        );
    }

    return (

        <main className="admin-requests-page">

            <div className="admin-requests-container">

                {/* Page Heading */}
                <div className="admin-requests-heading">

                    <div>
                        <span className="admin-section-label">
                            ADMINISTRATION
                        </span>

                        <h1>Manage Requests</h1>

                        <p>
                            Monitor and manage resource requests submitted
                            by students.
                        </p>
                    </div>

                    <Link href="/admin" className="admin-back-btn">
                        <i className="bi bi-arrow-left"></i>
                        Admin Dashboard
                    </Link>

                </div>

                {/* Error Message */}
                {error && (
                    <div className="admin-request-error">
                        {error}
                    </div>
                )}

                {/* Statistics */}
                <div className="admin-request-stats">

                    <div className="admin-request-stat">
                        <span>Total Requests</span>
                        <h2>{requests.length}</h2>
                    </div>

                    <div className="admin-request-stat">
                        <span>Pending</span>
                        <h2>{pendingCount}</h2>
                    </div>

                    <div className="admin-request-stat">
                        <span>Approved</span>
                        <h2>{approvedCount}</h2>
                    </div>

                    <div className="admin-request-stat">
                        <span>Rejected</span>
                        <h2>{rejectedCount}</h2>
                    </div>

                    <div className="admin-request-stat">
                        <span>Completed</span>
                        <h2>{completedCount}</h2>
                    </div>

                </div>

                {/* Search and Filter */}
                <div className="admin-request-toolbar">

                    <div className="admin-request-search">
                        <i className="bi bi-search"></i>

                        <input
                            type="text"
                            placeholder="Search resource or student..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Completed">Completed</option>
                    </select>

                </div>

                {/* Requests List */}
                <div className="admin-requests-list">

                    <div className="admin-requests-list-heading">
                        <h2>All Student Requests</h2>
                        <span>{filteredRequests.length} requests found</span>
                    </div>

                    {filteredRequests.length === 0 ? (

                        <div className="admin-request-empty">
                            <i className="bi bi-inbox"></i>
                            <h3>No Requests Found</h3>
                            <p>There are no requests matching your search.</p>
                        </div>

                    ) : (

                        filteredRequests.map((request) => (

                            <div className="admin-request-card" key={request._id}>

                                <div className="admin-request-card-top">

                                    <div>
                                        <span className="admin-request-type">
                                            {request.requestType}
                                        </span>

                                        <h3>
                                            {request.resourceId?.title || "Deleted Resource"}
                                        </h3>

                                        <p>
                                            Requested by: <strong>{request.requesterName}</strong>
                                        </p>
                                    </div>

                                    <span className={`admin-request-status status-${request.status.toLowerCase()}`}>
                                        {request.status}
                                    </span>

                                </div>

                                <div className="admin-request-details">

                                    <div>
                                        <span>Resource Owner</span>
                                        <strong>
                                            {request.resourceId?.ownerName || "Not available"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Request Type</span>
                                        <strong>{request.requestType}</strong>
                                    </div>

                                    <div>
                                        <span>Submitted</span>
                                        <strong>
                                            {new Date(request.createdAt).toLocaleDateString()}
                                        </strong>
                                    </div>

                                </div>

                                {request.message && (
                                    <div className="admin-request-message-box">
                                        <span>Student Message</span>
                                        <p>{request.message}</p>
                                    </div>
                                )}

                                {/* Admin Actions */}
                                <div className="admin-request-actions">

                                    {request.status === "Pending" && (
                                        <>
                                            <button
                                                className="admin-approve-btn"
                                                onClick={() => updateStatus(request._id, "Approved")}
                                                disabled={actionId === request._id}
                                            >
                                                <i className="bi bi-check-lg"></i>
                                                Approve
                                            </button>

                                            <button
                                                className="admin-reject-btn"
                                                onClick={() => updateStatus(request._id, "Rejected")}
                                                disabled={actionId === request._id}
                                            >
                                                <i className="bi bi-x-lg"></i>
                                                Reject
                                            </button>
                                        </>
                                    )}

                                    {request.status === "Approved" && (
                                        <button
                                            className="admin-complete-btn"
                                            onClick={() => updateStatus(request._id, "Completed")}
                                            disabled={actionId === request._id}
                                        >
                                            <i className="bi bi-check-circle"></i>
                                            Mark as Completed
                                        </button>
                                    )}

                                    {request.status === "Rejected" && (
                                        <span className="admin-action-note">
                                            This request was rejected.
                                        </span>
                                    )}

                                    {request.status === "Completed" && (
                                        <span className="admin-action-note">
                                            This request is completed.
                                        </span>
                                    )}

                                </div>

                            </div>

                        ))

                    )}

                </div>

            </div>

        </main>

    );

}

export default AdminRequests;
