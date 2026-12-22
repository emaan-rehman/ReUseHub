
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function Home() {

    const router = useRouter();

    const [checkingLogin, setCheckingLogin] = useState(true);

useEffect(() => {

    // First check Student Login
    fetch("http://localhost:3001/api/student-auth/me", {
        method: "GET",
        credentials: "include"
    })
        .then((response) => {

            if (response.ok) {
                return response.json();
            }

            // If not a student, check Admin Login
            return fetch("http://localhost:3001/api/auth/me", {
                method: "GET",
                credentials: "include"
            })
                .then((adminResponse) => {

                    if (!adminResponse.ok) {
                        router.replace("/login");
                        return null;
                    }

                    return adminResponse.json();

                });

        })
        .then((data) => {

            if (data && data.authenticated) {
                setCheckingLogin(false);
            } else if (data) {
                router.replace("/login");
            }

        })
        .catch((error) => {

            console.log("Login check failed:", error);
            router.replace("/login");

        });

}, [router]);



    const categories = [
        {
            name: "Books",
            description: "Textbooks and academic books",
            icon: "bi-book",
            number: "01"
        },
        {
            name: "Notes",
            description: "Lecture notes and study material",
            icon: "bi-journal-text",
            number: "02"
        },
        {
            name: "Electronics",
            description: "Useful student gadgets and devices",
            icon: "bi-laptop",
            number: "03"
        },
        {
            name: "Stationery",
            description: "Everyday academic essentials",
            icon: "bi-pencil",
            number: "04"
        },
        {
            name: "Lab Equipment",
            description: "Tools and practical equipment",
            icon: "bi-beaker",
            number: "05"
        },
        {
            name: "Other",
            description: "More resources from your campus",
            icon: "bi-grid",
            number: "06"
        }
    ];

    const steps = [
        {
            number: "01",
            title: "Explore Resources",
            description: "Browse useful resources shared by other students across your campus.",
            icon: "bi-search"
        },
        {
            number: "02",
            title: "Send a Request",
            description: "Choose whether you want to borrow, exchange, or receive an item for free.",
            icon: "bi-send"
        },
        {
            number: "03",
            title: "Connect & Share",
            description: "Connect with the resource owner and give useful items a second life.",
            icon: "bi bi-share-fill"
        }
    ];

    // Prevent showing the Home Page before login verification
    if (checkingLogin) {
        return (
            <div className="container text-center py-5">
                <h3>Checking your login...</h3>
                <p>Please wait.</p>
            </div>
        );
    }

    return (

        <main>

            {/* HERO SECTION */}
            <section className="premium-hero">

                <div className="container premium-hero-content">

                    <div className="hero-left">

                        <div className="hero-badge">
                            <i className="bi bi-stars"></i>
                            CAMPUS RESOURCE SHARING PLATFORM
                        </div>

                        <h1>
                            Good resources.
                            <span> Better shared.</span>
                        </h1>

                        <p className="hero-description">
                            Discover, borrow and exchange useful resources
                            with students on your campus. Make student life
                            easier, more affordable and sustainable.
                        </p>

                        <div className="hero-buttons">

                            <Link href="/resources" className="btn-primary">
                                Explore Marketplace
                                <i className="bi bi-arrow-up-right"></i>
                            </Link>

                            <Link href="/add-resource" className="btn-secondary">
                                <i className="bi bi-plus-lg"></i>
                                Share a Resource
                            </Link>

                        </div>

                        <div className="hero-trust">

                            <div className="trust-icon">
                                <i className="bi bi-mortarboard"></i>
                            </div>

                            <p>
                                <strong>Built for students</strong>
                                <span>A smarter way to share on campus</span>
                            </p>

                        </div>

                    </div>


                    {/* HERO RIGHT VISUAL */}
                    <div className="hero-right">

                        <div className="hero-visual">

                            <div className="visual-top">
                                <span>THE REUSEHUB EXCHANGE</span>
                                <span className="visual-edition">
                                    CAMPUS EDITION / 01
                                </span>
                            </div>

                            <div className="visual-heading">
                                <span>SHARE MORE. WASTE LESS.</span>

                                <h2>
                                    Resources
                                    <br />
                                    find new
                                    <br />
                                    <em>purpose.</em>
                                </h2>
                            </div>

                            <div className="resource-preview book-preview">

                                <div className="preview-icon book-icon">
                                    <i className="bi bi-book-half"></i>
                                </div>

                                <div className="preview-info">
                                    <span>RECENTLY SHARED</span>
                                    <h3>Programming Book</h3>
                                    <p>Books · Good condition</p>
                                </div>

                                <span className="preview-arrow">
                                    <i className="bi bi-arrow-up-right"></i>
                                </span>

                            </div>

                            <div className="resource-preview laptop-preview">

                                <div className="preview-icon laptop-icon">
                                    <i className="bi bi-laptop"></i>
                                </div>

                                <div className="preview-info">
                                    <span>AVAILABLE TO BORROW</span>
                                    <h3>Student Laptop</h3>
                                    <p>Electronics · Available</p>
                                </div>

                                <span className="preview-arrow">
                                    <i className="bi bi-arrow-up-right"></i>
                                </span>

                            </div>

                            <div className="visual-bottom">

                                <div>
                                    <span className="visual-bottom-number">01</span>
                                    <span>DISCOVER</span>
                                </div>

                                <div>
                                    <span className="visual-bottom-number">02</span>
                                    <span>CONNECT</span>
                                </div>

                                <div>
                                    <span className="visual-bottom-number">03</span>
                                    <span>REUSE</span>
                                </div>

                            </div>

                            <div className="visual-decoration"></div>

                        </div>

                        <div className="floating-note">
                            <i className="bi bi-check-circle-fill"></i>
                            <span>Made for campus communities</span>
                        </div>

                    </div>

                </div>

            </section>


            {/* CATEGORIES SECTION */}
            <section className="categories-section">

                <div className="container">

                    <div className="section-heading">

                        <div>
                            <span className="section-label">
                                EXPLORE THE MARKETPLACE
                            </span>

                            <h2>
                                Find what you <span>need.</span>
                            </h2>
                        </div>

                        <Link href="/resources" className="section-link">
                            View all resources
                            <i className="bi bi-arrow-right"></i>
                        </Link>

                    </div>

                    <div className="categories-grid">

                        {categories.map((category) => (

                            <Link
                                href="/resources"
                                className="category-card"
                                key={category.number}
                            >

                                <div className="category-card-top">

                                    <span className="category-icon">
                                        <i className={`bi ${category.icon}`}></i>
                                    </span>

                                    <span className="category-number">
                                        {category.number}
                                    </span>

                                </div>

                                <div className="category-card-bottom">

                                    <h3>{category.name}</h3>
                                    <p>{category.description}</p>

                                    <span className="category-arrow">
                                        <i className="bi bi-arrow-up-right"></i>
                                    </span>

                                </div>

                            </Link>

                        ))}

                    </div>

                </div>

            </section>


            {/* HOW IT WORKS SECTION */}
            <section className="how-section">

                <div className="container">

                    <div className="how-heading">

                        <span className="section-label">
                            SIMPLE BY DESIGN
                        </span>

                        <h2>
                            Sharing made <span>simple.</span>
                        </h2>

                        <p>
                            A simple process that helps students find
                            resources and connect with one another.
                        </p>

                    </div>

                    <div className="steps-grid">

                        {steps.map((step) => (

                            <div className="step-card" key={step.number}>

                                <div className="step-top">

                                    <span className="step-number">
                                        {step.number}
                                    </span>

                                    <span className="step-icon">
                                        <i className={`bi ${step.icon}`}></i>
                                    </span>

                                </div>

                                <h3>{step.title}</h3>
                                <p>{step.description}</p>

                                <div className="step-line"></div>

                            </div>

                        ))}

                    </div>

                </div>

            </section>


            {/* CALL TO ACTION SECTION */}
            <section className="cta-section">

                <div className="container">

                    <div className="cta-content">

                        <div className="cta-text">

                            <span className="cta-label">
                                YOUR CAMPUS. YOUR COMMUNITY.
                            </span>

                            <h2>
                                Have something
                                <br />
                                <em>worth sharing?</em>
                            </h2>

                            <p>
                                List your unused resources and help another
                                student find exactly what they need.
                            </p>

                            <Link href="/add-resource" className="cta-button">
                                Add Your First Resource
                                <i className="bi bi-arrow-up-right"></i>
                            </Link>

                        </div>

                        <div className="cta-decoration">

                            <div className="cta-icon-box">
                                <i className="bi bi-box-seam"></i>
                            </div>

                            <span className="cta-decoration-text">
                                SHARE SOMETHING USEFUL
                            </span>

                            <span className="cta-big-number">RH.</span>

                        </div>

                    </div>

                </div>

            </section>

        </main>

    );

}

export default Home;
