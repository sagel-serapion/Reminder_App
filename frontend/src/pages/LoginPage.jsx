import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { loginRequest } from "../api/auth";
import { useAuth } from "../hooks/useAuth";
import InputField from "../components/InputField";

export default function LoginPage() {
  const { saveAuth } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async ({ email, password }) => {
    // Always clear any stale token before a fresh login attempt
    localStorage.removeItem("token");

    try {
      
      const data = await loginRequest({ email, password });
      saveAuth(data);

      const payload = JSON.parse(
        atob(data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
      );
    
      const role = (payload.role || "").replace("ROLE_", "").toUpperCase();

      navigate(role === "ADMIN" ? "/dashboard/admin" : "/dashboard");
    } catch (err) {
      // Surface server errors under a dedicated "root" key so they don't
      // shadow field-level errors and are easy to clear on the next submit.
      setError("root.serverError", {
        message: err.response?.data?.message ?? err.message,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gray-900 flex items-center justify-center mx-auto mb-4 text-white">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Welcome back</h1>
          <p className="text-sm text-gray-500 mt-1">Sign in to your reminders</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-7 py-7">
          {/*
           * handleSubmit(onSubmit) — RHF runs validation first;
           * onSubmit is only called when all fields are valid.
           */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>

            <InputField
              label="Email address"
              type="email"
              placeholder="you@example.com"
              error={errors.email}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /\S+@\S+\.\S+/,
                  message: "Enter a valid email",
                },
              })}
            />

            <InputField
              label="Password"
              placeholder="Enter your password"
              isPassword
              error={errors.password}
              {...register("password", {
                required: "Password is required",
              })}
            />

            <div className="flex justify-end -mt-2 mb-5">
              <button
                type="button"
                className="text-xs text-indigo-500 hover:text-indigo-700 transition-colors"
              >
                
              </button>
            </div>

            {/* Server / root error */}
            {errors.root?.serverError && (
              <div role="alert" className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
                <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <p className="text-sm text-red-600">{errors.root.serverError.message}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl text-sm font-semibold bg-gray-900 text-white hover:bg-gray-700 active:scale-[0.98] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
                  </svg>
                  Signing in…
                </span>
              ) : "Sign in"}
            </button>

            <p className="text-center mt-5 text-sm text-gray-500">
              Don't have an account?{" "}
              <Link to="/signup" className="text-indigo-600 font-medium hover:underline">
                Create one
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