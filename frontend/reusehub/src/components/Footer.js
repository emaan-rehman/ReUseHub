
import Link from "next/link";

function Footer() {

    return (

        <footer className="footer">

            <div className="container footer-content">

                {/* Brand */}
                <div className="footer-brand">

                    <Link href="/" className="footer-logo">

                        <span className="footer-logo-icon">
                            <i className="bi bi-box-seam"></i>
                        </span>

                        <h2>ReUseHub</h2>

                    </Link>

                    <p>
                        Share what you have. Find what you need.
                        Build a sustainable campus together.
                    </p>

                </div>


                {/* Quick Links */}
                <div className="footer-links">

                    <h3>Quick Links</h3>

                    <Link href="/">Home</Link>
                    <Link href="/resources">Browse Resources</Link>
                    <Link href="/add-resource">Add Resource</Link>
                    <Link href="/dashboard">Dashboard</Link>

                </div>


                {/* About */}
                <div className="footer-about">

                    <h3>Our Purpose</h3>

                    <p>
                        ReUseHub connects students to share, borrow
                        and exchange useful campus resources.
                        Making campus life more affordable and sustainable.
                    </p>

                </div>

            </div>


            {/* Footer Bottom */}
            <div className="footer-bottom">

                <p>© 2026 ReUseHub. All Rights Reserved.</p>

                <p>Share <span>•</span> Reuse <span>•</span> Connect</p>

            </div>

        </footer>

    );

}

export default Footer;
