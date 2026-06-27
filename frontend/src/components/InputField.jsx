import { useState, forwardRef } from "react";

function EyeIcon({ visible }) {
  return visible ? (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

/**
 * InputField — react-hook-form compatible
 *
 * Usage with RHF:
 *   <InputField
 *     label="Email address"
 *     type="email"
 *     placeholder="you@example.com"
 *     error={errors.email}
 *     {...register("email", { required: "Email is required" })}
 *   />
 *
 * The component is wrapped in forwardRef so RHF's `ref` callback reaches
 * the underlying <input> / <select> element.
 */
const InputField = forwardRef(function InputField(
  {
    label,
    type = "text",
    placeholder,
    isPassword = false,
    error,        // FieldError object from formState.errors  OR  plain string
    options,      // Array of { value, label } — renders a <select> instead
    ...rest       // Spread: captures name, onChange, onBlur, ref from register()
  },
  ref
) {
  const [showPw, setShowPw] = useState(false);

  const errorMessage = error?.message ?? (typeof error === "string" ? error : undefined);

  const baseClasses = `w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white text-gray-900
    placeholder-gray-400 outline-none transition-all duration-150
    focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
    ${errorMessage ? "border-red-400 ring-1 ring-red-300" : "border-gray-200 hover:border-gray-300"}`;

  return (
    <div className="mb-4">

      <label 
        htmlFor={rest.name}
      className="block text-sm font-medium text-gray-600 mb-1.5">
        {label} 
      </label>

      <div className="relative">
        {options ? (
          // ── SELECT ──────────────────────────────────────────────────────────
          <>
            <select
              ref={ref}
              id={rest.name}
              className={`${baseClasses} appearance-none cursor-pointer`}
              {...rest}
            >
              <option value="" disabled className="text-gray-400">
                {placeholder || `Select ${label}`}
              </option>
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {/* Chevron */}
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
              <svg className="fill-current h-4 w-4" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </>
        ) : (
          // ── INPUT ────────────────────────────────────────────────────────────
          <>
            <input
              ref={ref}
              id={rest.name}
              type={isPassword ? (showPw ? "text" : "password") : type}
              placeholder={placeholder}
              className={`${baseClasses} ${isPassword ? "pr-10" : ""}`}
              {...rest}
            />

            {isPassword && (
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label={showPw ? "Hide password" : "Show password"}
              >
                <EyeIcon visible={showPw} />
              </button>
            )}
          </>
        )}
      </div>

      {errorMessage && (
        <p className="mt-1.5 text-xs text-red-500" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
});

export default InputField;