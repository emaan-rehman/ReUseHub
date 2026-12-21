
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function AdminCategories() {

    const router = useRouter();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const [categoryName, setCategoryName] = useState("");
    const [description, setDescription] = useState("");

    const [editId, setEditId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);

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

                fetchCategories();
            })
            .catch(() => {
                router.replace("/admin/login");
            });

    }, []);

    // Get all categories
    function fetchCategories() {

        fetch("http://localhost:3001/api/categories")
            .then((response) => {

                if (!response.ok) {
                    throw new Error("Unable to load categories.");
                }

                return response.json();
            })
            .then((data) => {
                setCategories(data);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });
    }

    // Clear the form
    function resetForm() {
        setCategoryName("");
        setDescription("");
        setEditId(null);
        setError("");
        setSuccess("");
    }

    // Add or Update Category
    function handleSubmit(e) {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (!categoryName.trim() || !description.trim()) {
            setError("Please fill in both category fields.");
            return;
        }

        const categoryData = {
            categoryName: categoryName.trim(),
            description: description.trim()
        };

        const url = editId
            ? `http://localhost:3001/api/categories/${editId}`
            : "http://localhost:3001/api/categories";

        const method = editId ? "PUT" : "POST";

        setSaving(true);

        fetch(url, {
            method: method,
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(categoryData)
        })
            .then((response) => {

                return response.json().then((data) => {

                    if (response.status === 401 || response.status === 403) {
                        router.replace("/admin/login");
                        throw new Error("Admin authentication required.");
                    }

                    if (!response.ok) {
                        throw new Error(data.message || "Something went wrong.");
                    }

                    return data;
                });
            })
            .then(() => {

                setSuccess(
                    editId
                        ? "Category updated successfully!"
                        : "Category added successfully!"
                );

                resetForm();

                fetchCategories();
            })
            .catch((error) => {
                setError(error.message);
            })
            .finally(() => {
                setSaving(false);
            });
    }

    // Load category details into form
    function editCategory(category) {

        setEditId(category._id);
        setCategoryName(category.categoryName);
        setDescription(category.description);

        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Delete category
    function deleteCategory(id) {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmDelete) {
            return;
        }

        fetch(`http://localhost:3001/api/categories/${id}`, {
            method: "DELETE",
            credentials: "include"
        })
            .then((response) => {

                return response.json().then((data) => {

                    if (response.status === 401 || response.status === 403) {
                        router.replace("/admin/login");
                        throw new Error("Admin authentication required.");
                    }

                    if (!response.ok) {
                        throw new Error(data.message || "Unable to delete category.");
                    }

                    return data;
                });
            })
            .then(() => {

                setCategories((previousCategories) =>
                    previousCategories.filter(
                        (category) => category._id !== id
                    )
                );

                setSuccess("Category deleted successfully!");
                setError("");
            })
            .catch((error) => {
                setError(error.message);
                setSuccess("");
            });
    }

    return (

        <main className="admin-categories-page">

            <div className="container">

                {/* Page Heading */}
                <div className="admin-category-heading">

                    <div>
                        <span className="admin-eyebrow">
                            ADMINISTRATION / CATEGORIES
                        </span>

                        <h1>Category Management</h1>

                        <p>
                            Organize the resources available in your
                            campus marketplace.
                        </p>
                    </div>

                    <Link href="/admin" className="admin-back-link">
                        <i className="bi bi-arrow-left"></i>
                        Back to Dashboard
                    </Link>

                </div>


                {/* Category Statistics */}
                <div className="admin-category-summary">

                    <div className="admin-category-summary-icon">
                        <i className="bi bi-grid"></i>
                    </div>

                    <div>
                        <span>Total Categories</span>
                        <h2>{categories.length}</h2>
                    </div>

                    <p>
                        Categories help students find resources
                        more easily.
                    </p>

                </div>


                {/* Add / Edit Category Form */}
                <section className="admin-category-form-panel">

                    <div className="admin-category-section-heading">

                        <div>
                            <span className="admin-category-label">
                                CATEGORY DETAILS
                            </span>

                            <h2>
                                {editId ? "Edit Category" : "Add New Category"}
                            </h2>

                            <p>
                                {editId
                                    ? "Update the selected category information."
                                    : "Create a category for organizing campus resources."
                                }
                            </p>
                        </div>

                        {editId && (
                            <button
                                type="button"
                                className="admin-category-cancel"
                                onClick={resetForm}
                            >
                                <i className="bi bi-x-lg"></i>
                                Cancel Editing
                            </button>
                        )}

                    </div>


                    <form onSubmit={handleSubmit}>

                        <div className="admin-category-form-grid">

                            <div className="admin-category-field">

                                <label htmlFor="categoryName">
                                    Category Name
                                </label>

                                <input
                                    type="text"
                                    id="categoryName"
                                    placeholder="e.g. Books"
                                    value={categoryName}
                                    onChange={(e) => setCategoryName(e.target.value)}
                                    required
                                />

                            </div>


                            <div className="admin-category-field">

                                <label htmlFor="categoryDescription">
                                    Description
                                </label>

                                <input
                                    type="text"
                                    id="categoryDescription"
                                    placeholder="Briefly describe this category"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    required
                                />

                            </div>

                        </div>


                        {error && (
                            <div className="admin-category-alert error">
                                <i className="bi bi-exclamation-circle"></i>
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="admin-category-alert success">
                                <i className="bi bi-check-circle"></i>
                                {success}
                            </div>
                        )}


                        <button
                            type="submit"
                            className="admin-category-submit"
                            disabled={saving}
                        >
                            {saving ? (
                                "Saving..."
                            ) : (
                                <>
                                    <i className={`bi ${editId ? "bi-check-lg" : "bi-plus-lg"}`}></i>
                                    {editId ? "Update Category" : "Add Category"}
                                </>
                            )}
                        </button>

                    </form>

                </section>


                {/* Categories List */}
                <section className="admin-category-list-panel">

                    <div className="admin-category-section-heading">

                        <div>
                            <h2>Existing Categories</h2>
                            <p>
                                Manage the categories used in resource listings.
                            </p>
                        </div>

                        <span className="admin-category-count">
                            {categories.length} Categories
                        </span>

                    </div>


                    {loading ? (

                        <div className="admin-category-message">
                            <i className="bi bi-arrow-repeat"></i>
                            <p>Loading categories...</p>
                        </div>

                    ) : categories.length === 0 ? (

                        <div className="admin-category-message">
                            <i className="bi bi-grid"></i>
                            <h3>No categories available</h3>
                            <p>Add your first category using the form above.</p>
                        </div>

                    ) : (

                        <div className="admin-category-grid">

                            {categories.map((category) => (

                                <div
                                    className="admin-category-card"
                                    key={category._id}
                                >

                                    <div className="admin-category-card-top">

                                        <div className="admin-category-card-icon">
                                            <i className="bi bi-folder2-open"></i>
                                        </div>

                                        <span className="admin-category-card-status">
                                            Active
                                        </span>

                                    </div>


                                    <h3>{category.categoryName}</h3>

                                    <p>{category.description}</p>


                                    <div className="admin-category-card-actions">

                                        <button
                                            className="admin-category-edit"
                                            onClick={() => editCategory(category)}
                                        >
                                            <i className="bi bi-pencil-square"></i>
                                            Edit
                                        </button>

                                        <button
                                            className="admin-category-delete"
                                            onClick={() => deleteCategory(category._id)}
                                        >
                                            <i className="bi bi-trash3"></i>
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </div>

        </main>

    );
}

export default AdminCategories;
