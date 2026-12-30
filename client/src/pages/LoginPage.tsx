import { Eye, EyeOff, Lock, LogIn, User } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

interface LoginErrors {
  username?: string;
  password?: string;
}

export function LoginPage() {
  const { user, login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Already logged in (or just logged in)
  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Client-side validation
    const nextErrors: LoginErrors = {};
    if (!username.trim()) nextErrors.username = "Username is required";
    if (!password) nextErrors.password = "Password is required";
    setErrors(nextErrors);
    setServerError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await login(username.trim(), password);
    } catch (error) {
      setServerError(getErrorMessage(error));
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-background" />

      <section className="login-card">
        <div className="login-seals">
          <img src="/images/piso-logo.jpg" alt="Barangay Piso logo" />
          <img src="/images/banaybanay-seal.png" alt="Municipality of Banaybanay seal" />
        </div>
        <h1>Barangay Document Request System</h1>
        <p className="login-subtitle">Barangay Piso, Banaybanay, Davao Oriental</p>

        <form onSubmit={handleSubmit} noValidate>
          {serverError && (
            <p className="alert" role="alert">
              {serverError}
            </p>
          )}

          <label htmlFor="username">Username</label>
          <div className="input-group">
            <User size={18} aria-hidden="true" />
            <input
              id="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              aria-invalid={Boolean(errors.username)}
            />
          </div>
          {errors.username && <p className="field-error">{errors.username}</p>}

          <label htmlFor="password">Password</label>
          <div className="input-group">
            <Lock size={18} aria-hidden="true" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
            />
            <button
              type="button"
              className="icon-button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password}</p>}

          <button className="button button-full" type="submit" disabled={isSubmitting}>
            <LogIn size={18} aria-hidden="true" />
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}