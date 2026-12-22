
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

function EditResource() {

    const { id } = useParams();
    const router = useRouter();

    const [categories, setCategories] = useState([]);

    const [title, setTitle] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [description, setDescription] = useState("");
    const [condition, setCondition] = useState("Good");
    const [sharingType, setSharingType] = useState("Free");
    const [ownerName, setOwnerName] = useState("");
    const [contact, setContact] = useState("");

    const [imageUrl, setImageUrl] = useState("");
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Clean up preview URL
    useEffect(() => {
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    // Check login and resource ownership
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
            .then((studentData) => {

                if (!studentData || !studentData.authenticated) {
                    router.replace("/login");
                    return null;
                }

                return fetch(`http://localhost:3001/api/resources/${id}`)
                    .then((response) => {

                        if (!response.ok) {
                            throw new Error("Resource not found.");
                        }

                        return response.json();
                    })
                    .then((resource) => {

                        // Check whether logged-in student owns this resource
                        if (
                            !resource.ownerId ||
                            resource.ownerId.toString() !== studentData.student._id
                        ) {
                            router.replace("/resources");
                            return null;
                        }

                        return Promise.all([
                            Promise.resolve(resource),

                            fetch("http://localhost:3001/api/categories")
                                .then((response) => {
                                    if (!response.ok) {
                                        throw new Error("Unable to load categories.");
                                    }

                                    return response.json();
                                })
                        ]);
                    });
            })
            .then((result) => {

                if (!result) return;

                const [resource, categoryData] = result;

                setCategories(categoryData);

                setTitle(resource.title);
                setCategoryId(resource.categoryId?._id || resource.categoryId);
                setDescription(resource.description);
                setCondition(resource.condition);
                setSharingType(resource.sharingType);
                setOwnerName(resource.ownerName);
                setContact(resource.contact);

                setImageUrl(resource.imageUrl || "");

                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });

    }, [id, router]);

    // Handle new image selection
    function handleImageChange(e) {

        const selectedImage = e.target.files[0];

        if (!selectedImage) return;

        setError("");

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(selectedImage.type)) {
            setError("Please select a JPG, PNG, or WEBP image.");
            e.target.value = "";
            return;
        }

        if (selectedImage.size > 5 * 1024 * 1024) {
            setError("Image size must not exceed 5 MB.");
            e.target.value = "";
            return;
        }

        setImage(selectedImage);
        setImagePreview(URL.createObjectURL(selectedImage));
    }

    // Update resource
    function handleSubmit(e) {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (!categoryId) {
            setError("Please select a category.");
            return;
        }

        const formData = new FormData();

        formData.append("title", title.trim());
        formData.append("categoryId", categoryId);
        formData.append("description", description.trim());
        formData.append("condition", condition);
        formData.append("sharingType", sharingType);
        formData.append("ownerName", ownerName.trim());
        formData.append("contact", contact.trim());

        if (image) {
            formData.append("image", image);
        }

        setSaving(true);

        fetch(`http://localhost:3001/api/resources/${id}`, {
            method: "PUT",
            credentials: "include",
            body: formData
        })
            .then((response) => {

                return response.json().then((data) => {

                    if (!response.ok) {
                        throw new Error(
                            data.message || "Unable to update resource."
                        );
                    }

                    return data;
                });

            })
            .then(() => {

                setSuccess("Resource updated successfully!");

                setTimeout(() => {
                    router.push(`/resources/${id}`);
                }, 1000);

            })
            .catch((error) => {
                setError(error.message);
            })
            .finally(() => {
                setSaving(false);
            });
    }

    if (loading) {
        return (
            <main className="edit-resource-page">
                <div className="container edit-resource-message">
                    <i className="bi bi-arrow-repeat"></i>
                    <p>Checking login and loading resource details...</p>
                </div>
            </main>
        );
    }

    if (error && !title) {
        return (
            <main className="edit-resource-page">
                <div className="container edit-resource-message">

                    <i className="bi bi-exclamation-circle"></i>

                    <h2>Unable to Load Resource</h2>

                    <p>{error}</p>

                    <Link href="/resources" className="edit-resource-back">
                        Browse Resources
                    </Link>

                </div>
            </main>
        );
    }

    return (

        <main className="edit-resource-page">

            <div className="container">

                <div className="edit-resource-heading">

                    <span>RESOURCE MANAGEMENT / EDIT LISTING</span>

                    <h1>Update Your Resource</h1>

                    <p>
                        Keep your listing information accurate and up to date
                        so other students can find what they need.
                    </p>

                    <Link
                        href={`/resources/${id}`}
                        className="edit-resource-back"
                    >
                        <i className="bi bi-arrow-left"></i>
                        Back to Resource
                    </Link>

                </div>

                <section className="edit-resource-form-panel">

                    <div className="edit-resource-form-title">

                        <div>
                            <span>EDIT LISTING</span>
                            <h2>Resource Information</h2>
                        </div>

                        <i className="bi bi-pencil-square"></i>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="edit-resource-field">

                            <label htmlFor="editTitle">
                                Resource Title *
                            </label>

                            <input
                                type="text"
                                id="editTitle"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />

                        </div>

                        <div className="edit-resource-grid">

                            <div className="edit-resource-field">

                                <label htmlFor="editCategory">
                                    Category *
                                </label>

                                <select
                                    id="editCategory"
                                    value={categoryId}
                                    onChange={(e) => setCategoryId(e.target.value)}
                                    required
                                >

                                    <option value="">
                                        Select Category
                                    </option>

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

                            <div className="edit-resource-field">

                                <label htmlFor="editCondition">
                                    Condition *
                                </label>

                                <select
                                    id="editCondition"
                                    value={condition}
                                    onChange={(e) => setCondition(e.target.value)}
                                >
                                    <option value="New">New</option>
                                    <option value="Good">Good</option>
                                    <option value="Fair">Fair</option>
                                </select>

                            </div>

                        </div>

                        <div className="edit-resource-field">

                            <label htmlFor="editDescription">
                                Description *
                            </label>

                            <textarea
                                id="editDescription"
                                rows="5"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />

                        </div>

                        <div className="edit-resource-field">

                            <label htmlFor="editImage">
                                Resource Image
                            </label>

                            {(imagePreview || imageUrl) && (
                                <div style={{ marginBottom: "15px" }}>

                                    <img
                                        src={imagePreview || imageUrl}
                                        alt="Resource preview"
                                        style={{
                                            width: "200px",
                                            height: "200px",
                                            objectFit: "contain",
                                            background: "#f7f5ef",
                                            borderRadius: "10px",
                                            border: "1px solid #ddd"
                                        }}
                                    />

                                    <p style={{ fontSize: "12px" }}>
                                        {imagePreview
                                            ? "New image preview"
                                            : "Current resource image"
                                        }
                                    </p>

                                </div>
                            )}

                            <input
                                type="file"
                                id="editImage"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleImageChange}
                            />

                            <small>
                                Select a new JPG, PNG, or WEBP image to replace
                                the current one. Maximum size: 5 MB.
                            </small>

                        </div>

                        <div className="edit-resource-field">

                            <label htmlFor="editSharing">
                                Sharing Type *
                            </label>

                            <select
                                id="editSharing"
                                value={sharingType}
                                onChange={(e) => setSharingType(e.target.value)}
                            >
                                <option value="Free">Free</option>
                                <option value="Borrow">Borrow</option>
                                <option value="Exchange">Exchange</option>
                            </select>

                        </div>

                        <div className="edit-resource-divider"></div>

                        <div className="edit-resource-form-title owner-edit-title">

                            <div>
                                <span>CONTACT INFORMATION</span>
                                <h2>Owner Details</h2>
                            </div>

                        </div>

                        <div className="edit-resource-grid">

                            <div className="edit-resource-field">

                                <label htmlFor="editOwner">
                                    Owner Name *
                                </label>

                                <input
                                    type="text"
                                    id="editOwner"
                                    value={ownerName}
                                    onChange={(e) => setOwnerName(e.target.value)}
                                    required
                                />

                            </div>

                            <div className="edit-resource-field">

                                <label htmlFor="editContact">
                                    Contact Information *
                                </label>

                                <input
                                    type="text"
                                    id="editContact"
                                    value={contact}
                                    onChange={(e) => setContact(e.target.value)}
                                    required
                                />

                            </div>

                        </div>

                        {error && (
                            <div className="edit-resource-alert error">
                                <i className="bi bi-exclamation-circle"></i>
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="edit-resource-alert success">
                                <i className="bi bi-check-circle"></i>
                                {success}
                            </div>
                        )}

                        <div className="edit-resource-actions">

                            <Link
                                href={`/resources/${id}`}
                                className="edit-resource-cancel"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                className="edit-resource-submit"
                                disabled={saving}
                            >
                                {saving ? (
                                    "Updating..."
                                ) : (
                                    <>
                                        Save Changes
                                        <i className="bi bi-check-lg"></i>
                                    </>
                                )}
                            </button>

                        </div>

                    </form>

                </section>

            </div>

        </main>

    );

}

export default EditResource;
