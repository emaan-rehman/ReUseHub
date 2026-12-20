
"use client";

import Link from "next/link";
import { useState } from "react";

function Header() {

    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className="header">

            <div className="container header-content">

                {/* Logo */}
                <Link href="/" className="logo">

                    <span className="logo-icon">
                        <i className="bi bi-box-seam"></i>
                    </span>

                    <div>
                        <h2>ReUseHub</h2>
                        <small>Share • Reuse • Connect</small>
                    </div>

                </Link>


                {/* Navigation */}
                <nav className={menuOpen ? "nav-links active" : "nav-links"}>

                    <Link href="/" onClick={() => setMenuOpen(false)}>
                        Home
                    </Link>

                    <Link href="/resources" onClick={() => setMenuOpen(false)}>
                        Browse Resources
                    </Link>
<Link href="/requests" onClick={() => setMenuOpen(false)}>
    My Requests
</Link>
                    <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
                        Dashboard
                    </Link>

                    <Link href="/admin/login" onClick={() => setMenuOpen(false)}>
                        Admin
                    </Link>

                    <Link
                        href="/add-resource"
                        className="header-btn"
                        onClick={() => setMenuOpen(false)}
                    >
                        <i className="bi bi-plus-lg"></i>
                        Add Resource
                    </Link>

                </nav>


                {/* Mobile Menu Button */}
                <button
                    className="menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={menuOpen}
                >
                    <i className={menuOpen ? "bi bi-x-lg" : "bi bi-list"}></i>
                </button>

            </div>

        </header>
    );
}

export default Header;
