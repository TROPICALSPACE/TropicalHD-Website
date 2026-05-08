import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/session";
import { getMe } from "@/server/partners.functions";
import { submitLead } from "@/server/submissions.functions";

export const Route = createFileRoute("/submit/lead")({
  head: () => ({ meta: [{ title: "Submit Lead" }, { name: "robots", content: "noindex" }] }),
  component: SubmitLead,
});

function SubmitLead() {
  const navigate = useNavigate();
  const submitFn = useServerFn(submitLead);
  const getMeFn = useServerFn(getMe);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [need, setNeed] = useState<"Service" | "Property">("Service");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/" }); return; }
    getMeFn({ data: { id: s.id } }).then((m) => {
      if (!m) { navigate({ to: "/" }); return; }
      setPartnerId(s.id);
    });
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!partnerId) return;
    setError("");
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await submitFn({
        data: {
          partnerId,
          client_name: String(fd.get("client_name") || ""),
          client_phone: String(fd.get("client_phone") || ""),
          need,
          location: String(fd.get("location") || ""),
        },
      });
      navigate({ to: "/start" });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Submission failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <div className="mx-auto max-w-xl px-5 pt-8">
        <Link to="/start" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-gold">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <h1 className="mt-4 font-display text-3xl">Submit Lead</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          All opportunities must be submitted here to be tracked. Do NOT send full details on WhatsApp.
        </p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-3xl border border-border bg-card p-6">
          <Field label="Client Name" name="client_name" required />
          <Field label="Client Phone" name="client_phone" type="tel" placeholder="+234..." required />
          <div>
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Need</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["Service", "Property"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setNeed(r)}
                  className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
                    need === r ? "border-gold bg-gold/10 text-gold" : "border-border hover:border-gold/40"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <Field label="Location" name="location" required />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-gold px-6 py-4 font-semibold text-background shadow-gold disabled:opacity-50"
          >
            {loading ? "Submitting…" : "Submit Lead"}
          </button>
          <p className="text-xs text-center text-muted-foreground">
            First submitter owns this opportunity. Duplicates are blocked.
          </p>
        </form>
      </div>
    </div>
  );
}

function Field({ label, name, type = "text", placeholder, required }: { label: string; name: string; type?: string; placeholder?: string; required?: boolean }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        maxLength={120}
        className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-gold transition"
      />
    </div>
  );
}
