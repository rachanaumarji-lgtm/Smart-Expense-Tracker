import { useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  Navigate,
  useNavigate
} from "react-router-dom";

import { Wallet } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";

const currencies = [
  { code: "INR", name: "Indian Rupee" },
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "AED", name: "UAE Dirham" },
  { code: "SGD", name: "Singapore Dollar" }
];

export default function Register() {
  const { register, isAuthenticated } = useAuth();

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [baseCurrency, setBaseCurrency] =
    useState("INR");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 12) {
      setError(
        "Password must contain at least 12 characters"
      );
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Password must not exceed 72 bytes");
      return;
    }

    setLoading(true);

    try {
      await register({
        name,
        email,
        password,
        baseCurrency
      });

      navigate("/dashboard", {
        replace: true
      });

    } catch (error) {
      setError(getErrorMessage(error));

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">

      <div className="panel w-full max-w-md">

        <div className="mb-6 text-center">

          <Wallet
            className="mx-auto mb-3 text-blue-600"
            size={42}
          />

          <h1 className="text-2xl font-bold">
            Create Account
          </h1>

          <p className="mt-2 text-slate-500">
            Start tracking your expenses today
          </p>

        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          <div>
            <label
              htmlFor="name"
              className="field-label"
            >
              Full Name
            </label>

            <input
              id="name"
              type="text"
              className="input"
              placeholder="Enter your name"
              value={name}
              onChange={e => setName(e.target.value)}
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="field-label"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              className="input"
              placeholder="Enter your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              maxLength={254}
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="field-label"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              className="input"
              placeholder="Minimum 12 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={12}
              required
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="field-label"
            >
              Confirm Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              className="input"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={e =>
                setConfirmPassword(e.target.value)
              }
              autoComplete="new-password"
              required
            />
          </div>

          <div>
            <label
              htmlFor="baseCurrency"
              className="field-label"
            >
              Base Currency
            </label>

            <select
              id="baseCurrency"
              className="input"
              value={baseCurrency}
              onChange={e =>
                setBaseCurrency(e.target.value)
              }
            >
              {currencies.map(currency => (
                <option
                  key={currency.code}
                  value={currency.code}
                >
                  {currency.code} - {currency.name}
                </option>
              ))}
            </select>

            <p className="mt-1 text-xs text-slate-500">
              Your financial totals will be displayed
              in this currency.
            </p>
          </div>

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading
              ? "Creating account..."
              : "Create Account"}
          </button>

        </form>

        <p className="mt-5 text-center text-sm text-slate-600">

          Already have an account?{" "}

          <Link
            to="/login"
            className="font-medium text-blue-600 hover:underline"
          >
            Sign In
          </Link>

        </p>

      </div>

    </div>
  );
}