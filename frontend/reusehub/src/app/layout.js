import "bootstrap-icons/font/bootstrap-icons.css";
import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";

export const metadata = {
    title: "ReUseHub | Campus Resource Sharing",
    description: "Share, borrow and exchange resources within your campus."
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>
                <Header />

                {children}

                <Footer />
            </body>
        </html>
    );
}
