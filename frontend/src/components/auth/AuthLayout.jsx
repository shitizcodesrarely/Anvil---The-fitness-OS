import { Link } from "react-router-dom";
import Logo from "../Logo";
import Card from "../ui/Card";

export default function AuthLayout({ title, description, children, footer }) {
  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-4 py-12">
      <Link to="/login" className="mb-8">
        <Logo />
      </Link>

      <Card elevated className="w-full max-w-sm">
        <div className="mb-6">
          <h1 className="font-display text-lg font-semibold text-ink">{title}</h1>
          {description && (
            <p className="text-sm text-ink-muted mt-1">{description}</p>
          )}
        </div>

        {children}
      </Card>

      {footer && <div className="mt-5 text-sm text-ink-muted">{footer}</div>}
    </div>
  );
}
