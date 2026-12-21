
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function AdminResources() {

    const router = useRouter();

    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [availability, setAvailability] = useState("All");

    // Get all resources
    function fetchResources() {

        fetch("http://localhost:3001/api/resources")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to load resources.");
                }
                return response.json();
            })
            .then((data) => {
                setResources(data);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });
    }

    // Check Admin Authentication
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
            .then((data) => {

                if (!data.authenticated) {
                    router.replace("/admin/login");
                    throw new Error("Authentication required.");
                }

                fetchResources();

            })
            .catch((error) => {

                if (error.message !== "Authentication required.") {
                    setError(error.message);
                    setLoading(false);
                }

            });

    }, [router]);


    // Delete a resource
    function deleteResource(id) {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this resource?"
        );

        if (!confirmDelete) {
            return;
        }

        fetch(`http://localhost:3001/api/resources/${id}`, {
            method: "DELETE",
            credentials: "include"
        })
            .then((response) => {

                if (response.status === 401 || response.status === 403) {
                    router.replace("/admin/login");
                    throw new Error("Admin authentication required.");
                }

                if (!response.ok) {
                    throw new Error("Unable to delete this resource.");
                }

                return response.json();

            })
            .then(() => {

                setResources((previousResources) =>
                    previousResources.filter(
                        (resource) => resource._id !== id
                    )
                );

                alert("Resource deleted successfully!");

            })
            .catch((error) => {

                if (error.message !== "Admin authentication required.") {
                    alert(error.message);
                }

            });

    }


    // Search and filter resources
    const filteredResources = resources.filter((resource) => {

        const searchMatch =
            resource.title.toLowerCase().includes(search.toLowerCase()) ||
            resource.ownerName.toLowerCase().includes(search.toLowerCase()) ||
            (resource.categoryId?.categoryName || "")
                .toLowerCase()
                .includes(search.toLowerCase());

        const availabilityMatch =
            availability === "All" ||
            resource.availability === availability;

        return searchMatch && availabilityMatch;
    });


    return (

        <main className="admin-resources-page">

            <div className="container">

                {/* Page Heading */}
                <div className="admin-resource-heading">

                    <div>
                        <span className="admin-eyebrow">
                            ADMINISTRATION / RESOURCES
                        </span>

                        <h1>Resource Management</h1>

                        <p>
                            Review and manage all resources shared by
                            students across the campus.
                        </p>
                    </div>

                    <Link href="/admin" className="admin-back-link">
                        <i className="bi bi-arrow-left"></i>
                        Back to Dashboard
                    </Link>

                </div>


                {/* Statistics */}
                <div className="admin-resource-stats">

                    <div className="admin-resource-stat">
                        <span>Total Resources</span>
                        <h2>{resources.length}</h2>
                        <i className="bi bi-box-seam"></i>
                    </div>

                    <div className="admin-resource-stat">
                        <span>Available</span>
                        <h2>
                            {resources.filter(
                                (resource) =>
                                    resource.availability === "Available"
                            ).length}
                        </h2>
                        <i className="bi bi-check-circle"></i>
                    </div>

                    <div className="admin-resource-stat">
                        <span>Reserved</span>
                        <h2>
                            {resources.filter(
                                (resource) =>
                                    resource.availability === "Reserved"
                            ).length}
                        </h2>
                        <i className="bi bi-clock-history"></i>
                    </div>

                    <div className="admin-resource-stat">
                        <span>Unavailable</span>
                        <h2>
                            {resources.filter(
                                (resource) =>
                                    resource.availability === "Unavailable"
                            ).length}
                        </h2>
                        <i className="bi bi-slash-circle"></i>
                    </div>

                </div>


                {/* Resource Management Section */}
                <section className="admin-resource-panel">

                    <div className="admin-resource-panel-heading">

                        <div>
                            <h2>All Resource Listings</h2>
                            <p>
                                Search, review, and manage student listings.
                            </p>
                        </div>

                        <span className="admin-resource-count">
                            {filteredResources.length} Listings
                        </span>

                    </div>


                    {/* Search and Filter */}
                    <div className="admin-resource-filters">

                        <div className="admin-resource-search">
                            <i className="bi bi-search"></i>

                            <input
                                type="text"
                                placeholder="Search by title, owner, or category..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            value={availability}
                            onChange={(e) => setAvailability(e.target.value)}
                        >
                            <option value="All">All Availability</option>
                            <option value="Available">Available</option>
                            <option value="Reserved">Reserved</option>
                            <option value="Unavailable">Unavailable</option>
                        </select>

                    </div>


                    {/* Resources */}
                    {loading ? (

                        <div className="admin-resource-message">
                            <i className="bi bi-arrow-repeat"></i>
                            <p>Loading resources...</p>
                        </div>

                    ) : error ? (

                        <div className="admin-resource-message error">
                            <i className="bi bi-exclamation-circle"></i>
                            <p>{error}</p>
                            <button onClick={fetchResources}>
                                Try Again
                            </button>
                        </div>

                    ) : filteredResources.length === 0 ? (

                        <div className="admin-resource-message">
                            <i className="bi bi-inbox"></i>
                            <h3>No resources found</h3>
                            <p>
                                Try changing your search or availability filter.
                            </p>
                        </div>

                    ) : (

                        <div className="admin-resource-table-wrapper">

                            <table className="admin-resource-table">

                                <thead>
                                    <tr>
                                        <th>Resource</th>
                                        <th>Category</th>
                                        <th>Owner</th>
                                        <th>Sharing Type</th>
                                        <th>Availability</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredResources.map((resource) => (

                                        <tr key={resource._id}>

                                            <td>
                                                <div className="admin-resource-title">
                                                    <span className="admin-resource-icon">
                                                        <i className="bi bi-box"></i>
                                                    </span>

                                                    <div>
                                                        <strong>{resource.title}</strong>
                                                        <small>
                                                            {resource.condition} Condition
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                {resource.categoryId?.categoryName || "Uncategorized"}
                                            </td>

                                            <td>{resource.ownerName}</td>

                                            <td>
                                                <span className="admin-sharing-type">
                                                    {resource.sharingType}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={`admin-availability ${resource.availability?.toLowerCase()}`}>
                                                    {resource.availability}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="admin-resource-actions">

                                                    <Link
                                                        href={`/resources/${resource._id}`}
                                                        className="admin-view-action"
                                                        title="View resource"
                                                    >
                                                        <i className="bi bi-eye"></i>
                                                    </Link>

                                                    <button
                                                        className="admin-delete-action"
                                                        onClick={() => deleteResource(resource._id)}
                                                        title="Delete resource"
                                                    >
                                                        <i className="bi bi-trash3"></i>
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </div>

        </main>

    );
}

export default AdminResources;
