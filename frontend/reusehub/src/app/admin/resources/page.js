
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function AdminResources() {

    const router = useRouter();

    const [resources, setResources] = useState([]);
    const [categories, setCategories] = useState([]);
    const [students, setStudents] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [availability, setAvailability] = useState("All");

    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [formError, setFormError] = useState("");
    const [success, setSuccess] = useState("");

    const [title, setTitle] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [description, setDescription] = useState("");
    const [condition, setCondition] = useState("Good");
    const [sharingType, setSharingType] = useState("Free");
    const [ownerId, setOwnerId] = useState("");
    const [contact, setContact] = useState("");
    const [image, setImage] = useState(null);


    // Get All Resources
    function fetchResources() {

        fetch("http://localhost:3001/api/resources", {
            credentials: "include"
        })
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

                // Fetch Categories
                return Promise.all([

                    fetch("http://localhost:3001/api/categories", {
                        credentials: "include"
                    }).then((response) => {

                        if (!response.ok) {
                            throw new Error("Failed to load categories.");
                        }

                        return response.json();

                    }),

                    // Fetch Registered Students
                    fetch("http://localhost:3001/api/resources/students", {
                        credentials: "include"
                    }).then((response) => {

                        if (!response.ok) {
                            throw new Error("Failed to load registered students.");
                        }

                        return response.json();

                    })

                ]);

            })
            .then(([categoryData, studentData]) => {

                setCategories(categoryData);
                setStudents(studentData);

                fetchResources();

            })
            .catch((error) => {

                if (error.message !== "Authentication required.") {
                    setError(error.message);
                    setLoading(false);
                }

            });

    }, [router]);


    // Reset Form
    function resetForm() {

        setTitle("");
        setCategoryId("");
        setDescription("");
        setCondition("Good");
        setSharingType("Free");
        setOwnerId("");
        setContact("");
        setImage(null);
        setFormError("");

    }


    // Add New Resource
    function addResource(e) {

        e.preventDefault();

        setFormError("");
        setSuccess("");

        if (!ownerId) {
            setFormError("Please select an owner student.");
            return;
        }

        if (!categoryId) {
            setFormError("Please select a category.");
            return;
        }

        const formData = new FormData();

        formData.append("title", title);
        formData.append("categoryId", categoryId);
        formData.append("description", description);
        formData.append("condition", condition);
        formData.append("sharingType", sharingType);

        // Send selected student's MongoDB ID
        formData.append("ownerId", ownerId);

        formData.append("contact", contact);

        if (image) {
            formData.append("image", image);
        }

        setSubmitting(true);

        fetch("http://localhost:3001/api/resources", {
            method: "POST",
            credentials: "include",
            headers: {
                "x-auth-role": "admin"
            },
            body: formData
        })
            .then((response) => {

                return response.json().then((data) => {

                    if (!response.ok) {
                        throw new Error(data.message || "Unable to add resource.");
                    }

                    return data;

                });

            })
            .then(() => {

                setSuccess("Resource added successfully!");

                resetForm();

                setShowForm(false);

                fetchResources();

            })
            .catch((error) => {

                setFormError(error.message);

            })
            .finally(() => {

                setSubmitting(false);

            });

    }


    // Delete Resource
    function deleteResource(id) {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this resource?"
        );

        if (!confirmDelete) return;

        fetch(`http://localhost:3001/api/resources/${id}`, {
            method: "DELETE",
            credentials: "include"
        })
            .then((response) => {

                return response.json().then((data) => {

                    if (!response.ok) {
                        throw new Error(data.message || "Unable to delete resource.");
                    }

                    return data;

                });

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

                alert(error.message);

            });

    }


    // Search and Filter
    const filteredResources = resources.filter((resource) => {

        const searchMatch =
            (resource.title || "").toLowerCase().includes(search.toLowerCase()) ||
            (resource.ownerName || "").toLowerCase().includes(search.toLowerCase()) ||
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
                            Review and manage all resources shared across the campus.
                        </p>
                    </div>

                    <div style={{
                        display: "flex",
                        gap: "12px",
                        flexWrap: "wrap"
                    }}>

                        <button
                            type="button"
                            onClick={() => {
                                setShowForm(!showForm);
                                setFormError("");
                                setSuccess("");
                            }}
                            style={{
                                padding: "11px 18px",
                                background: "#236B50",
                                color: "white",
                                border: "none",
                                borderRadius: "8px",
                                cursor: "pointer",
                                fontWeight: "600"
                            }}
                        >
                            <i className="bi bi-plus-circle"></i>
                            {" "}
                            {showForm ? "Close Form" : "Add Resource"}
                        </button>

                        <Link href="/admin" className="admin-back-link">
                            <i className="bi bi-arrow-left"></i>
                            Back to Dashboard
                        </Link>

                    </div>

                </div>


                {/* Success Message */}
                {success && (
                    <div style={{
                        padding: "12px",
                        marginBottom: "20px",
                        background: "#e8f5e9",
                        color: "#236B50",
                        borderRadius: "8px"
                    }}>
                        {success}
                    </div>
                )}


                {/* Add Resource Form */}
                {showForm && (

                    <section className="admin-resource-panel"
                        style={{ marginBottom: "30px" }}>

                        <div className="admin-resource-panel-heading">
                            <div>
                                <h2>Add New Resource</h2>
                                <p>
                                    Admin can list a resource on behalf of any registered student.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={addResource}
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                                gap: "18px",
                                padding: "20px 0"
                            }}>

                            <div>
                                <label>Resource Title *</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Enter resource title"
                                    required
                                />
                            </div>

                            <div>
                                <label>Category *</label>
                                <select
                                    value={categoryId}
                                    onChange={(e) => setCategoryId(e.target.value)}
                                    required
                                >
                                    <option value="">Select Category</option>

                                    {categories.map((category) => (
                                        <option
                                            key={category._id}
                                            value={category._id}
                                        >
                                            {category.categoryName}
                                        </option>
                                    ))}
                                </select>
                            </div>


                            {/* Owner Student Dropdown */}
                            <div>
                                <label>Owner Student *</label>

                                <select
                                    value={ownerId}
                                    onChange={(e) => setOwnerId(e.target.value)}
                                    required
                                >
                                    <option value="">Select Owner Student</option>

                                    {students.map((student) => (
                                        <option
                                            key={student._id}
                                            value={student._id}
                                        >
                                            {student.name} ({student.email})
                                        </option>
                                    ))}

                                </select>

                                {students.length === 0 && (
                                    <small style={{ color: "#c62828" }}>
                                        No registered students found.
                                    </small>
                                )}
                            </div>


                            <div>
                                <label>Contact Information *</label>
                                <input
                                    type="text"
                                    value={contact}
                                    onChange={(e) => setContact(e.target.value)}
                                    placeholder="Enter contact information"
                                    required
                                />
                            </div>

                            <div>
                                <label>Condition *</label>
                                <select
                                    value={condition}
                                    onChange={(e) => setCondition(e.target.value)}
                                >
                                    <option value="New">New</option>
                                    <option value="Good">Good</option>
                                    <option value="Fair">Fair</option>
                                </select>
                            </div>

                            <div>
                                <label>Sharing Type *</label>
                                <select
                                    value={sharingType}
                                    onChange={(e) => setSharingType(e.target.value)}
                                >
                                    <option value="Free">Free</option>
                                    <option value="Borrow">Borrow</option>
                                    <option value="Exchange">Exchange</option>
                                </select>
                            </div>

                            <div style={{ gridColumn: "1 / -1" }}>
                                <label>Description *</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Describe the resource..."
                                    rows="4"
                                    required
                                />
                            </div>

                            <div style={{ gridColumn: "1 / -1" }}>
                                <label>Resource Image (JPG, PNG, WEBP)</label>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => setImage(e.target.files[0] || null)}
                                />
                                <small>Maximum image size: 5 MB</small>
                            </div>

                            {formError && (
                                <p style={{
                                    color: "#c62828",
                                    gridColumn: "1 / -1"
                                }}>
                                    {formError}
                                </p>
                            )}

                            <div style={{
                                gridColumn: "1 / -1",
                                display: "flex",
                                gap: "12px"
                            }}>

                                <button
                                    type="submit"
                                    disabled={submitting || students.length === 0}
                                    style={{
                                        padding: "12px 22px",
                                        background: "#236B50",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "8px",
                                        cursor: submitting ? "not-allowed" : "pointer"
                                    }}
                                >
                                    {submitting ? "Adding..." : "Add Resource"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        resetForm();
                                    }}
                                    style={{
                                        padding: "12px 22px",
                                        border: "1px solid #ccc",
                                        borderRadius: "8px",
                                        background: "white",
                                        cursor: "pointer"
                                    }}
                                >
                                    Cancel
                                </button>

                            </div>

                        </form>

                    </section>

                )}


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
                                (resource) => resource.availability === "Available"
                            ).length}
                        </h2>
                        <i className="bi bi-check-circle"></i>
                    </div>

                    <div className="admin-resource-stat">
                        <span>Reserved</span>
                        <h2>
                            {resources.filter(
                                (resource) => resource.availability === "Reserved"
                            ).length}
                        </h2>
                        <i className="bi bi-clock-history"></i>
                    </div>

                    <div className="admin-resource-stat">
                        <span>Unavailable</span>
                        <h2>
                            {resources.filter(
                                (resource) => resource.availability === "Unavailable"
                            ).length}
                        </h2>
                        <i className="bi bi-slash-circle"></i>
                    </div>

                </div>


                {/* Resource Management */}
                <section className="admin-resource-panel">

                    <div className="admin-resource-panel-heading">

                        <div>
                            <h2>All Resource Listings</h2>
                            <p>Search, review, and manage all listings.</p>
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
                            <button onClick={fetchResources}>Try Again</button>
                        </div>

                    ) : filteredResources.length === 0 ? (

                        <div className="admin-resource-message">
                            <i className="bi bi-inbox"></i>
                            <h3>No resources found</h3>
                            <p>Try changing your search or availability filter.</p>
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
