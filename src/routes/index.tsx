import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useServerFn } from "@tanstack/react-start";
// import { registerPartner, loginPartner } from "@/server/partners.functions";
import { setSession, getSession } from "@/lib/session";
import { ArrowRight, CheckCircle2, Handshake, Home, Paintbrush, Sparkles, ShieldCheck, Users, Zap, Phone, Instagram, MessageCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import heroImg from "@/assets/hero-interior.jpg";
import proof1 from "@/assets/proof-1.jpg";
import proof2 from "@/assets/proof-2.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tropical Housing & Designs – Earn by Connecting Clients to Property & Interior Services" },
      { name: "description", content: "Join our network and earn by connecting people to interior services and real estate opportunities. No experience needed." },
      { name: "keywords", content: "interior services Nigeria, real estate referrals Nigeria, earn from referrals, housing services Lagos" },
      { property: "og:title", content: "Tropical Housing & Designs – Earn by Connecting" },
      { property: "og:description", content: "Earn by connecting people to interior services and property opportunities." },
      { property: "og:image", content: heroImg },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Index,
});

// EDIT THESE: brand contact info
const WHATSAPP_NUMBER = "2347031967146";
const INSTAGRAM_URL = "#";
const FACEBOOK_URL = "#";

const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().trim().regex(/^\+?[0-9\s\-]{7,20}$/, "Enter a valid phone number"),
  pin: z.string().regex(/^\d{4}$/, "PIN must be 4 digits"),
  role: z.enum(["Partner", "Supplier"]),
  location: z.string().trim().min(2, "Enter your location").max(80),
});

const loginSchema = z.object({
  phone: z.string().trim().regex(/^\+?[0-9\s\-]{7,20}$/, "Enter a valid phone number"),
  pin: z.string().regex(/^\d{4}$/, "PIN must be 4 digits"),
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden pb-20 sm:pb-0">
      <Nav />
      <Hero />
      <WhatWeDo />
      <Proof />
      <HowYouEarn />
      <TrustReal />
      <AfterConnect />
      <Examples />
      <AfterYouJoin />
      <TwoPaths />
      <SupplierTrust />
      <WhyUs />
      <Clarity />
      <Urgency />
      <Register />
      <FAQ />
      <Footer />
      <StickyCTA />
    </div>
  );
}

function Nav() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/70 border-b border-border/50">
      <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2">
          <span className="h-8 w-8 rounded-md bg-gradient-gold grid place-items-center text-background font-display font-bold">T</span>
          <span className="font-display text-sm sm:text-base tracking-tight">
            Tropical <span className="text-gold">Housing</span>
          </span>
        </a>
        <a href="#register" className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs sm:text-sm font-semibold text-background hover:opacity-90 transition">
          Join <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative pt-28 pb-20 sm:pt-36 sm:pb-32">
      <div className="absolute inset-0 -z-10">
        <img src={heroImg} alt="Premium interior" width={1920} height={1080} className="h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
      </div>
      <div className="mx-auto max-w-3xl px-5 text-center reveal">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/5 px-3 py-1 text-[11px] sm:text-xs uppercase tracking-[0.2em] text-gold">
          <Sparkles className="h-3 w-3" /> Referral Network
        </span>
        <h1 className="mt-6 font-display text-4xl sm:text-6xl font-bold leading-[1.05]">
          Transform Spaces.<br />
          Connect Opportunities.<br />
          <span className="bg-gradient-gold bg-clip-text text-transparent">Earn From Both.</span>
        </h1>
        <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
          We help people fix and upgrade their spaces — and connect buyers and sellers in real estate. Join our network and earn when deals close.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <a href="#register" className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-gold px-8 py-4 text-base font-semibold text-background shadow-gold hover:scale-[1.03] transition-transform duration-200">
            Join the Network <ArrowRight className="h-5 w-5" />
          </a>
          <a href="#how" className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-7 py-3.5 text-sm font-medium hover:border-gold/50 transition">
            How it works
          </a>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">No experience needed. Start immediately.</p>
      </div>
    </section>
  );
}

function WhatWeDo() {
  const items = [
    { icon: Paintbrush, title: "Fix & Upgrade Spaces", desc: "Painting, interiors, furniture, finishing." },
    { icon: Home, title: "Buy & Sell Properties", desc: "Connect buyers and sellers in real estate." },
  ];
  return (
    <Section eyebrow="What we do" title="Two simple sides. One network.">
      <div className="grid sm:grid-cols-2 gap-4 mt-10">
        {items.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="group rounded-2xl border border-border bg-card p-7 hover:border-gold/40 transition">
            <div className="h-12 w-12 rounded-xl bg-gold/10 grid place-items-center text-gold mb-5">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Proof() {
  return (
    <Section eyebrow="Proof of work" title="We deliver — not just promise.">
      <p className="mt-4 text-muted-foreground max-w-2xl">
        We've handled real projects — from space upgrades to property connections. We don't just promise results; we deliver them.
      </p>
      <div className="mt-10 grid sm:grid-cols-2 gap-4">
        {[proof1, proof2].map((src, i) => (
          <div key={i} className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border group">
            <img src={src} alt={`Project ${i + 1}`} loading="lazy" width={1024} height={1024} className="h-full w-full object-cover group-hover:scale-105 transition duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
            <div className="absolute bottom-4 left-4 text-sm font-medium">
              <span className="text-gold">●</span> Real project
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function HowYouEarn() {
  const steps = [
    { n: "01", title: "Join the network", desc: "Register in under a minute." },
    { n: "02", title: "Connect us", desc: "To people building, renovating, fixing, buying or selling." },
    { n: "03", title: "We handle everything", desc: "From the first call to the closed deal." },
    { n: "04", title: "You earn", desc: "When the deal is successful." },
  ];
  return (
    <Section id="how" eyebrow="How you earn" title="Four steps. That's it.">
      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((s) => (
          <div key={s.n} className="rounded-2xl border border-border bg-card p-6 relative overflow-hidden">
            <span className="font-display text-5xl text-gold/20 absolute top-2 right-4">{s.n}</span>
            <h3 className="font-display text-lg mt-6">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function TrustReal() {
  const items = [
    "We handle real interior jobs (painting, finishing, upgrades)",
    "We work with real property listings and buyers",
    "We actively connect opportunities daily",
  ];
  return (
    <Section eyebrow="Trust" title="Real Work. Real Opportunities.">
      <ul className="mt-8 space-y-3 max-w-xl">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-3 rounded-xl border border-border bg-card/50 p-4">
            <CheckCircle2 className="h-5 w-5 text-gold shrink-0 mt-0.5" />
            <span className="text-sm">{t}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-lg font-medium text-gold">You earn based on each successful deal.</p>
      <p className="mt-2 text-sm text-muted-foreground">We are actively working with clients and opportunities.</p>
    </Section>
  );
}

function AfterConnect() {
  const items = ["We speak with them directly", "We handle the work or deal", "You earn when it is successful"];
  return (
    <Section eyebrow="After you connect" title="You don't do the work — we do.">
      <p className="mt-4 text-muted-foreground">Once you connect someone:</p>
      <ul className="mt-6 space-y-3 max-w-xl">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-3 rounded-xl border border-border bg-card/50 p-4">
            <CheckCircle2 className="h-5 w-5 text-gold shrink-0 mt-0.5" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Examples() {
  const ex = [
    "Your friend is painting → connect us → we handle it → you earn",
    "Someone wants to sell land → send it → we help find buyers",
    "Someone needs interior work → connect us → we handle everything",
  ];
  return (
    <Section eyebrow="How this works" title="You already know people like this.">
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {ex.map((e) => (
          <div key={e} className="rounded-2xl border border-border bg-card p-6">
            <p className="text-sm leading-relaxed">{e}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function AfterYouJoin() {
  const steps = [
    "You join and go to WhatsApp",
    "We respond and guide you immediately",
    "You send a lead or property",
    "We handle everything",
    "You earn when it closes",
  ];
  return (
    <Section eyebrow="What happens after you join" title="Simple from start to finish.">
      <ol className="mt-8 space-y-3 max-w-xl">
        {steps.map((s, i) => (
          <li key={s} className="flex items-start gap-4 rounded-xl border border-border bg-card/50 p-4">
            <span className="h-7 w-7 shrink-0 rounded-full bg-gold/10 text-gold grid place-items-center text-sm font-semibold">{i + 1}</span>
            <span className="text-sm pt-0.5">{s}</span>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-base text-gold font-medium">Start by sending your first contact or property.</p>
    </Section>
  );
}

function TwoPaths() {
  const cards = [
    { icon: Handshake, tag: "Partner", title: "Bring Clients", desc: "Connect people and earn." },
    { icon: Home, tag: "Supplier", title: "Bring Property", desc: "Submit property listings and we help you sell." },
  ];
  return (
    <Section eyebrow="Two paths" title="Pick your role.">
      <div className="mt-10 grid sm:grid-cols-2 gap-4">
        {cards.map(({ icon: Icon, tag, title, desc }) => (
          <div key={tag} className="relative rounded-3xl bg-gradient-to-br from-card to-card/40 border border-border p-7 overflow-hidden hover:border-gold/40 transition">
            <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-gold/10 blur-3xl" />
            <Icon className="h-8 w-8 text-gold" />
            <span className="mt-5 inline-block text-[11px] uppercase tracking-[0.2em] text-gold/80">{tag}</span>
            <h3 className="font-display text-2xl mt-1">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
            <a href="#register" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold">
              Get started <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        ))}
      </div>
    </Section>
  );
}

function SupplierTrust() {
  const items = [
    "You keep control of your deal",
    "You define your commission upfront",
    "We agree before promoting",
    "We help you reach more buyers",
  ];
  return (
    <Section eyebrow="Supplier trust" title="We help you sell faster — not take over.">
      <div className="mt-8 rounded-3xl border border-gold/20 bg-gradient-to-br from-gold/5 to-transparent p-7 sm:p-10">
        <ShieldCheck className="h-10 w-10 text-gold" />
        <p className="mt-5 text-base sm:text-lg max-w-xl">If you're listing a property:</p>
        <ul className="mt-5 grid sm:grid-cols-2 gap-3">
          {items.map((t) => (
            <li key={t} className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-gold shrink-0 mt-0.5" />
              <span className="text-sm">{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

function WhyUs() {
  return (
    <Section eyebrow="Why work with us" title="We move deals faster.">
      <div className="mt-6 flex items-start gap-4">
        <Users className="h-8 w-8 text-gold shrink-0" />
        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl">
          We actively push opportunities through our growing network of partners and connectors — helping deals move faster and more efficiently.
        </p>
      </div>
    </Section>
  );
}

function Clarity() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-5 text-center">
        <h2 className="font-display text-3xl sm:text-5xl leading-tight">
          You don't need experience.<br />
          You don't do the work.<br />
          <span className="text-gold">You earn by connecting opportunities.</span>
        </h2>
      </div>
    </section>
  );
}

function Urgency() {
  return (
    <Section eyebrow="Don't miss out">
      <div className="rounded-3xl bg-gradient-gold text-background p-8 sm:p-12 text-center">
        <Zap className="h-10 w-10 mx-auto" />
        <h3 className="mt-4 font-display text-2xl sm:text-4xl leading-tight">
          People are already earning by connecting opportunities.
        </h3>
        <p className="mt-3 text-base sm:text-lg font-medium opacity-90">Don't wait. Start now.</p>
        <a href="#register" className="mt-6 inline-flex items-center gap-2 rounded-full bg-background px-7 py-3.5 text-sm font-semibold text-foreground hover:opacity-90 transition">
          Join Now <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </Section>
  );
}

function Register() {
  const navigate = useNavigate();
  // const registerFn = useServerFn(registerPartner);
  // const loginFn = useServerFn(loginPartner);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [role, setRole] = useState<"Partner" | "Supplier">("Partner");
  const [mode, setMode] = useState<"join" | "login">("join");
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  // Auto-redirect already-known users
  useEffect(() => {
    if (getSession()) navigate({ to: "/start" });
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError("");
    const fd = new FormData(e.currentTarget);
    if (mode === "join") {
      const data = {
        fullName: String(fd.get("fullName") || ""),
        phone: String(fd.get("phone") || ""),
        pin: String(fd.get("pin") || ""),
        role,
        location: String(fd.get("location") || ""),
      };
      const result = schema.safeParse(data);
      if (!result.success) {
        const errs: Record<string, string> = {};
        result.error.issues.forEach((i) => { errs[String(i.path[0])] = i.message; });
        setErrors(errs);
        return;
      }
      setErrors({});
      setLoading(true);
      try {
        const res = await registerFn({ data });
        setSession({ id: res.id, fullName: res.fullName });
        // Open WhatsApp in new tab + redirect to /start
        const msg = `Hello, I just joined Tropical Housing & Designs.\nName: ${data.fullName}\nRole: ${data.role}\n\nI'm ready to start. I'll submit my first opportunity now.`;
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
        setTimeout(() => navigate({ to: "/start" }), 1500);
      } catch (e: unknown) {
        setServerError(e instanceof Error ? e.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    } else {
      const data = { phone: String(fd.get("phone") || ""), pin: String(fd.get("pin") || "") };
      const result = loginSchema.safeParse(data);
      if (!result.success) {
        const errs: Record<string, string> = {};
        result.error.issues.forEach((i) => { errs[String(i.path[0])] = i.message; });
        setErrors(errs);
        return;
      }
      setErrors({});
      setLoading(true);
      try {
        const res = await loginFn({ data });
        setSession({ id: res.id, fullName: res.fullName });
        navigate({ to: "/start" });
      } catch (e: unknown) {
        setServerError(e instanceof Error ? e.message : "Login failed");
      } finally {
        setLoading(false);
      }
    }
  }

  return (
    <section id="register" className="py-20 sm:py-28">
      <div className="mx-auto max-w-xl px-5">
        <div className="text-center">
          <span className="text-[11px] uppercase tracking-[0.25em] text-gold">{mode === "join" ? "Register" : "Welcome back"}</span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl">{mode === "join" ? "Join the network" : "Sign in"}</h2>
          <p className="mt-3 text-muted-foreground">
            {mode === "join" ? "Takes less than a minute. Choose a 4-digit PIN to return anytime." : "Enter your phone and PIN."}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 max-w-xs mx-auto">
          <button type="button" onClick={() => setMode("join")} className={`rounded-xl py-2 text-sm font-medium transition ${mode === "join" ? "bg-gold/10 text-gold border border-gold" : "border border-border"}`}>Join</button>
          <button type="button" onClick={() => setMode("login")} className={`rounded-xl py-2 text-sm font-medium transition ${mode === "login" ? "bg-gold/10 text-gold border border-gold" : "border border-border"}`}>I already joined</button>
        </div>

        <form onSubmit={onSubmit} className="mt-6 rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-5">
          {mode === "join" && <Field label="Full Name" name="fullName" placeholder="Your name" error={errors.fullName} />}
          <Field label="Phone Number" name="phone" type="tel" placeholder="+234..." error={errors.phone} />
          <Field label="4-Digit PIN" name="pin" type="password" placeholder="••••" error={errors.pin} maxLength={4} inputMode="numeric" />
          {mode === "join" && (
            <>
              <div>
                <label className="text-xs uppercase tracking-wider text-muted-foreground">Role</label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["Partner", "Supplier"] as const).map((r) => (
                    <button type="button" key={r} onClick={() => setRole(r)}
                      className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${role === r ? "border-gold bg-gold/10 text-gold" : "border-border hover:border-gold/40"}`}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <Field label="Location" name="location" placeholder="City, State" error={errors.location} />
            </>
          )}
          {serverError && <p className="text-sm text-destructive text-center">{serverError}</p>}
          <button disabled={loading} type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-gold px-6 py-5 text-base font-semibold text-background shadow-gold hover:scale-[1.02] transition-transform duration-200 disabled:opacity-50">
            {loading ? "Please wait…" : mode === "join" ? "Join Now" : "Continue"} <ArrowRight className="h-5 w-5" />
          </button>
          {mode === "join" && (
            <>
              <p className="text-xs text-center text-muted-foreground">No experience needed. Start immediately.</p>
              <p className="text-[11px] text-center text-muted-foreground">
                You'll be opened to WhatsApp and then taken to your dashboard to submit your first opportunity.
              </p>
            </>
          )}
        </form>
      </div>
    </section>
  );
}

function FAQ() {
  const faqs = [
    { q: "How do I earn?", a: "You earn by connecting us to people who need our services or want to buy or sell property. If the deal is successful, you earn." },
    { q: "Do I need experience?", a: "No. You don't do the work. You just connect opportunities." },
    { q: "What if I don't have anyone yet?", a: "You can still join and start connecting people anytime." },
    { q: "What if I bring someone and they don't close?", a: "You only earn when the deal is successful. We handle everything and keep you updated." },
    { q: "Will you take over my property or client?", a: "No. You keep full control. We only help you find buyers or deliver the service." },
    { q: "Who decides the commission?", a: "We agree with you before promoting any property or opportunity." },
    { q: "How do I start?", a: "Click Join, send your details on WhatsApp, and we guide you immediately." },
  ];
  return (
    <Section eyebrow="FAQ" title="Frequently Asked Questions">
      <Accordion type="single" collapsible className="mt-8 max-w-2xl">
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`item-${i}`} className="border-border">
            <AccordionTrigger className="text-left text-base font-medium hover:no-underline">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  );
}

function StickyCTA() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 sm:hidden bg-background/90 backdrop-blur-md border-t border-border p-3">
      <a href="#register" className="flex items-center justify-center gap-2 rounded-xl bg-gradient-gold px-6 py-3.5 text-sm font-semibold text-background shadow-gold">
        Join Now <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  );
}

function Field({ label, name, type = "text", placeholder, error, maxLength = 80, inputMode }: { label: string; name: string; type?: string; placeholder?: string; error?: string; maxLength?: number; inputMode?: "numeric" | "text" | "tel" }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={inputMode}
        className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-gold transition"
      />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function Section({ id, eyebrow, title, children }: { id?: string; eyebrow?: string; title?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-5">
        {eyebrow && <span className="text-[11px] uppercase tracking-[0.25em] text-gold">{eyebrow}</span>}
        {title && <h2 className="mt-3 font-display text-3xl sm:text-4xl max-w-2xl">{title}</h2>}
        {children}
      </div>
    </section>
  );
}

function Footer() {
  const wa = `https://wa.me/${WHATSAPP_NUMBER}`;
  return (
    <footer className="border-t border-border mt-10">
      <div className="mx-auto max-w-6xl px-5 py-12 grid sm:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-8 w-8 rounded-md bg-gradient-gold grid place-items-center text-background font-display font-bold">T</span>
            <span className="font-display">Tropical Housing & Designs</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Transform spaces. Connect opportunities.</p>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-gold">Contact</h4>
          <a href={wa} className="mt-3 inline-flex items-center gap-2 text-sm hover:text-gold transition">
            <Phone className="h-4 w-4" /> WhatsApp
          </a>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-gold">Social</h4>
          <div className="mt-3 flex gap-3">
            <a href={INSTAGRAM_URL} aria-label="Instagram" className="h-9 w-9 rounded-full border border-border grid place-items-center hover:border-gold hover:text-gold transition"><Instagram className="h-4 w-4" /></a>
            <a href={wa} aria-label="WhatsApp" className="h-9 w-9 rounded-full border border-border grid place-items-center hover:border-gold hover:text-gold transition"><MessageCircle className="h-4 w-4" /></a>
            <a href={FACEBOOK_URL} aria-label="Facebook" className="h-9 w-9 rounded-full border border-border grid place-items-center hover:border-gold hover:text-gold transition"><span className="text-xs font-bold">f</span></a>
          </div>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Tropical Housing & Designs. All rights reserved.
      </div>
    </footer>
  );
}
