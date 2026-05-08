import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Upload, X } from "lucide-react";
import { getSession } from "@/lib/session";
import { getMe } from "@/server/partners.functions";
import { submitProperty, uploadPropertyImage } from "@/server/submissions.functions";

export const Route = createFileRoute("/submit/property")({
  head: () => ({ meta: [{ title: "Submit Property" }, { name: "robots", content: "noindex" }] }),
  component: SubmitProperty,
});

function SubmitProperty() {
  const navigate = useNavigate();
  const submitFn = useServerFn(submitProperty);
  const uploadFn = useServerFn(uploadPropertyImage);
  const getMeFn = useServerFn(getMe);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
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

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    if (!partnerId || !e.target.files) return;
    setUploading(true);
    setError("");
    try {
      for (const f of Array.from(e.target.files).slice(0, 8 - images.length)) {
        if (f.size > 5 * 1024 * 1024) throw new Error(`${f.name} is too large (max 5MB)`);
        const base64 = await new Promise<string>((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(String(r.result).split(",")[1] || "");
          r.onerror = rej;
          r.readAsDataURL(f);
        });
        const { url } = await uploadFn({
          data: { partnerId, filename: f.name, contentType: f.type || "image/jpeg", base64 },
        });
        setImages((prev) => [...prev, url]);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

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
          property_type: String(fd.get("property_type") || ""),
          location: String(fd.get("location") || ""),
          price: Number(fd.get("price") || 0),
          description: String(fd.get("description") || ""),
          commission: String(fd.get("commission") || ""),
          image_urls: images,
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
        <h1 className="mt-4 font-display text-3xl">Submit Property</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          All listings must be submitted here. WhatsApp is only for updates.
        </p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-3xl border border-border bg-card p-6">
          <Field label="Property Type" name="property_type" placeholder="e.g. 3-bedroom flat, land" required />
          <Field label="Location" name="location" required />
          <Field label="Price (₦)" name="price" type="number" required />
          <div>
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Description</label>
            <textarea
              name="description"
              required
              maxLength={2000}
              rows={4}
              className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-gold transition"
            />
          </div>
          <Field label="Commission Available" name="commission" placeholder="e.g. 5%" />

          <div>
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Images (max 8)</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {images.map((url, i) => (
                <div key={url} className="relative aspect-square rounded-xl overflow-hidden border border-border">
                  <img src={url} alt={`upload-${i}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((p) => p.filter((u) => u !== url))}
                    className="absolute top-1 right-1 h-6 w-6 grid place-items-center rounded-full bg-background/80"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {images.length < 8 && (
                <label className="aspect-square rounded-xl border border-dashed border-border grid place-items-center cursor-pointer hover:border-gold/50">
                  <input type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
                  <Upload className="h-5 w-5 text-muted-foreground" />
                </label>
              )}
            </div>
            {uploading && <p className="mt-2 text-xs text-muted-foreground">Uploading…</p>}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
          <button
            disabled={loading || uploading}
            className="w-full rounded-2xl bg-gradient-gold px-6 py-4 font-semibold text-background shadow-gold disabled:opacity-50"
          >
            {loading ? "Submitting…" : "Submit Property"}
          </button>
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
        maxLength={200}
        className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-gold transition"
      />
    </div>
  );
}
