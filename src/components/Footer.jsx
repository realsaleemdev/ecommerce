import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  ShieldCheck,
  RefreshCw,
  PackageCheck,
  Send,
  Loader,
  CheckCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import api from "../lib/axios";
import toast from "react-hot-toast";

const Footer = () => {
  const [feedbackForm, setFeedbackForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // Collapsible sections for mobile
  const [openSection, setOpenSection] = useState(null);
  const toggle = (section) =>
    setOpenSection((prev) => (prev === section ? null : section));

  const handleFeedback = async (e) => {
    e.preventDefault();
    if (sending) return;
    if (
      !feedbackForm.name.trim() ||
      !feedbackForm.email.trim() ||
      !feedbackForm.message.trim()
    ) {
      toast.error("Please fill all fields");
      return;
    }
    setSending(true);
    try {
      await api.post("/feedback", feedbackForm);
      toast.success("Feedback sent! Thank you 🙏");
      setFeedbackForm({ name: "", email: "", message: "" });
      setSent(true);
      setTimeout(() => setSent(false), 5000);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to send. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <footer className="relative bg-gray-950 border-t border-gray-800 text-gray-300">
      {/* Trust Badges */}
      <div className="border-b border-gray-800">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div className="flex flex-col items-center gap-2 group">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                <PackageCheck className="h-7 w-7 text-emerald-400" />
              </div>
              <h3 className="text-white font-semibold text-sm">
                Guaranteed Products
              </h3>
              <p className="text-gray-400 text-xs max-w-[200px]">
                100% original & certified products. Quality you can trust.
              </p>
            </div>
            <div className="flex flex-col items-center gap-2 group">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                <RefreshCw className="h-7 w-7 text-emerald-400" />
              </div>
              <h3 className="text-white font-semibold text-sm">Easy Refund</h3>
              <p className="text-gray-400 text-xs max-w-[200px]">
                Hassle-free returns & refunds within 7 days of delivery.
              </p>
            </div>
            <div className="flex flex-col items-center gap-2 group">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                <ShieldCheck className="h-7 w-7 text-emerald-400" />
              </div>
              <h3 className="text-white font-semibold text-sm">
                Secure Shopping
              </h3>
              <p className="text-gray-400 text-xs max-w-[200px]">
                Your data & payments are protected with top-tier encryption.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Brand + Contact */}
          <div>
            <Link
              to="/"
              className="text-2xl font-bold text-emerald-400 inline-block mb-4"
            >
              E-Commerce
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              Your trusted online store for quality products at unbeatable
              prices. We deliver happiness to your doorstep.
            </p>
            <div className="space-y-2">
              <a
                href="tel:03294936295"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-emerald-400 transition-colors"
              >
                <Phone className="h-4 w-4" />
                03294936295
              </a>
              <a
                href="mailto:saleembinyousaf006@gmail.com"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-emerald-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                saleembinyousaf006@gmail.com
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <button
              className="flex w-full items-center justify-between md:cursor-default"
              onClick={() => toggle("links")}
            >
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider">
                Quick Links
              </h3>
              <span className="md:hidden text-gray-500">
                {openSection === "links" ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </span>
            </button>
            <ul
              className={`mt-3 space-y-2 ${
                openSection === "links" ? "block" : "hidden md:block"
              }`}
            >
              {[
                { to: "/", label: "Home" },
                { to: "/category/all", label: "All Products" },
                { to: "/cart", label: "Cart" },
                { to: "/login", label: "Login" },
                { to: "/signup", label: "Sign Up" },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-sm text-gray-400 hover:text-emerald-400 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Terms & Policies */}
          <div>
            <button
              className="flex w-full items-center justify-between md:cursor-default"
              onClick={() => toggle("policies")}
            >
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider">
                Terms & Policies
              </h3>
              <span className="md:hidden text-gray-500">
                {openSection === "policies" ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </span>
            </button>
            <ul
              className={`mt-3 space-y-2 ${
                openSection === "policies" ? "block" : "hidden md:block"
              }`}
            >
              <li>
                <span className="text-sm text-gray-400 flex items-start gap-1.5">
                  <span className="text-emerald-400 mt-0.5">•</span>
                  All products are 100% genuine and brand certified.
                </span>
              </li>
              <li>
                <span className="text-sm text-gray-400 flex items-start gap-1.5">
                  <span className="text-emerald-400 mt-0.5">•</span>
                  Returns accepted within 7 days of delivery.
                </span>
              </li>
              <li>
                <span className="text-sm text-gray-400 flex items-start gap-1.5">
                  <span className="text-emerald-400 mt-0.5">•</span>
                  Refund processed within 3-5 business days after return.
                </span>
              </li>
              <li>
                <span className="text-sm text-gray-400 flex items-start gap-1.5">
                  <span className="text-emerald-400 mt-0.5">•</span>
                  We reserve the right to cancel suspicious orders.
                </span>
              </li>
              <li>
                <span className="text-sm text-gray-400 flex items-start gap-1.5">
                  <span className="text-emerald-400 mt-0.5">•</span>
                  Prices may vary without prior notice.
                </span>
              </li>
              <li>
                <span className="text-sm text-gray-400 flex items-start gap-1.5">
                  <span className="text-emerald-400 mt-0.5">•</span>
                  Customer data is kept confidential and secure.
                </span>
              </li>
            </ul>
          </div>

          {/* Column 4: Feedback Form */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
              Send Us Feedback
            </h3>
            {sent ? (
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-4 text-center">
                <CheckCircle className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-emerald-400 font-medium text-sm">
                  Thank you for your feedback!
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  We'll get back to you soon.
                </p>
              </div>
            ) : (
              <form onSubmit={handleFeedback} className="space-y-3">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={feedbackForm.name}
                  onChange={(e) =>
                    setFeedbackForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="block w-full rounded-md bg-gray-800 border border-gray-700 py-2 px-3 text-sm text-white placeholder-gray-500 focus:border-emerald-500 focus:ring-emerald-500 focus:outline-none"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  value={feedbackForm.email}
                  onChange={(e) =>
                    setFeedbackForm((f) => ({ ...f, email: e.target.value }))
                  }
                  className="block w-full rounded-md bg-gray-800 border border-gray-700 py-2 px-3 text-sm text-white placeholder-gray-500 focus:border-emerald-500 focus:ring-emerald-500 focus:outline-none"
                />
                <textarea
                  rows={3}
                  placeholder="Your message or feedback..."
                  value={feedbackForm.message}
                  onChange={(e) =>
                    setFeedbackForm((f) => ({ ...f, message: e.target.value }))
                  }
                  className="block w-full rounded-md bg-gray-800 border border-gray-700 py-2 px-3 text-sm text-white placeholder-gray-500 focus:border-emerald-500 focus:ring-emerald-500 focus:outline-none resize-none"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="flex w-full items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                >
                  {sending ? (
                    <>
                      <Loader className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Send Feedback
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} E-Commerce Store. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>Guaranteed Products</span>
            <span>•</span>
            <span>Easy Refund</span>
            <span>•</span>
            <span>Secure Payments</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
