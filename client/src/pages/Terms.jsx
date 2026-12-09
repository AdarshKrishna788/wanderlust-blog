
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";

export default function Terms() {
  // Scroll to the very top when the page loads
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  return (
    <>
      <Navbar />

      <main className="container-custom max-w-4xl mx-auto px-4 py-16">
        <Link
          to="/Home"
          className="inline-flex items-center gap-2 text-green-700 hover:text-green-800 mb-8"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="mb-10">
          <span className="text-green-700 font-semibold uppercase tracking-widest text-sm">
            Legal Information
          </span>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mt-3">
            Terms & Conditions
          </h1>

          <p className="text-gray-500 mt-4">
            Last updated: December 7, 2026
          </p>
        </div>

        <div className="space-y-8 text-gray-600 leading-8">
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              1. Introduction
            </h2>
            <p>
              Welcome to our travel blog. By accessing and using this
              website, you agree to follow these Terms and Conditions.
              If you do not agree with these terms, please do not use
              our website.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              2. Use of Website
            </h2>
            <p>
              You agree to use this website only for lawful purposes.
              You must not use the website in any way that could damage,
              disable, or interfere with its normal operation.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              3. User Accounts
            </h2>
            <p>
              Users may need to create an account to access certain
              features. You are responsible for maintaining the
              confidentiality of your login information and for
              activities performed through your account.
            </p>
            <p className="mt-3">
              You agree to provide accurate information when creating
              an account and to notify us if you suspect unauthorized
              access.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              4. User-Generated Content
            </h2>
            <p>
              If users are allowed to submit blog posts, comments,
              images, or other content, they are responsible for the
              content they share.
            </p>
            <p className="mt-3">
              You must not upload content that is illegal, harmful,
              abusive, misleading, or violates another person's
              intellectual property rights.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              5. Intellectual Property
            </h2>
            <p>
              Unless otherwise stated, the text, design, graphics,
              logos, and original content on this website belong to
              the website owner. You may not copy, reproduce, or
              distribute our content without prior permission.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              6. Travel Information Disclaimer
            </h2>
            <p>
              Our travel articles are provided for general
              informational and inspiration purposes. Travel
              conditions, prices, opening hours, visa requirements,
              and local rules may change. Always verify important
              information with official sources before making travel
              decisions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              7. External Links
            </h2>
            <p>
              Our website may contain links to third-party websites.
              We do not control or take responsibility for the
              content, privacy practices, or services of those
              websites.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              8. Limitation of Liability
            </h2>
            <p>
              We make reasonable efforts to provide useful and
              accurate information, but we do not guarantee that
              the website will always be available, error-free, or
              completely accurate. To the extent permitted by law,
              we are not liable for losses resulting from the use
              of this website.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              9. Changes to These Terms
            </h2>
            <p>
              We may update these Terms and Conditions from time to
              time. Any changes will be published on this page.
              Continued use of the website after changes are posted
              means you accept the updated terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              10. Contact Us
            </h2>
            <p>
              If you have questions about these Terms and Conditions,
              please contact us through our website's contact page.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
