import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { adminOverview, adminUpdateDeal, adminUpdateSubmissionStatus, checkIsAdmin } from "@/server/admin.functions";
import { LogOut } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin – Tropical Housing" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

type Status = "new" | "contacted" | "in_progress" | "closed";

function AdminPage() {
  const navigate = useNavigate();
  const overviewFn = useServerFn(adminOverview);
  const updateDealFn = useServerFn(adminUpdateDeal);
  const updateSubFn = useServerFn(adminUpdateSubmissionStatus);
  const checkFn = useServerFn(checkIsAdmin);

  const [authChecked, setAuthChecked] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [data, setData] = useState<Awaited<ReturnType<typeof adminOverview>> | null>(null);
  const [tab, setTab] = useState<"users" | "leads" | "properties" | "deals">("users");
  const [authErr, setAuthErr] = useState("");

  async function refresh() {
    const { isAdmin } = await checkFn({});
    setIsAdmin(isAdmin);
    if (isAdmin) {
      const d = await overviewFn({});
      setData(d);
    }
  }

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, sess) => {
      setSignedIn(!!sess);
      setAuthChecked(true);
      if (sess) refresh();
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSignedIn(!!session);
      setAuthChecked(true);
      if (session) refresh();
    });
    return () => subscription.unsubscribe();
  }, []);

  async function onLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthErr("");
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") || "");
    const password = String(fd.get("password") || "");
    const mode = String(fd.get("mode") || "signin");
    const fn = mode === "signup"
      ? supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } })
      : supabase.auth.signInWithPassword({ email, password });
    const { error } = await fn;
    if (error) setAuthErr(error.message);
  }

  if (!authChecked) return <div className="min-h-screen grid place-items-center bg-background text-muted-foreground">Loading…</div>;

  if (!signedIn) {
    return (
      <div className="min-h-screen bg-background text-foreground grid place-items-center px-5">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-2xl text-center">Admin Access</h1>
          <form onSubmit={onLogin} className="mt-6 space-y-3 rounded-2xl border border-border bg-card p-6">
            <input name="email" type="email" placeholder="Email" required className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:border-gold outline-none" />
            <input name="password" type="password" placeholder="Password" required minLength={6} className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:border-gold outline-none" />
            {authErr && <p className="text-xs text-destructive">{authErr}</p>}
            <button name="mode" value="signin" className="w-full rounded-xl bg-gradient-gold px-4 py-3 font-semibold text-background">Sign in</button>
            <button name="mode" value="signup" className="w-full rounded-xl border border-border px-4 py-3 text-sm">Create admin account</button>
            <p className="text-[11px] text-muted-foreground text-center">After signup, your account needs the admin role added.</p>
          </form>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen grid place-items-center bg-background text-center px-5">
        <div>
          <h1 className="font-display text-2xl">Not authorized</h1>
          <p className="mt-2 text-sm text-muted-foreground">This account doesn't have admin access.</p>
          <button onClick={() => supabase.auth.signOut()} className="mt-4 text-sm text-gold underline">Sign out</button>
        </div>
      </div>
    );
  }

  if (!data) return <div className="min-h-screen grid place-items-center text-muted-foreground">Loading data…</div>;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto max-w-7xl px-5 h-14 flex items-center justify-between">
          <div className="font-display">Admin · Tropical Housing</div>
          <button onClick={() => supabase.auth.signOut()} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {(["users", "leads", "properties", "deals"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${tab === t ? "bg-gold text-background font-semibold" : "border border-border"}`}>
              {t} ({(data as any)[t === "users" ? "partners" : t].length})
            </button>
          ))}
        </div>

        <div className="mt-6">
          {tab === "users" && <UsersTable rows={data.partners} />}
          {tab === "leads" && (
            <SubsTable
              rows={data.leads}
              kind="lead"
              partners={data.partners}
              onUpdate={async (id, status) => { await updateSubFn({ data: { kind: "lead", id, status } }); await refresh(); }}
            />
          )}
          {tab === "properties" && (
            <SubsTable
              rows={data.properties}
              kind="property"
              partners={data.partners}
              onUpdate={async (id, status) => { await updateSubFn({ data: { kind: "property", id, status } }); await refresh(); }}
            />
          )}
          {tab === "deals" && (
            <DealsTable
              rows={data.deals}
              partners={data.partners}
              onUpdate={async (patch) => { await updateDealFn({ data: patch }); await refresh(); }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function UsersTable({ rows }: { rows: any[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-card text-left text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="p-3">Name</th><th className="p-3">Phone</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3">Subs</th><th className="p-3">Closed</th><th className="p-3">Bank</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-border">
              <td className="p-3 font-medium">{r.full_name}<div className="text-[10px] text-muted-foreground">{r.location}</div></td>
              <td className="p-3">{r.phone}</td>
              <td className="p-3">{r.role}</td>
              <td className="p-3"><span className="text-xs uppercase text-gold">{r.status}</span></td>
              <td className="p-3">{r.total_submissions}</td>
              <td className="p-3">{r.total_closed_deals}</td>
              <td className="p-3 text-xs text-muted-foreground">{r.bank_name ? `${r.bank_name} · ${r.account_number}` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SubsTable({ rows, kind, partners, onUpdate }: { rows: any[]; kind: "lead" | "property"; partners: any[]; onUpdate: (id: string, status: Status) => Promise<void> }) {
  const pmap = Object.fromEntries(partners.map((p) => [p.id, p]));
  return (
    <div className="space-y-2">
      {rows.map((r) => {
        const owner = pmap[r.partner_id];
        return (
          <div key={r.id} className="rounded-xl border border-border p-4 bg-card">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium">
                  {kind === "lead" ? `${r.client_name} · ${r.client_phone}` : `${r.property_type} · ₦${Number(r.price).toLocaleString()}`}
                </div>
                <div className="text-xs text-muted-foreground">
                  {kind === "lead" ? `${r.need} · ${r.location}` : r.location}
                </div>
                <div className="text-[11px] text-muted-foreground mt-1">
                  by {owner?.full_name} ({owner?.phone}) · {new Date(r.created_at).toLocaleString()}
                </div>
                {kind === "property" && r.image_urls?.length > 0 && (
                  <div className="mt-2 flex gap-2 flex-wrap">
                    {r.image_urls.map((u: string) => <img key={u} src={u} className="h-16 w-16 rounded-lg object-cover" />)}
                  </div>
                )}
              </div>
              <select
                value={r.status}
                onChange={(e) => onUpdate(r.id, e.target.value as Status)}
                className="rounded-lg border border-input bg-background px-2 py-1.5 text-xs"
              >
                {(["new", "contacted", "in_progress", "closed"] as const).map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DealsTable({ rows, partners, onUpdate }: { rows: any[]; partners: any[]; onUpdate: (patch: any) => Promise<void> }) {
  const pmap = Object.fromEntries(partners.map((p) => [p.id, p]));
  return (
    <div className="space-y-2">
      {rows.map((r) => {
        const owner = pmap[r.partner_id];
        return (
          <details key={r.id} className="rounded-xl border border-border p-4 bg-card">
            <summary className="cursor-pointer flex items-center justify-between gap-3">
              <div>
                <div className="font-medium">{r.source} · {owner?.full_name}</div>
                <div className="text-[11px] text-muted-foreground">{new Date(r.created_at).toLocaleString()}</div>
              </div>
              <span className="text-xs uppercase text-gold">{r.status}</span>
            </summary>
            <form
              className="mt-4 grid gap-2 sm:grid-cols-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                await onUpdate({
                  id: r.id,
                  status: String(fd.get("status")) as Status,
                  deal_value: Number(fd.get("deal_value") || 0),
                  total_commission: Number(fd.get("total_commission") || 0),
                  partner_share: Number(fd.get("partner_share") || 0),
                  company_share: Number(fd.get("company_share") || 0),
                  paid: fd.get("paid") === "on",
                  paid_amount: Number(fd.get("paid_amount") || 0),
                  notes: String(fd.get("notes") || ""),
                });
              }}
            >
              <Sel name="status" defaultValue={r.status} options={["new", "contacted", "in_progress", "closed"]} />
              <In name="deal_value" placeholder="Deal value" defaultValue={r.deal_value ?? ""} />
              <In name="total_commission" placeholder="Total commission" defaultValue={r.total_commission ?? ""} />
              <In name="partner_share" placeholder="Partner share" defaultValue={r.partner_share ?? ""} />
              <In name="company_share" placeholder="Company share" defaultValue={r.company_share ?? ""} />
              <In name="paid_amount" placeholder="Paid amount" defaultValue={r.paid_amount ?? 0} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="paid" defaultChecked={r.paid} /> Marked as paid</label>
              <textarea name="notes" defaultValue={r.notes ?? ""} placeholder="Notes" className="sm:col-span-2 rounded-lg border border-input bg-background px-3 py-2 text-sm" rows={2} />
              <button className="sm:col-span-2 rounded-lg bg-gold text-background py-2 text-sm font-semibold">Save</button>
            </form>
          </details>
        );
      })}
    </div>
  );
}

function In({ name, placeholder, defaultValue }: { name: string; placeholder: string; defaultValue: any }) {
  return <input name={name} placeholder={placeholder} defaultValue={defaultValue} className="rounded-lg border border-input bg-background px-3 py-2 text-sm" />;
}
function Sel({ name, defaultValue, options }: { name: string; defaultValue: string; options: string[] }) {
  return (
    <select name={name} defaultValue={defaultValue} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
