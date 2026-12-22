
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function Resources() {

    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [condition, setCondition] = useState("All");
    const [sharingType, setSharingType] = useState("All");
    const [availability, setAvailability] = useState("All");
    const [sort, setSort] = useState("newest");

    useEffect(() => {

        fetch("http://localhost:3001/api/resources")

            .then((response) => {
                if (!response.ok) {
                    throw new Error("Unable to load resources.");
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

    }, []);


    const categories = [
        {
            name: "Books",
            icon: "bi-book",
        },
        {
            name: "Notes",
            icon: "bi-journal-text",
        },
        {
            name: "Electronics",
            icon: "bi-laptop",
        },
        {
            name: "Stationery",
            icon: "bi-pencil",
        },
        {
            name: "Lab Equipment",
            icon: "bi-beaker",
        },
        {
            name: "Other",
            icon: "bi-grid",
        }
    ];


    const availableCategories = [
        "All",
        ...new Set(
            resources
                .map((resource) => resource.categoryId?.categoryName)
                .filter(Boolean)
        )
    ];


    // Filter Resources
    let filteredResources = resources.filter((resource) => {

        const matchesSearch =
            resource.title?.toLowerCase().includes(search.toLowerCase()) ||
            resource.description?.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            category === "All" ||
            resource.categoryId?.categoryName === category;

        const matchesCondition =
            condition === "All" ||
            resource.condition === condition;

        const matchesSharingType =
            sharingType === "All" ||
            resource.sharingType === sharingType;

        const matchesAvailability =
            availability === "All" ||
            resource.availability === availability;

        return (
            matchesSearch &&
            matchesCategory &&
            matchesCondition &&
            matchesSharingType &&
            matchesAvailability
        );

    });


    // Sort Resources
    filteredResources.sort((a, b) => {

        if (sort === "newest") {
            return new Date(b.createdAt) - new Date(a.createdAt);
        }

        if (sort === "oldest") {
            return new Date(a.createdAt) - new Date(b.createdAt);
        }

        return 0;

    });


    // Reset Filters
    function resetFilters() {

        setSearch("");
        setCategory("All");
        setCondition("All");
        setSharingType("All");
        setAvailability("All");
        setSort("newest");

    }


    // Select Category
    function selectCategory(categoryName) {
        setCategory(categoryName);
    }


    return (

        <main className="marketplace-page">


            {/* PREMIUM MARKETPLACE HERO */}

            <section className="marketplace-hero">

                <div className="container marketplace-hero-inner">

                    <div className="marketplace-hero-content">

                        <div className="marketplace-eyebrow">
                            <span className="eyebrow-dot"></span>
                            THE REUSEHUB MARKETPLACE
                        </div>

                        <h1>
                            Find something
                            <br />
                            <em>worth sharing.</em>
                        </h1>

                        <p>
                            Discover useful resources, connect with fellow
                            students, and give everyday essentials a
                            meaningful second life.
                        </p>

                        <div className="marketplace-hero-actions">

                            <a href="#resource-list" className="marketplace-explore-btn">
                                Explore Resources
                                <i className="bi bi-arrow-down-right"></i>
                            </a>

                            <Link href="/add-resource" className="marketplace-share-link">
                                Share an item
                                <i className="bi bi-arrow-up-right"></i>
                            </Link>

                        </div>

                        <div className="marketplace-hero-note">
                            <i className="bi bi-mortarboard"></i>
                            <span>Made for a more connected campus community</span>
                        </div>

                    </div>


                    <div className="marketplace-hero-art">

                        <div className="market-art-top">
                            <span>COMMUNITY EXCHANGE</span>
                            <span>RH / 2026</span>
                        </div>

                        <div className="market-art-center">

                            <span className="market-art-small">
                                A BETTER WAY TO SHARE
                            </span>

                            <div className="market-art-symbol">
                                <i className="bi bi-box-seam"></i>
                            </div>

                            <h2>
                                Give useful
                                <br />
                                things a new
                                <br />
                                <em>beginning.</em>
                            </h2>

                        </div>

                        <div className="market-art-bottom">
                            <span>DISCOVER</span>
                            <span>CONNECT</span>
                            <span>REUSE</span>
                        </div>

                        <div className="market-art-outline"></div>

                    </div>

                </div>

                <div className="marketplace-hero-footer">
                    <div className="container">
                        <span>SHARE MORE. DISCOVER MORE.</span>
                        <span>YOUR CAMPUS RESOURCE EXCHANGE</span>
                    </div>
                </div>

            </section>


            {/* CATEGORY SHORTCUTS */}

            <section className="marketplace-categories">

                <div className="container">

                    <div className="marketplace-section-heading">

                        <div>
                            <span className="marketplace-label">
                                BROWSE BY INTEREST
                            </span>

                            <h2>Explore categories</h2>
                        </div>

                        <button
                            className={category === "All" ? "category-reset active" : "category-reset"}
                            onClick={() => selectCategory("All")}
                        >
                            View all
                            <i className="bi bi-arrow-right"></i>
                        </button>

                    </div>


                    <div className="market-category-list">

                        {categories.map((item) => (

                            <button
                                key={item.name}
                                className={category === item.name ? "market-category active" : "market-category"}
                                onClick={() => selectCategory(item.name)}
                            >

                                <span className="market-category-icon">
                                    <i className={`bi ${item.icon}`}></i>
                                </span>

                                <span>{item.name}</span>

                            </button>

                        ))}

                    </div>

                </div>

            </section>


            {/* RESOURCE LISTING */}

            <section className="marketplace-listing" id="resource-list">

                <div className="container">

                    <div className="marketplace-section-heading listing-heading">

                        <div>
                            <span className="marketplace-label">
                                FIND YOUR NEXT ESSENTIAL
                            </span>

                            <h2>Discover resources</h2>

                            <p>
                                Explore what your campus community has to offer.
                            </p>
                        </div>

                        <Link href="/add-resource" className="listing-add-btn">
                            <i className="bi bi-plus-lg"></i>
                            Add Resource
                        </Link>

                    </div>


                    {/* SEARCH AND FILTER PANEL */}

                    <div className="marketplace-filter-panel">

                        <div className="marketplace-search-box">

                            <i className="bi bi-search"></i>

                            <input
                                type="text"
                                placeholder="Search books, notes, electronics..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            {search && (
                                <button onClick={() => setSearch("")}>
                                    <i className="bi bi-x-lg"></i>
                                </button>
                            )}

                        </div>


                        <div className="marketplace-filter-row">

                            <div className="marketplace-filter-title">
                                <i className="bi bi-sliders"></i>
                                Refine results
                            </div>


                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                {availableCategories.map((item) => (
                                    <option key={item} value={item}>
                                        {item === "All" ? "All Categories" : item}
                                    </option>
                                ))}
                            </select>


                            <select
                                value={condition}
                                onChange={(e) => setCondition(e.target.value)}
                            >
                                <option value="All">Any Condition</option>
                                <option value="New">New</option>
                                <option value="Good">Good</option>
                                <option value="Fair">Fair</option>
                            </select>


                            <select
                                value={sharingType}
                                onChange={(e) => setSharingType(e.target.value)}
                            >
                                <option value="All">All Sharing Types</option>
                                <option value="Free">Free</option>
                                <option value="Borrow">Borrow</option>
                                <option value="Exchange">Exchange</option>
                            </select>


                            <select
                                value={availability}
                                onChange={(e) => setAvailability(e.target.value)}
                            >
                                <option value="All">Any Availability</option>
                                <option value="Available">Available</option>
                                <option value="Reserved">Reserved</option>
                                <option value="Unavailable">Unavailable</option>
                            </select>

                        </div>

                    </div>


                    {/* RESULTS BAR */}

                    <div className="marketplace-results-bar">

                        <div>
                            <h3>Community listings</h3>

                            <p>
                                {loading
                                    ? "Fetching resources..."
                                    : `${filteredResources.length} resources found`}
                            </p>
                        </div>


                        <div className="marketplace-sort">

                            <label htmlFor="resource-sort">Sort by</label>

                            <select
                                id="resource-sort"
                                value={sort}
                                onChange={(e) => setSort(e.target.value)}
                            >
                                <option value="newest">Newest first</option>
                                <option value="oldest">Oldest first</option>
                            </select>

                        </div>

                    </div>


                    {/* LOADING */}

                    {loading && (

                        <div className="marketplace-state">

                            <div className="marketplace-loader"></div>

                            <h3>Finding useful resources</h3>

                            <p>Loading the latest campus listings...</p>

                        </div>

                    )}


                    {/* ERROR */}

                    {!loading && error && (

                        <div className="marketplace-state marketplace-error">

                            <i className="bi bi-exclamation-circle"></i>

                            <h3>We couldn't load the listings</h3>

                            <p>{error}</p>

                            <button onClick={() => window.location.reload()}>
                                Try Again
                            </button>

                        </div>

                    )}


                    {/* RESOURCE CARDS */}

                    {!loading && !error && filteredResources.length > 0 && (

                        <div className="premium-resource-grid">

                            {filteredResources.map((resource) => (

                                <article
                                    className="premium-resource-card"
                                    key={resource._id}
                                >

                                    <div className="premium-card-top">

                                        <span className="premium-card-category">
                                            <i className="bi bi-grid"></i>
                                            {resource.categoryId?.categoryName || "Other"}
                                        </span>

                                        <span className={`premium-status ${resource.availability?.toLowerCase()}`}>
                                            <span></span>
                                            {resource.availability}
                                        </span>

                                    </div>


{resource.imageUrl ? (
    <div
        className="resource-visual"
        style={{
            width: "100%",
            height: "230px",
            minHeight: "230px",
            overflow: "hidden",
            borderRadius: "12px",
            background: "#F7F5EF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "12px",
            boxSizing: "border-box"
        }}
    >
        <img
            src={resource.imageUrl}
            alt={resource.title}
            loading="lazy"
            style={{
                display: "block",
                width: "100%",
                height: "100%",
                objectFit: "contain",
                objectPosition: "center",
                borderRadius: "8px"
            }}
        />
    </div>
) : (
    <div className="resource-visual">
        <div className="resource-visual-top">
            <span>REUSEHUB MARKETPLACE</span>
            <span className="resource-visual-dot"></span>
        </div>

        <div className="resource-visual-content">
            <span className="resource-visual-category">
                {resource.categoryId?.categoryName || "Resource"}
            </span>

            <h3>{resource.title}</h3>

            <span className="resource-visual-line"></span>
        </div>

        <div className="resource-visual-bottom">
            <span>SHARE • BORROW • EXCHANGE</span>
            <i className="bi bi-arrow-up-right"></i>
        </div>
    </div>
)}



                                    <div className="premium-resource-body">

                                        <h3>{resource.title}</h3>

                                        <p className="premium-resource-description">
                                            {resource.description}
                                        </p>


                                        <div className="premium-resource-tags">

                                            <span>
                                                <i className="bi bi-stars"></i>
                                                {resource.condition}
                                            </span>

                                            <span>
                                                <i className="bi bi-arrow-left-right"></i>
                                                {resource.sharingType}
                                            </span>

                                        </div>


                                        <div className="premium-resource-owner">

                                            <div className="premium-owner-avatar">
                                                <i className="bi bi-person"></i>
                                            </div>

                                            <div className="premium-owner-info">
                                                <span>LISTED BY</span>
                                                <strong>{resource.ownerName}</strong>
                                            </div>

                                            <Link
                                                href={`/resources/${resource._id}`}
                                                className="premium-card-arrow"
                                                aria-label={`View ${resource.title}`}
                                            >
                                                <i className="bi bi-arrow-up-right"></i>
                                            </Link>

                                        </div>


                                        <Link
                                            href={`/resources/${resource._id}`}
                                            className="premium-resource-link"
                                        >
                                            Explore Resource
                                            <i className="bi bi-arrow-right"></i>
                                        </Link>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}


                    {/* EMPTY STATE */}

                    {!loading && !error && filteredResources.length === 0 && (

                        <div className="marketplace-state marketplace-empty">

                            <div className="empty-state-icon">
                                <i className="bi bi-search"></i>
                            </div>

                            <span className="marketplace-label">
                                NOTHING MATCHED THIS TIME
                            </span>

                            <h3>No resources found</h3>

                            <p>
                                Try another search or adjust your filters
                                to discover more campus resources.
                            </p>

                            <button onClick={resetFilters}>
                                <i className="bi bi-arrow-counterclockwise"></i>
                                Clear all filters
                            </button>

                        </div>

                    )}

                </div>

            </section>


            {/* BOTTOM CALL TO ACTION */}

            <section className="marketplace-bottom-cta">

                <div className="container marketplace-bottom-inner">

                    <div>
                        <span>HAVE SOMETHING TO SHARE?</span>
                        <h2>Make your resources matter.</h2>
                        <p>
                            Someone on your campus might be looking
                            for exactly what you no longer need.
                        </p>
                    </div>

                    <Link href="/add-resource">
                        Share a Resource
                        <i className="bi bi-arrow-up-right"></i>
                    </Link>

                </div>

            </section>

        </main>

    );

}

export default Resources;
