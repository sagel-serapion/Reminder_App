import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signupRequest } from "../api/auth";
import { useAuth } from "../hooks/useAuth";
import InputField from "../components/InputField";

function StrengthBar({ password }) {
  const score = (() => {
    if (!password) return 0;
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  })();

  if (!password) return null;

  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const barColors = ["", "bg-red-400", "bg-amber-400", "bg-emerald-400", "bg-emerald-500"];
  const textColors = ["", "text-red-500", "text-amber-500", "text-emerald-600", "text-emerald-600"];

  return (
    <div className="mb-4 -mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= score ? barColors[score] : "bg-gray-200"}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${textColors[score]}`}>{labels[score]}</p>
    </div>
  );
}

export default function SignupPage() {
  const { saveAuth } = useAuth();
  const navigate = useNavigate();

  // fields matching User model
  const [empID, setEmpID]       = useState("");
  const [name, setName]         = useState("");
  const [age, setAge]           = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [designation, setDesignation] = useState("");

  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errs = {};

    if (!empID) {
      errs.empID = "Employee ID is required";
    } else if (!/^\d+$/.test(empID)) {
      errs.empID = "Employee ID must be a number";
    }

    if (!name.trim()) errs.name = "Name is required";

    if (!age) {
      errs.age = "Age is required";
    } else if (isNaN(age) || Number(age) < 1 || Number(age) > 120) {
      errs.age = "Enter a valid age";
    }

    if (!email) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Enter a valid email";

    if (!password) errs.password = "Password is required";
    else if (password.length < 4) errs.password = "Must be at least 4 characters";

    if (!confirm) errs.confirm = "Please confirm your password";
    else if (confirm !== password) errs.confirm = "Passwords don't match";

    const validDesignations = ["SDE", "SDET", "Manager"];
  if (!designation) {
    errs.designation = "Designation is required";
  } else if (!validDesignations.includes(designation)) {
    errs.designation = "Invalid designation selected";
  }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setFieldErrors({});
    setError("");
    setLoading(true);
    try {
      const signupData = { empID: Number(empID), name, age: Number(age), email, password, designation };
      const data = await signupRequest(signupData);
      saveAuth(data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gray-900 flex items-center justify-center mx-auto mb-4 text-white">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Create your account</h1>
          <p className="text-sm text-gray-500 mt-1">Start managing your reminders</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-7 py-7">
          <form onSubmit={handleSubmit} noValidate>

            {/* empID — unique identifier */}
            <InputField
              label="Employee ID"
              type="text"
              value={empID}
              onChange={(e) => setEmpID(e.target.value)}
              placeholder="e.g. 121"
              error={fieldErrors.empID}
            />

            {/* name */}
            <InputField
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              error={fieldErrors.name}
            />

            {/* age + email side by side */}
            <div className="flex gap-3">
              <div className="w-1/3">
                <InputField
                  label="Age"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="25"
                  error={fieldErrors.age}
                />
              </div>
              <div className="flex-1">
                <InputField
                  label="Email address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  error={fieldErrors.email}
                />
              </div>
            </div>
           

            {/* password */}
            <InputField
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 4 characters"
              isPassword
              error={fieldErrors.password}
            />

            <StrengthBar password={password} />

            {/* confirm password */}
            <InputField
              label="Confirm password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter your password"
              isPassword
              error={fieldErrors.confirm}
            />
            <InputField
            label="Designation"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="Select role..."
            error={fieldErrors.designation}
            options={[
              { value: "SDE", label: "Software Development Engineer (SDE)" },
              { value: "SDET", label: "Software Development Engineer in Test (SDET)" },
              { value: "Manager", label: "Manager" }
            ]}
/>

            {/* API error banner */}
            {error && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
                <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-sm font-semibold bg-gray-900 text-white hover:bg-gray-700 active:scale-[0.98] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
                  </svg>
                  Creating account…
                </span>
              ) : "Create account"}
            </button>

            <p className="text-center mt-5 text-sm text-gray-500">
              Already have an account?{" "}
              <Link to="/login" className="text-indigo-600 font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-5">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}