import * as React from "react";

export interface FormProps {
  onSubmit: (data: { email: string; password: string }) => Promise<void>;
}

export function Form({ onSubmit }: FormProps) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const isValid = /\S+@\S+\.\S+/.test(email) && password.length >= 6;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setError(null);
    setLoading(true);
    try {
      await onSubmit({ email, password });
    } catch (err: any) {
      setError(err?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} aria-label="Sign in">
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          value={email}
          type="email"
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={email ? (!/\S+@\S+\.\S+/.test(email)).toString() : undefined}
        />
      </div>
      <div>
        <label htmlFor="password">Password (min 6)</label>
        <input
          id="password"
          value={password}
          type="password"
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={password ? (password.length < 6).toString() : undefined}
        />
      </div>

      {error && <div role="alert">{error}</div>}

      <button type="submit" disabled={!isValid || loading} aria-busy={loading || undefined}>
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
