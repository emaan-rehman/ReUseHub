
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function AddResource() {
    const router = useRouter();

    const [categories, setCategories] = useState([]);

    const [title, setTitle] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [description, setDescription] = useState("");
    const [condition, setCondition] = useState("Good");
    const [sharingType, setSharingType] = useState("Free");
    const [ownerName, setOwnerName] = useState("");
    const [contact, setContact] = useState("");

    // Image states
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [loadingCategories, setLoadingCategories] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Clean up image preview URL
    useEffect(() => {
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    // Handle image selection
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

    // Get categories from backend
    useEffect(() => {
        fetch("http://localhost:3001/api/categories")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Unable to load categories.");
                }

                return response.json();
            })
            .then((data) => {
                setCategories(data);
                setLoadingCategories(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoadingCategories(false);
            });
    }, []);

    // Submit resource form
    function handleSubmit(e) {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!categoryId) {
            setError("Please select a category.");
            return;
        }

        // Create FormData for image upload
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

        fetch("http://localhost:3001/api/resources", {
            method: "POST",
            body: formData
        })
            .then((response) => {
                return response.json().then((data) => {
                    if (!response.ok) {
                        throw new Error(
                            data.message || "Unable to add resource."
                        );
                    }

                    return data;
                });
            })
            .then((data) => {
                setSuccess("Your resource has been published successfully!");

                setTitle("");
                setCategoryId("");
                setDescription("");
                setCondition("Good");
                setSharingType("Free");
                setOwnerName("");
                setContact("");

                setImage(null);
                setImagePreview("");

                // Navigate to the newly added resource
                setTimeout(() => {
                    router.push(`/resources/${data.resource._id}`);
                }, 1200);
            })
            .catch((error) => {
                setError(error.message);
            })
            .finally(() => {
                setSaving(false);
            });
    }

    return (
        <main className="add-resource-page">

            <div className="container">

                {/* Heading */}
                <div className="add-resource-heading">

                    <span className="add-resource-eyebrow">
                        SHARE WITH YOUR CAMPUS
                    </span>

                    <h1>Give Your Resources a Second Life.</h1>

                    <p>
                        List something you no longer need and help
                        another student find exactly what they need.
                    </p>

                    <Link href="/resources" className="add-resource-back">
                        <i className="bi bi-arrow-left"></i>
                        Browse Resources
                    </Link>

                </div>

                {/* Form */}
                <section className="add-resource-form-panel">

                    <div className="add-resource-form-heading">

                        <div>
                            <span>NEW LISTING</span>
                            <h2>Resource Information</h2>
                            <p>
                                Provide accurate details so other students
                                can understand your listing.
                            </p>
                        </div>

                        <div className="add-resource-form-icon">
                            <i className="bi bi-box-seam"></i>
                        </div>

                    </div>

                    <form onSubmit={handleSubmit}>

                        {/* Resource Title */}
                        <div className="add-resource-field">

                            <label htmlFor="title">
                                Resource Title *
                            </label>

                            <input
                                type="text"
                                id="title"
                                placeholder="e.g. Programming Fundamentals Book"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />

                        </div>

                        {/* Category and Condition */}
                        <div className="add-resource-form-grid">

                            <div className="add-resource-field">

                                <label htmlFor="category">
                                    Category *
                                </label>

                                <select
                                    id="category"
                                    value={categoryId}
                                    onChange={(e) => setCategoryId(e.target.value)}
                                    required
                                >
                                    <option value="">
                                        {loadingCategories
                                            ? "Loading categories..."
                                            : "Select a category"
                                        }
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

                                {!loadingCategories && categories.length === 0 && (
                                    <small>
                                        No categories found. Ask the admin to
                                        add categories first.
                                    </small>
                                )}

                            </div>

                            <div className="add-resource-field">

                                <label htmlFor="condition">
                                    Condition *
                                </label>

                                <select
                                    id="condition"
                                    value={condition}
                                    onChange={(e) => setCondition(e.target.value)}
                                >
                                    <option value="New">New</option>
                                    <option value="Good">Good</option>
                                    <option value="Fair">Fair</option>
                                </select>

                            </div>

                        </div>

                        {/* Description */}
                        <div className="add-resource-field">

                            <label htmlFor="description">
                                Description *
                            </label>

                            <textarea
                                id="description"
                                rows="5"
                                placeholder="Describe your resource, its features, and any important details..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />

                        </div>

                        {/* Resource Image */}
                        <div className="add-resource-field">

                            <label htmlFor="resourceImage">
                                Resource Image
                            </label>

                            <input
                                type="file"
                                id="resourceImage"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleImageChange}
                            />

                            <small>
                                Select a JPG, PNG, or WEBP image. Maximum size: 5 MB.
                            </small>

                            {imagePreview && (
                                <div style={{ marginTop: "15px" }}>
                                    <p>Image Preview:</p>

                                    <img
                                        src={imagePreview}
                                        alt="Selected resource preview"
                                        style={{
                                            width: "180px",
                                            height: "150px",
                                            objectFit: "cover",
                                            borderRadius: "10px",
                                            border: "1px solid #ddd"
                                        }}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setImage(null);
                                            setImagePreview("");
                                            document.getElementById("resourceImage").value = "";
                                        }}
                                        style={{
                                            display: "block",
                                            marginTop: "8px",
                                            cursor: "pointer"
                                        }}
                                    >
                                        Remove Image
                                    </button>
                                </div>
                            )}

                        </div>

                        {/* Sharing Type */}
                        <div className="add-resource-field">

                            <label>
                                How would you like to share? *
                            </label>

                            <div className="sharing-type-options">

                                <label className={
                                    sharingType === "Free"
                                        ? "sharing-option selected"
                                        : "sharing-option"
                                }>
                                    <input
                                        type="radio"
                                        name="sharingType"
                                        value="Free"
                                        checked={sharingType === "Free"}
                                        onChange={(e) => setSharingType(e.target.value)}
                                    />

                                    <i className="bi bi-gift"></i>

                                    <span>
                                        <strong>Free</strong>
                                        <small>Give it to another student</small>
                                    </span>
                                </label>

                                <label className={
                                    sharingType === "Borrow"
                                        ? "sharing-option selected"
                                        : "sharing-option"
                                }>
                                    <input
                                        type="radio"
                                        name="sharingType"
                                        value="Borrow"
                                        checked={sharingType === "Borrow"}
                                        onChange={(e) => setSharingType(e.target.value)}
                                    />

                                    <i className="bi bi-arrow-left-right"></i>

                                    <span>
                                        <strong>Borrow</strong>
                                        <small>Lend it temporarily</small>
                                    </span>
                                </label>

                                <label className={
                                    sharingType === "Exchange"
                                        ? "sharing-option selected"
                                        : "sharing-option"
                                }>
                                    <input
                                        type="radio"
                                        name="sharingType"
                                        value="Exchange"
                                        checked={sharingType === "Exchange"}
                                        onChange={(e) => setSharingType(e.target.value)}
                                    />

                                    <i className="bi bi-arrow-repeat"></i>

                                    <span>
                                        <strong>Exchange</strong>
                                        <small>Swap with another resource</small>
                                    </span>
                                </label>

                            </div>

                        </div>

                        {/* Owner Details */}
                        <div className="add-resource-divider"></div>

                        <div className="add-resource-form-heading owner-heading">

                            <div>
                                <span>CONTACT INFORMATION</span>
                                <h2>Owner Details</h2>
                                <p>
                                    Students will use these details to
                                    identify and contact you.
                                </p>
                            </div>

                        </div>

                        <div className="add-resource-form-grid">

                            <div className="add-resource-field">

                                <label htmlFor="ownerName">
                                    Your Name *
                                </label>

                                <input
                                    type="text"
                                    id="ownerName"
                                    placeholder="Enter your name"
                                    value={ownerName}
                                    onChange={(e) => setOwnerName(e.target.value)}
                                    required
                                />

                            </div>

                            <div className="add-resource-field">

                                <label htmlFor="contact">
                                    Contact Information *
                                </label>

                                <input
                                    type="text"
                                    id="contact"
                                    placeholder="Email address or phone number"
                                    value={contact}
                                    onChange={(e) => setContact(e.target.value)}
                                    required
                                />

                            </div>

                        </div>

                        {/* Messages */}
                        {error && (
                            <div className="add-resource-alert error">
                                <i className="bi bi-exclamation-circle"></i>
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="add-resource-alert success">
                                <i className="bi bi-check-circle"></i>
                                {success}
                            </div>
                        )}

                        {/* Submit */}
                        <div className="add-resource-submit-area">

                            <p>
                                <i className="bi bi-shield-check"></i>
                                Please make sure your resource details are accurate.
                            </p>

                            <button
                                type="submit"
                                className="add-resource-submit"
                                disabled={saving || loadingCategories || categories.length === 0}
                            >
                                {saving ? (
                                    "Publishing..."
                                ) : (
                                    <>
                                        Publish Resource
                                        <i className="bi bi-arrow-right"></i>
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

export default AddResource;
