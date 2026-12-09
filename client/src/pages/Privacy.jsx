
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";

export default function Privacy() {
  // Scroll to the top whenever this page loads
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

        {/* Privacy Heading */}
        <div className="mb-10">
          <span className="text-green-700 font-semibold uppercase tracking-widest text-sm">
            Your Privacy Matters
          </span>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mt-3">
            Privacy Policy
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
              Welcome to our travel blog. Your privacy is important
              to us. This Privacy Policy explains what information
              we may collect, how we use it, and how we protect it
              when you visit or use our website.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              2. Information We Collect
            </h2>
            <p>
              Depending on how you use our website, we may collect
              the following information:
            </p>
            <ul className="list-disc pl-6 mt-3 space-y-2">
              <li>
                Personal information such as your name and email
                address when you register.
              </li>
              <li>
                Account information needed to provide login and
                authentication services.
              </li>
              <li>
                Blog posts, comments, or other content you choose
                to submit.
              </li>
              <li>
                Basic technical information such as browser type,
                device information, and website usage data, if
                analytics or server logs are used.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              3. How We Use Your Information
            </h2>
            <p>We may use collected information to:</p>
            <ul className="list-disc pl-6 mt-3 space-y-2">
              <li>Create and manage user accounts.</li>
              <li>Provide and improve website features.</li>
              <li>Display user-submitted blog content.</li>
              <li>Respond to questions and support requests.</li>
              <li>Maintain website security and prevent misuse.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              4. Cookies and Similar Technologies
            </h2>
            <p>
              Our website may use cookies or similar technologies
              to support essential functionality, remember
              preferences, and understand website usage. You can
              manage cookies through your browser settings.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              5. Sharing of Information
            </h2>
            <p>
              We do not sell your personal information. We may share
              information with service providers that help us
              operate the website, where necessary, or when
              required by law. We expect service providers to
              handle information appropriately.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              6. Data Security
            </h2>
            <p>
              We take reasonable measures to protect your
              information from unauthorized access, alteration,
              disclosure, or destruction. However, no method of
              online storage or transmission is completely secure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              7. Data Retention
            </h2>
            <p>
              We retain personal information for as long as
              necessary to provide our services, maintain accounts,
              meet legal obligations, and resolve disputes. Where
              appropriate, information may be deleted or anonymized.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              8. Your Privacy Choices
            </h2>
            <p>
              Depending on applicable law, you may have rights to
              request access to, correction of, or deletion of
              your personal information. You can contact us to
              make a privacy-related request.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              9. Third-Party Websites
            </h2>
            <p>
              Our website may link to external websites. Their
              privacy policies and practices are separate from
              ours. We encourage you to read their privacy policies
              before sharing personal information with them.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              10. Children's Privacy
            </h2>
            <p>
              Our website is not intended to knowingly collect
              personal information from children in violation of
              applicable laws. If you believe a child has provided
              us with personal information improperly, please
              contact us.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              11. Changes to This Privacy Policy
            </h2>
            <p>
              We may update this Privacy Policy when our practices
              or legal requirements change. The updated version
              will be published on this page with a revised
              "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              12. Contact Us
            </h2>
            <p>
              If you have questions or requests regarding this
              Privacy Policy, please contact us through our
              website's contact page.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
