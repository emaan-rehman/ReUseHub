
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ResourceDetails() {

    const { id } = useParams();

    const [resource, setResource] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [requesterName, setRequesterName] = useState("");
    const [requestType, setRequestType] = useState("");
    const [message, setMessage] = useState("");

    const [requestMessage, setRequestMessage] = useState("");
    const [requestLoading, setRequestLoading] = useState(false);

    // Get Resource Details
    useEffect(() => {

        fetch(`http://localhost:3001/api/resources/${id}`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Resource not found.");
                }

                return response.json();
            })
            .then((data) => {
                setResource(data);
                setRequestType(data.sharingType);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });

    }, [id]);

    // Send Resource Request
    function sendRequest(e) {

        e.preventDefault();

        setRequestLoading(true);
        setRequestMessage("");

        const requestData = {
            resourceId: id,
            requesterName: requesterName,
            requestType: requestType,
            message: message
        };

        fetch("http://localhost:3001/api/requests", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestData)
        })
            .then((response) => {
                return response.json().then((data) => ({
                    status: response.status,
                    data: data
                }));
            })
            .then((result) => {

                if (result.status !== 201) {
                    throw new Error(result.data.message || "Request could not be sent.");
                }

                setRequestMessage("Your request has been submitted successfully!");
                setRequesterName("");
                setMessage("");

            })
            .catch((error) => {
                setRequestMessage(error.message);
            })
            .finally(() => {
                setRequestLoading(false);
            });
    }

    if (loading) {
        return (
            <div className="details-state">
                <div className="loading-spinner"></div>
                <p>Loading resource details...</p>
            </div>
        );
    }

    if (error || !resource) {
        return (
            <div className="details-state">
                <i className="bi bi-exclamation-circle"></i>
                <h2>Resource Not Found</h2>
                <p>{error || "This resource is not available."}</p>
                <Link href="/resources" className="btn-primary">
                    Browse Resources
                </Link>
            </div>
        );
    }

    return (

        <main className="resource-details-page">

            <div className="container">

                <Link href="/resources" className="details-back-link">
                    <i className="bi bi-arrow-left"></i>
                    Back to Resources
                </Link>

                <div className="details-layout">

                    {/* Resource Information */}
                    <section className="details-main">

                        <div className="details-visual">

                            <span className="details-visual-label">
                                REUSEHUB MARKETPLACE
                            </span>

                            <div>
                                <span className="details-category">
                                    {resource.categoryId?.categoryName}
                                </span>

                                <h1>{resource.title}</h1>

                                <span className="details-visual-line"></span>
                            </div>

                            <span className="details-visual-bottom">
                                SHARE • BORROW • EXCHANGE
                            </span>

                        </div>

                        <div className="details-information">

                            <div className="details-heading">
                                <div>
                                    <span className="details-eyebrow">
                                        RESOURCE INFORMATION
                                    </span>

                                    <h2>About this resource</h2>
                                </div>

                                <span className={`availability-badge ${resource.availability.toLowerCase()}`}>
                                    {resource.availability}
                                </span>
                            </div>

                            <p className="details-description">
                                {resource.description}
                            </p>

                            <div className="details-specifications">

                                <div>
                                    <span>Condition</span>
                                    <strong>{resource.condition}</strong>
                                </div>

                                <div>
                                    <span>Sharing Type</span>
                                    <strong>{resource.sharingType}</strong>
                                </div>

                                <div>
                                    <span>Category</span>
                                    <strong>{resource.categoryId?.categoryName}</strong>
                                </div>

                                <div>
                                    <span>Availability</span>
                                    <strong>{resource.availability}</strong>
                                </div>

                            </div>

                            <div className="details-owner">

                                <div className="owner-icon">
                                    <i className="bi bi-person"></i>
                                </div>

                                <div>
                                    <span>LISTED BY</span>
                                    <h3>{resource.ownerName}</h3>
                                    <p>{resource.contact}</p>
                                </div>
<Link
    href={`/edit-resource/${resource._id}`}
    className="resource-edit-btn"
>
    <i className="bi bi-pencil-square"></i>
    Edit Resource
</Link>
                            </div>

                        </div>

                    </section>


                    {/* Request Form */}
                    <aside className="request-card">

                        <span className="details-eyebrow">
                            INTERESTED IN THIS RESOURCE?
                        </span>

                        <h2>Send a Request</h2>

                        <p className="request-intro">
                            Fill in your details to send a request to the resource owner.
                        </p>

                        {resource.availability === "Available" ? (

                            <form onSubmit={sendRequest}>

                                <label>Your Name</label>

                                <input
                                    type="text"
                                    placeholder="Enter your name"
                                    value={requesterName}
                                    onChange={(e) => setRequesterName(e.target.value)}
                                    required
                                />

                                <label>Request Type</label>

                                <select
                                    value={requestType}
                                    onChange={(e) => setRequestType(e.target.value)}
                                    required
                                >
                                    <option value="Borrow">Borrow</option>
                                    <option value="Exchange">Exchange</option>
                                    <option value="Free">Free</option>
                                </select>

                                <label>Message (Optional)</label>

                                <textarea
                                    placeholder="Write a message to the owner..."
                                    rows="4"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                ></textarea>

                                <button
                                    type="submit"
                                    className="request-submit-btn"
                                    disabled={requestLoading}
                                >
                                    {requestLoading ? "Sending..." : "Submit Request"}
                                    <i className="bi bi-arrow-right"></i>
                                </button>

                                {requestMessage && (
                                    <p className="request-feedback">
                                        {requestMessage}
                                    </p>
                                )}

                            </form>

                        ) : (

                            <div className="request-unavailable">
                                <i className="bi bi-lock"></i>
                                <h3>Currently Unavailable</h3>
                                <p>This resource is not accepting new requests.</p>
                            </div>

                        )}

                    </aside>

                </div>

            </div>

        </main>

    );
}
