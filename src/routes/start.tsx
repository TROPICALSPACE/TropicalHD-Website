import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Zap, Sparkles, Send, Activity } from "lucide-react";
import { getSession } from "@/lib/session";
import { getMe } from "@/server/partners.functions";

export const Route = createFileRoute("/start")({
  head: () => ({
    meta: [
      { title: "Start Earning – Tropical Housing & Designs" },
      { name: "description", content: "Submit your first opportunity to activate your account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StartPage,
});

function StartPage() {
  const navigate = useNavigate();
  const getMeFn = useServerFn(getMe);
  const [me, setMe] = useState<Awaited<ReturnType<typeof getMe>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const s = getSession();
    if (!s) {
      navigate({ to: "/" });
      return;
    }
    getMeFn({ data: { id: s.id } })
      .then((res) => {
        if (!res) {
          navigate({ to: "/" });
          return;
        }
        setMe(res);
        setLoading(false);
      })
      .catch(() => navigate({ to: "/" }));
  }, []);

  if (loading || !me) {
    return <div className="min-h-screen grid place-items-center bg-background text-muted-foreground">Loading…</div>;
  }

  const isActivated = me.status === "active";

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <div className="mx-auto max-w-xl px-5 pt-10">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gold">
          <Sparkles className="h-3 w-3" /> Tropical Housing & Designs
        </div>
        <h1 className="mt-4 font-display text-3xl sm:text-4xl">
          Welcome <span className="text-gold">{me.full_name.split(" ")[0]}</span>
        </h1>

        {!isActivated ? (
          <>
            <p className="mt-3 text-muted-foreground">To start earning, follow this step:</p>

            <div className="mt-6 rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/10 to-transparent p-6">
              <div className="text-[11px] uppercase tracking-[0.2em] text-gold">Step 1</div>
              <h2 className="mt-2 font-display text-2xl">Submit your first opportunity</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                You must submit one opportunity to activate your account.
              </p>
              <div className="mt-5 flex items-start gap-2 rounded-xl bg-gold/10 p-3 text-sm">
                <Zap className="h-4 w-4 text-gold mt-0.5" />
                <span>
                  Most successful users submit within the first 5 minutes.
                  <br />
                  <span className="text-gold font-medium">Delay = missed opportunities.</span>
                </span>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              <a
                href="/submit/lead"
                className="flex items-center justify-between rounded-2xl bg-gradient-gold px-6 py-5 font-semibold text-background shadow-gold hover:scale-[1.01] transition"
              >
                Submit Lead <ArrowRight />
              </a>
              <a
                href="/submit/property"
                className="flex items-center justify-between rounded-2xl border border-border px-6 py-5 font-semibold hover:border-gold/50 transition"
              >
                Submit Property <ArrowRight />
              </a>
            </div>

            <div className="mt-8 rounded-2xl border border-border bg-card p-5">
              <h3 className="font-display text-lg">Not sure what to send?</h3>
              <p className="mt-2 text-sm text-muted-foreground">Start with:</p>
              <ul className="mt-2 space-y-1.5 text-sm">
                <li>• Someone building</li>
                <li>• Someone fixing their space</li>
                <li>• Someone buying or selling property</li>
              </ul>
            </div>

            <div className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
              <span className="font-semibold text-destructive">Warning:</span> No submission = no activation = no earning.
            </div>

            <p className="mt-6 text-xs text-muted-foreground text-center">
              All opportunities must be submitted here to be tracked and processed. WhatsApp is only for updates.
            </p>
          </>
        ) : (
          <ActiveView meSubs={me.total_submissions} />
        )}
      </div>
    </div>
  );
}

function ActiveView({ meSubs }: { meSubs: number }) {
  return (
    <>
      <div className="mt-6 rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/10 to-transparent p-6">
        <div className="text-2xl">✅</div>
        <h2 className="mt-2 font-display text-2xl">You are now active.</h2>
        <p className="mt-2 text-sm text-muted-foreground">We have received your submission.</p>
        <div className="mt-5 space-y-2 text-sm">
          <div className="flex items-center gap-2"><Activity className="h-4 w-4 text-gold" /> Reviewing your submission</div>
          <div className="flex items-center gap-2"><Activity className="h-4 w-4 text-gold" /> Contacting relevant clients</div>
          <div className="flex items-center gap-2"><Activity className="h-4 w-4 text-gold" /> Matching opportunities</div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-card p-5">
        <h3 className="font-display text-lg">Most users who earn fast submit 2–3 opportunities.</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          You have submitted <span className="text-gold font-semibold">{meSubs}</span>. Submit another now to increase your chances of earning.
        </p>
        <div className="mt-4 grid gap-3">
          <a href="/submit/lead" className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-gold px-6 py-4 font-semibold text-background shadow-gold">
            Submit Another Opportunity <Send className="h-4 w-4" />
          </a>
          <a href="/me" className="flex items-center justify-center rounded-2xl border border-border px-6 py-4 font-semibold hover:border-gold/50 transition">
            View My Submissions
          </a>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-card/50 p-5 text-sm">
        <p className="text-gold font-medium">Active users consistently submit new opportunities.</p>
        <p className="mt-1 text-muted-foreground">Stay active to keep earning.</p>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-card/50 p-5 text-sm">
        <h4 className="text-xs uppercase tracking-[0.2em] text-gold">System Activity</h4>
        <ul className="mt-3 space-y-1.5">
          <li>• New interior jobs being handled</li>
          <li>• Property buyers being matched</li>
          <li>• Ongoing deals in progress</li>
        </ul>
      </div>

      <div className="mt-6 rounded-2xl border border-gold/20 bg-gold/5 p-5 text-sm">
        <h4 className="font-display text-base">Listing a property?</h4>
        <p className="mt-2 text-muted-foreground">We actively push listed properties through:</p>
        <ul className="mt-2 space-y-1">
          <li>• our network</li>
          <li>• direct buyer outreach</li>
          <li>• ongoing deal matching</li>
        </ul>
        <p className="mt-2 text-xs">You can update your property anytime. You remain in control.</p>
      </div>

      <p className="mt-6 text-xs text-muted-foreground text-center">
        Submit through the system to proceed. WhatsApp is only for updates.
      </p>
    </>
  );
}
