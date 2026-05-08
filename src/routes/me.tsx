import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, LogOut, Plus } from "lucide-react";
import { clearSession, getSession } from "@/lib/session";
import { getMe, updateBank } from "@/server/partners.functions";
import { myItems } from "@/server/submissions.functions";

export const Route = createFileRoute("/me")({
  head: () => ({ meta: [{ title: "My Submissions" }, { name: "robots", content: "noindex" }] }),
  component: MePage,
});

function MePage() {
  const navigate = useNavigate();
  const getMeFn = useServerFn(getMe);
  const myItemsFn = useServerFn(myItems);
  const updateBankFn = useServerFn(updateBank);
  const [me, setMe] = useState<Awaited<ReturnType<typeof getMe>> | null>(null);
  const [items, setItems] = useState<{ leads: any[]; properties: any[] }>({ leads: [], properties: [] });
  const [bankSaving, setBankSaving] = useState(false);

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/" }); return; }
    Promise.all([getMeFn({ data: { id: s.id } }), myItemsFn({ data: { partnerId: s.id } })]).then(([m, it]) => {
      if (!m) { navigate({ to: "/" }); return; }
      // Enforce: pending/verified must submit first
      if (m.status !== "active") { navigate({ to: "/start" }); return; }
      setMe(m);
      setItems(it);
    });
  }, []);

  if (!me) return <div className="min-h-screen grid place-items-center text-muted-foreground">Loading…</div>;

  async function onBankSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!me) return;
    setBankSaving(true);
    const fd = new FormData(e.currentTarget);
    try {
      await updateBankFn({
        data: {
          id: me.id,
          bank_name: String(fd.get("bank_name") || ""),
          account_name: String(fd.get("account_name") || ""),
          account_number: String(fd.get("account_number") || ""),
        },
      });
      const fresh = await getMeFn({ data: { id: me.id } });
      setMe(fresh);
    } finally {
      setBankSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <div className="mx-auto max-w-2xl px-5 pt-8">
        <div className="flex items-center justify-between">
          <Link to="/start" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-gold">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <button
            onClick={() => { clearSession(); navigate({ to: "/" }); }}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>

        <h1 className="mt-4 font-display text-3xl">{me.full_name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {me.role} · {me.location} · <span className="text-gold uppercase">{me.status}</span>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Stat label="Submissions" value={me.total_submissions} />
          <Stat label="Closed deals" value={me.total_closed_deals} />
        </div>

        <div className="mt-6 grid gap-3">
          <a href="/submit/lead" className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-gold px-6 py-4 font-semibold text-background shadow-gold">
            <Plus className="h-4 w-4" /> Submit Lead
          </a>
          <a href="/submit/property" className="flex items-center justify-center gap-2 rounded-2xl border border-border px-6 py-4 font-semibold hover:border-gold/50">
            <Plus className="h-4 w-4" /> Submit Property
          </a>
        </div>

        <Section title="My Leads">
          {items.leads.length === 0 ? (
            <Empty />
          ) : items.leads.map((l) => (
            <Card key={l.id} title={l.client_name} subtitle={`${l.need} · ${l.location}`} status={l.status} />
          ))}
        </Section>

        <Section title="My Properties">
          {items.properties.length === 0 ? (
            <Empty />
          ) : items.properties.map((p) => (
            <Card key={p.id} title={p.property_type} subtitle={`${p.location} · ₦${Number(p.price).toLocaleString()}`} status={p.status} image={p.image_urls?.[0]} />
          ))}
        </Section>

        <Section title="Payout Details">
          <form onSubmit={onBankSubmit} className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <BankField label="Bank Name" name="bank_name" defaultValue={me.bank_name ?? ""} />
            <BankField label="Account Name" name="account_name" defaultValue={me.account_name ?? ""} />
            <BankField label="Account Number" name="account_number" defaultValue={me.account_number ?? ""} />
            <button disabled={bankSaving} className="w-full rounded-xl bg-gold/10 text-gold py-2.5 text-sm font-semibold disabled:opacity-50">
              {bankSaving ? "Saving…" : "Save"}
            </button>
          </form>
        </Section>

        <p className="mt-8 text-xs text-center text-muted-foreground">
          All opportunities must be submitted here to be tracked. WhatsApp is only for updates.
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl text-gold">{value}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-8">
      <h2 className="font-display text-xl">{title}</h2>
      <div className="mt-3 space-y-2">{children}</div>
    </div>
  );
}

function Card({ title, subtitle, status, image }: { title: string; subtitle: string; status: string; image?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card/50 p-3">
      {image && <img src={image} alt="" className="h-12 w-12 rounded-lg object-cover" />}
      <div className="flex-1 min-w-0">
        <div className="font-medium truncate">{title}</div>
        <div className="text-xs text-muted-foreground truncate">{subtitle}</div>
      </div>
      <span className="text-[10px] uppercase tracking-wider rounded-full bg-gold/10 text-gold px-2 py-1">{status}</span>
    </div>
  );
}

function Empty() {
  return <p className="text-sm text-muted-foreground">Nothing yet.</p>;
}

function BankField({ label, name, defaultValue }: { label: string; name: string; defaultValue: string }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</label>
      <input
        name={name}
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-gold"
      />
    </div>
  );
}
