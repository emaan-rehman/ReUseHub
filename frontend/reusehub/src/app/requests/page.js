
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function RequestsPage() {

    const [requests, setRequests] = useState([]);
    const [studentName, setStudentName] = useState("");
    const [activeTab, setActiveTab] = useState("incoming");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionMessage, setActionMessage] = useState("");
    const [updatingId, setUpdatingId] = useState("");

    // Get All Requests
    useEffect(() => {

        fetch("http://localhost:3001/api/requests")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Unable to load requests.");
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

    }, []);

    // Update Request Status
    function updateStatus(requestId, newStatus) {

        setUpdatingId(requestId);
        setActionMessage("");

        fetch(`http://localhost:3001/api/requests/${requestId}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status: newStatus
            })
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
                        result.data.message || "Unable to update request."
                    );
                }

                setActionMessage(
                    result.data.message || "Request updated successfully!"
                );

                // Refresh requests to show updated statuses
                return fetch("http://localhost:3001/api/requests");
            })
            .then((response) => response.json())
            .then((data) => {
                setRequests(data);
            })
            .catch((error) => {
                setActionMessage(error.message);
            })
            .finally(() => {
                setUpdatingId("");
            });
    }

    // Match Student Name
    const enteredName = studentName.trim().toLowerCase();

    const incomingRequests = requests.filter((request) => {
        return (
            enteredName &&
            request.resourceId &&
            typeof request.resourceId === "object" &&
            request.resourceId.ownerName?.toLowerCase() === enteredName
        );
    });

    const sentRequests = requests.filter((request) => {
        return (
            enteredName &&
            request.requesterName?.toLowerCase() === enteredName
        );
    });

    const displayedRequests =
        activeTab === "incoming" ? incomingRequests : sentRequests;

    // Status Styling
    function getStatusClass(status) {
        return status.toLowerCase();
    }

    return (

        <main className="requests-page">

            <div className="container">

                {/* Page Heading */}
                <div className="requests-heading">

                    <span className="requests-eyebrow">
                        YOUR CAMPUS ACTIVITY
                    </span>

                    <h1>Manage Your Requests</h1>

                    <p>
                        Keep track of the resources you have requested
                        and the requests received for your listings.
                    </p>

                </div>


                {/* Student Name Search */}
                <div className="requests-search-card">

                    <div className="requests-search-icon">
                        <i className="bi bi-person-circle"></i>
                    </div>

                    <div className="requests-search-content">

                        <label htmlFor="studentName">
                            Enter Your Name
                        </label>

                        <p>
                            Use the same name you entered when creating
                            a resource or sending a request.
                        </p>

                        <input
                            id="studentName"
                            type="text"
                            placeholder="e.g. Ali"
                            value={studentName}
                            onChange={(e) => setStudentName(e.target.value)}
                        />

                    </div>

                </div>


                {/* Request Tabs */}
                <div className="requests-tabs">

                    <button
                        className={activeTab === "incoming" ? "active" : ""}
                        onClick={() => setActiveTab("incoming")}
                    >
                        <i className="bi bi-inbox"></i>
                        Incoming Requests
                        <span>{incomingRequests.length}</span>
                    </button>

                    <button
                        className={activeTab === "sent" ? "active" : ""}
                        onClick={() => setActiveTab("sent")}
                    >
                        <i className="bi bi-send"></i>
                        Sent Requests
                        <span>{sentRequests.length}</span>
                    </button>

                </div>


                {/* Request Results */}
                <section className="requests-results">

                    <div className="requests-results-heading">
                        <div>
                            <span className="requests-eyebrow">
                                REQUEST OVERVIEW
                            </span>

                            <h2>
                                {activeTab === "incoming"
                                    ? "Requests Received"
                                    : "Requests Sent"}
                            </h2>
                        </div>

                        <span className="requests-total">
                            {displayedRequests.length} Requests
                        </span>
                    </div>


                    {loading ? (

                        <div className="requests-empty">
                            <div className="loading-spinner"></div>
                            <p>Loading requests...</p>
                        </div>

                    ) : error ? (

                        <div className="requests-empty">
                            <i className="bi bi-exclamation-circle"></i>
                            <h3>Something went wrong</h3>
                            <p>{error}</p>
                        </div>

                    ) : !studentName.trim() ? (

                        <div className="requests-empty">
                            <i className="bi bi-person-search"></i>
                            <h3>Enter Your Name</h3>
                            <p>
                                Enter your name above to view your incoming
                                and sent requests.
                            </p>
                        </div>

                    ) : displayedRequests.length === 0 ? (

                        <div className="requests-empty">
                            <i className="bi bi-inbox"></i>
                            <h3>No Requests Found</h3>
                            <p>
                                There are currently no requests in this section
                                for the entered name.
                            </p>

                            <Link href="/resources" className="btn-primary">
                                Explore Resources
                            </Link>
                        </div>

                    ) : (

                        <div className="request-list">

                            {displayedRequests.map((request) => (

                                <article className="request-item" key={request._id}>

                                    <div className="request-item-top">

                                        <div>
                                            <span className="request-type-label">
                                                {request.requestType} REQUEST
                                            </span>

                                            <h3>
                                                {request.resourceId?.title ||
                                                    "Resource details unavailable"}
                                            </h3>
                                        </div>

                                        <span className={`request-status ${getStatusClass(request.status)}`}>
                                            {request.status}
                                        </span>

                                    </div>


                                    <div className="request-item-info">

                                        <div>
                                            <span>
                                                {activeTab === "incoming"
                                                    ? "Requested By"
                                                    : "Resource Owner"}
                                            </span>

                                            <strong>
                                                {activeTab === "incoming"
                                                    ? request.requesterName
                                                    : request.resourceId?.ownerName || "Unknown"}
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
                                        <div className="request-item-message">
                                            <span>MESSAGE</span>
                                            <p>{request.message}</p>
                                        </div>
                                    )}


                                    <div className="request-item-bottom">

                                        <Link
                                            href={
                                                request.resourceId?._id
                                                    ? `/resources/${request.resourceId._id}`
                                                    : "/resources"
                                            }
                                            className="request-view-link"
                                        >
                                            View Resource
                                            <i className="bi bi-arrow-up-right"></i>
                                        </Link>


                                        {activeTab === "incoming" &&
                                            request.status === "Pending" && (

                                                <div className="request-actions">

                                                    <button
                                                        className="reject-btn"
                                                        disabled={updatingId === request._id}
                                                        onClick={() => updateStatus(request._id, "Rejected")}
                                                    >
                                                        Reject
                                                    </button>

                                                    <button
                                                        className="approve-btn"
                                                        disabled={updatingId === request._id}
                                                        onClick={() => updateStatus(request._id, "Approved")}
                                                    >
                                                        {updatingId === request._id
                                                            ? "Updating..."
                                                            : "Approve"}
                                                    </button>

                                                </div>
                                            )}


                                        {activeTab === "incoming" &&
                                            request.status === "Approved" && (

                                                <button
                                                    className="complete-btn"
                                                    disabled={updatingId === request._id}
                                                    onClick={() => updateStatus(request._id, "Completed")}
                                                >
                                                    {updatingId === request._id
                                                        ? "Updating..."
                                                        : "Mark Completed"}
                                                </button>
                                            )}

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

                    {actionMessage && (
                        <p className="request-action-feedback">
                            {actionMessage}
                        </p>
                    )}

                </section>

            </div>

        </main>

    );
}
