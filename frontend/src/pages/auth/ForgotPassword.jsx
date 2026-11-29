import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthLayout from "../../components/auth/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState(null);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const result = await forgotPassword(email);

    setSubmitting(false);
    if (result.ok) {
      setSent(true);
      setDevToken(result.devToken ?? null);
    } else {
      setError(result.error);
    }
  }

  if (sent) {
    return (
      <AuthLayout
        title="Check your email"
        description="If an account exists for that email, we've sent a link to reset your password."
        footer={
          <Link to="/login" className="text-ink hover:text-ember transition-colors duration-150">
            Back to login
          </Link>
        }
      >
        {devToken && (
          <div className="rounded-sm border border-border bg-surface p-3">
            <p className="text-xs text-ink-faint mb-2">
              No email provider is wired up yet — this link is shown here for local testing only.
            </p>
            <Link
              to={`/reset-password?token=${devToken}`}
              className="text-sm text-ember hover:text-ember-hover break-all"
            >
              Reset your password
            </Link>
          </div>
        )}
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter your email and we'll send you a reset link."
      footer={
        <Link to="/login" className="text-ink hover:text-ember transition-colors duration-150">
          Back to login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        {error && <p className="text-sm text-danger">{error}</p>}

        <Button type="submit" variant="primary" className="w-full mt-1" loading={submitting}>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  );
}
