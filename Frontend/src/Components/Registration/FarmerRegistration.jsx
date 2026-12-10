import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const contentVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut", staggerChildren: 0.06 },
  },
};

const FarmerRegister = () => {
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    aadhaar: "",
    village: "",
    district: "",
    state: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [registeredId, setRegisteredId] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};

    if (!form.mobile.trim()) {
      next.mobile = "Enter a mobile number";
    } else if (!/^\d{10}$/.test(form.mobile.trim())) {
      next.mobile = "Enter a valid 10-digit mobile number";
    }

    if (!/^\d{12}$/.test(form.aadhaar.trim())) {
      next.aadhaar = "Enter a valid 12-digit Aadhaar number";
    }

    if (!form.password) {
      next.password = "Create a password";
    } else if (form.password.length < 6) {
      next.password = "Password must be at least 6 characters";
    }

    if (form.confirmPassword !== form.password) {
      next.confirmPassword = "Passwords do not match";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    if (!validate()) return;

    setLoading(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/auth/farmer_register`, {
        name: form.name,
        mobile: form.mobile,
        aadhaar: form.aadhaar,
        village: form.village,
        district: form.district,
        state: form.state,
        password: form.password,
      });
      setRegisteredId(data.user.id);
      setSubmitted(true);
    } catch (error) {
      setApiError(
        error.response?.data?.message || "Could not submit registration. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8f1] flex items-center justify-center p-4">
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-2xl bg-white rounded-3xl shadow-xl overflow-hidden"
      >
        {/* ================= HEADER ================= */}

        <motion.div
          variants={contentVariants}
          initial="hidden"
          animate="visible"
          className="bg-gradient-to-r from-green-50 to-blue-50 p-8 md:p-10"
        >
          <motion.div variants={contentVariants}>
            <Link
              to="/farmer-login"
              className="text-green-700 font-semibold hover:text-green-900"
            >
              ← Back to Login
            </Link>
          </motion.div>

          <div className="flex justify-between items-center mt-8">
            <motion.div variants={contentVariants}>
              <motion.h1 variants={contentVariants} className="text-4xl font-bold text-green-900">
                Create Account
              </motion.h1>

              <motion.p variants={contentVariants} className="text-gray-600 mt-2">
                Register to access Farmer AI procurement services
              </motion.p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, rotate: -8, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
              className="hidden md:block text-7xl"
            >
              🌾
            </motion.div>
          </div>
        </motion.div>

        {/* ================= BODY ================= */}

        <div className="px-8 md:px-12 py-10">
          <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="max-w-lg mx-auto text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 240, damping: 16 }}
                className="text-7xl"
              >
                ✅
              </motion.div>

              <h2 className="text-3xl font-bold text-green-800 mt-5">
                Registration submitted!
              </h2>

              <p className="text-gray-500 mt-3">
                Your account is waiting for admin approval. You can log in after it is approved.
              </p>

              <div className="mt-5 inline-block px-6 py-3 rounded-xl border border-green-200 bg-green-50/60">
                <p className="text-xs text-gray-500">Your registration ID</p>
                <p className="font-mono tracking-wide text-green-800 text-lg font-semibold">
                  {registeredId}
                </p>
              </div>

              <p className="text-xs text-gray-400 mt-2">
                Keep this ID for your records. Use your mobile number to log in after approval.
              </p>

              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/farmer-login"
                  className="inline-block mt-8 bg-green-700 hover:bg-green-800 text-white px-10 py-4 rounded-xl font-semibold"
                >
                  Go to Login
                </Link>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="max-w-lg mx-auto"
            >
              <h2 className="text-2xl font-bold text-green-800">
                Account Details
              </h2>

              <p className="text-gray-500 mt-2">
                Enter your details. An admin must approve your account before you can log in.
              </p>

              <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
                {apiError && (
                  <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                    {apiError}
                  </p>
                )}
                {[
                  ["name", "Full name", "text", "Enter your full name"],
                  ["mobile", "Mobile Number", "tel", "Enter 10-digit mobile number"],
                  ["aadhaar", "Aadhaar Number", "text", "Enter 12-digit Aadhaar number"],
                  ["village", "Village", "text", "Enter your village"],
                  ["district", "District", "text", "Enter your district"],
                  ["state", "State", "text", "Enter your state"],
                ].map(([field, label, type, placeholder]) => (
                  <div key={field}>
                  <label
                    htmlFor={field}
                    className="block font-semibold text-gray-700 mb-2"
                  >
                    {label}
                  </label>
                  <input
                    id={field}
                    name={field}
                    type={type}
                    required
                    inputMode={field === "mobile" || field === "aadhaar" ? "numeric" : undefined}
                    maxLength={field === "mobile" ? 10 : field === "aadhaar" ? 12 : undefined}
                    placeholder={placeholder}
                    value={form[field]}
                    onChange={handleChange}
                    className={`w-full px-5 py-4 border rounded-xl outline-none transition focus:ring-2 ${
                      errors[field]
                        ? "border-red-300 focus:ring-red-100"
                        : "border-gray-200 focus:border-green-500 focus:ring-green-100"
                    }`}
                  />
                  {errors[field] && (
                    <p className="text-red-500 text-sm mt-1">{errors[field]}</p>
                  )}
                  </div>
                ))}

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="block font-semibold text-gray-700 mb-2"
                  >
                    Create Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      placeholder="At least 6 characters"
                      value={form.password}
                      onChange={handleChange}
                      className={`w-full px-5 py-4 pr-16 border rounded-xl outline-none transition focus:ring-2 ${
                        errors.password
                          ? "border-red-300 focus:ring-red-100"
                          : "border-gray-200 focus:border-green-500 focus:ring-green-100"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm font-medium"
                      tabIndex={-1}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block font-semibold text-gray-700 mb-2"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className={`w-full px-5 py-4 border rounded-xl outline-none transition focus:ring-2 ${
                      errors.confirmPassword
                        ? "border-red-300 focus:ring-red-100"
                        : "border-gray-200 focus:border-green-500 focus:ring-green-100"
                    }`}
                  />
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                <div className="bg-green-50 border border-green-100 p-5 rounded-xl">
                  <p className="font-semibold text-green-800">
                    🛡️ Your details are safe with us.
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    We use secure authentication to keep your account and data protected.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 bg-green-700 hover:bg-green-800 text-white py-4 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Submitting..." : "Submit for approval"}
                </button>
              </form>
            </motion.div>
          )}
          </AnimatePresence>
        </div>

        {/* ================= FOOTER ================= */}

        <div className="bg-[#eef7e9] px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌱</span>

            <div>
              <p className="font-semibold text-green-900">
                Empowering Farmers,
              </p>

              <p className="text-sm text-gray-600">Building a Better Future.</p>
            </div>
          </div>

          <div className="hidden md:block text-4xl">🚜 🌳 🌾</div>
        </div>
      </motion.div>
    </div>
  );
};

export default FarmerRegister;