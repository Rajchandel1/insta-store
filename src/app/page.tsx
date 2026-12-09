import Link from "next/link";
<<<<<<< HEAD
import RouteLink from "@/components/RouteLink";
const currentThemeNames = ["Coquette", "Editorial", "Scrapbook", "Pop Club", "Botanical", "Showroom"];
=======
>>>>>>> origin/main
import SpotlightCard from "@/components/SpotlightCard";

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-cream text-ink">
      {/* Royal blue ambient orbs (fixed, behind everything) */}
      <div className="orbs" aria-hidden><span /></div>
      <div className="pointer-events-none fixed inset-0 z-0 bg-noise opacity-30" aria-hidden />

      <div className="relative z-10">
        <Nav />
        <Hero />
        <Marquee />
        <Showcase />
        <Features />
        <HowItWorks />
        <Themes />
        <Testimonials />
        <CTA />
        <Footer />
      </div>
    </main>
  );
}

// ───────────────────────────────────────────────────────────────────────────────
function Nav() {
  return (
    <header className="relative z-20">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8 sm:py-5">
        <Link href="/" className="flex items-center gap-2">
          <Logo />
          <span className="font-display text-2xl tracking-tight">Lumé</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-ink/70 md:flex">
          <a href="#features" className="transition hover:text-ink">Features</a>
          <a href="#themes" className="transition hover:text-ink">Themes</a>
          <a href="#how" className="transition hover:text-ink">How it works</a>
<<<<<<< HEAD
          <a href="#love" className="transition hover:text-ink">Reviews</a>
        </nav>
        <div className="flex items-center gap-2">
          <RouteLink href="/signin" className="hidden text-sm text-ink/70 hover:text-ink sm:inline">Sign in</RouteLink>
          <RouteLink href="/signin" className="btn-primary !px-4 !py-2.5 text-sm sm:!px-5 sm:!py-3">
            Start free <ArrowRight />
          </RouteLink>
        </div>
      </div>
      <nav aria-label="Mobile navigation" className="flex flex-wrap justify-center gap-x-5 gap-y-1 px-4 pb-3 text-sm text-ink/70 md:hidden">
        <a href="#features">Features</a><a href="#themes">Themes</a><a href="#how">How it works</a><a href="#love">Reviews</a>
      </nav>
=======
          <a href="#love" className="transition hover:text-ink">Loved by</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/signin" className="hidden text-sm text-ink/70 hover:text-ink sm:inline">Sign in</Link>
          <Link href="/signin" className="btn-primary !px-4 !py-2.5 text-sm sm:!px-5 sm:!py-3">
            Start free <ArrowRight />
          </Link>
        </div>
      </div>
>>>>>>> origin/main
    </header>
  );
}

function Logo() {
  return (
    <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-ink text-cream shadow-glow">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 2C9 6 6 8 6 13a6 6 0 0012 0c0-5-3-7-6-11z" fill="currentColor" />
      </svg>
    </span>
  );
}

function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ───────────────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative px-4 pt-8 sm:px-8 sm:pt-14 lg:pt-20">
      <div className="mx-auto grid max-w-7xl gap-10 text-center lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-12 lg:text-left">
        <div className="animate-fade-up mx-auto max-w-xl lg:mx-0 lg:max-w-none">
          <span className="chip mx-auto mb-5 lg:mx-0">
            <span className="h-1.5 w-1.5 rounded-full bg-royal-500" />
            Free for Instagram sellers · No code
          </span>
          <h1 className="font-display text-[42px] leading-[1.05] tracking-tight sm:text-6xl lg:text-[80px] xl:text-[88px]">
            Your Instagram store,<br className="hidden sm:block"/> <span className="text-gradient italic">beautifully</span> done.
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base text-ink/70 sm:text-lg lg:mx-0 lg:text-xl">
            Lumé turns your candles, flowers, gifts or crafts into a stunning
            shoppable website in <span className="text-ink">under 5 minutes</span>.
<<<<<<< HEAD
            Connect your WhatsApp for customer enquiries.
          </p>

          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <RouteLink href="/signin" className="btn-primary w-full sm:w-auto px-6 py-4 text-base">
              Build my store — it&apos;s free <ArrowRight />
            </RouteLink>
            <a href="#showcase" className="btn-outline w-full sm:w-auto px-6 py-4 text-base">
              See example stores
=======
            Orders land straight in WhatsApp.
          </p>

          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link href="/signin" className="btn-primary w-full sm:w-auto px-6 py-4 text-base">
              Build my store — it&apos;s free <ArrowRight />
            </Link>
            <a href="#showcase" className="btn-outline w-full sm:w-auto px-6 py-4 text-base">
              See a live store
>>>>>>> origin/main
            </a>
          </div>

          <div className="mt-9 flex flex-col items-center gap-4 text-sm text-ink/60 sm:flex-row sm:justify-center lg:justify-start">
            <Avatars />
            <div className="text-center sm:text-left">
<<<<<<< HEAD
              <div className="font-semibold text-ink">Made for independent sellers</div>
              <div>A simpler way to build a storefront</div>
=======
              <div className="font-semibold text-ink">2,300+ small businesses</div>
              <div>already glowing with Lumé</div>
>>>>>>> origin/main
            </div>
          </div>
        </div>

        {/* Hero device mock */}
        <HeroMock />
      </div>
    </section>
  );
}

function Avatars() {
  const colors = ["#A5B4FC", "#F9A8D4", "#FCD34D", "#86EFAC", "#FCA5A5"];
  return (
    <div className="flex -space-x-2">
      {colors.map((c, i) => (
        <span key={i} className="h-9 w-9 rounded-full ring-2 ring-cream" style={{ background: c }} />
      ))}
    </div>
  );
}

function HeroMock() {
  return (
    <div className="relative mx-auto w-full max-w-[320px] animate-fade-up [animation-delay:120ms] sm:max-w-md">
      <div className="absolute -left-2 top-10 z-10 hidden animate-float rounded-2xl bg-white px-3 py-2 shadow-card sm:block">
        <div className="flex items-center gap-2 text-xs">
<<<<<<< HEAD
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-green-100 text-green-700"><FeatureIcon name="check"/></span>
=======
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-green-100 text-green-700">✓</span>
>>>>>>> origin/main
          <div>
            <div className="font-semibold text-ink">New order</div>
            <div className="text-ink-muted">Vanilla Dream · ₹499</div>
          </div>
        </div>
      </div>
      <div className="absolute -right-2 bottom-16 z-10 hidden animate-float [animation-delay:1.2s] rounded-2xl bg-white px-3 py-2 shadow-card sm:block">
        <div className="flex items-center gap-2 text-xs">
<<<<<<< HEAD
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-royal-100 text-royal-700"><FeatureIcon name="star"/></span>
=======
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-royal-100 text-royal-700">★</span>
>>>>>>> origin/main
          <div>
            <div className="font-semibold text-ink">5.0 review</div>
            <div className="text-ink-muted">&ldquo;Smells divine&rdquo;</div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto h-[560px] w-[280px] rounded-[40px] border-[10px] border-ink bg-ink p-1 shadow-glow sm:h-[600px] sm:w-[300px] sm:rounded-[44px]">
        <div className="absolute left-1/2 top-2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-ink" />
        <div className="relative h-full w-full overflow-hidden rounded-[30px] bg-[#FBF8F3] sm:rounded-[34px]">
          <div className="h-32 bg-gradient-to-br from-royal-300 via-royal-400 to-royal-700 p-4 text-cream">
            <div className="text-[10px] uppercase tracking-[0.2em] opacity-80">aanya&apos;s candles</div>
            <div className="font-display text-2xl">Burn slow,<br/>shine soft.</div>
          </div>
          <div className="grid grid-cols-2 gap-3 p-3">
            {[
              { n: "Vanilla Dream", p: "₹499", c: "#F3EEE5" },
              { n: "Rose Garden", p: "₹649", c: "#FFE4EC" },
              { n: "Midnight Oud", p: "₹899", c: "#E0E7FF" },
              { n: "Citrus Glow", p: "₹549", c: "#FEF3C7" },
            ].map((x) => (
              <div key={x.n} className="overflow-hidden rounded-2xl bg-white shadow-soft">
                <div className="h-20" style={{ background: x.c }} />
                <div className="p-2">
                  <div className="truncate text-[11px] font-semibold text-ink">{x.n}</div>
                  <div className="text-[10px] text-ink/60">{x.p}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mx-3 mt-1 flex items-center justify-between rounded-2xl bg-ink px-3 py-2 text-[11px] text-cream">
            <span>View bag</span>
            <span className="rounded-full bg-cream/20 px-2 py-0.5">2 items</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────────────────────────────────────
function Marquee() {
  const items = ["Candles", "Flowers", "Gifting", "Skincare", "Jewellery", "Crochet", "Bakery", "Art", "Crafts", "Pottery", "Stationery", "Home Decor"];
  return (
    <section className="relative mt-16 border-y border-ink/5 bg-white/40 py-6 sm:mt-20">
      <div className="marquee">
        <div className="marquee-track">
          {[...items, ...items].map((x, i) => (
            <span key={i} className="mx-6 whitespace-nowrap font-display text-lg italic text-ink/55 sm:text-xl">— {x}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────────────────────────────────────────────────────────
function Showcase() {
  const stores = [
    { name: "Maison Lila", tag: "Candles", grad: "from-royal-200 via-royal-300 to-royal-500", img: "https://images.unsplash.com/photo-1602874801006-94e9b8e7b1d2?w=800&q=80" },
    { name: "Stem & Bloom", tag: "Florist", grad: "from-emerald-200 via-emerald-300 to-emerald-600", img: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=800&q=80" },
    { name: "Soft Sunday", tag: "Gifting", grad: "from-pink-200 via-pink-300 to-pink-500", img: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800&q=80" },
  ];
  return (
    <section id="showcase" className="relative px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
<<<<<<< HEAD
        <SectionHead eyebrow="Example showcase" title="Stores that look like they belong on a magazine cover." />
=======
        <SectionHead eyebrow="Live showcase" title="Stores that look like they belong on a magazine cover." />
>>>>>>> origin/main
        <div className="mt-10 grid gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((s) => (
            <SpotlightCard key={s.name} className="group rounded-3xl bg-white shadow-card transition hover:-translate-y-1">
              <div className={`relative h-72 overflow-hidden rounded-t-3xl bg-gradient-to-br ${s.grad}`}>
                <img src={s.img} alt={s.name} className="absolute inset-0 h-full w-full object-cover mix-blend-multiply opacity-90" />
                <div className="absolute left-4 top-4 chip backdrop-blur">{s.tag}</div>
              </div>
              <div className="flex items-center justify-between p-5">
                <div>
                  <div className="font-display text-xl">{s.name}</div>
<<<<<<< HEAD
                  <div className="text-sm text-ink/60">Example storefront</div>
                </div>
                <span className="text-xs text-ink/50">Example</span>
=======
                  <div className="text-sm text-ink/60">lumé.shop/{s.name.toLowerCase().replace(/\s+/g, "-")}</div>
                </div>
                <ArrowRight />
>>>>>>> origin/main
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center lg:mx-0 lg:text-left">
      <div className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-royal-700">{eyebrow}</div>
      <h2 className="font-display text-3xl leading-tight tracking-tight sm:text-5xl">{title}</h2>
      {sub && <p className="mt-4 text-base text-ink/70 sm:text-lg">{sub}</p>}
    </div>
  );
}

// ───────────────────────────────────────────────────────────────────────────────
function Features() {
  const items = [
<<<<<<< HEAD
    { t: "WhatsApp orders", d: "Buyers can prepare an order message and send it through WhatsApp.", i: "chat" },
    { t: "Real analytics", d: "Track order value, order status and top-selling products.", i: "chart" },
    { t: "Mobile-first", d: "Designed to feel like an app on phones — buttery scrolling, thumb-friendly, lightning fast.", i: "phone" },
    { t: "Themes worth bragging about", d: "Six hand-crafted aesthetics. Switch anytime without losing data.", i: "palette" },
    { t: "Reviews & ratings", d: "Customers leave reviews on product pages. Social proof, on autopilot.", i: "star" },
    { t: "Your own link", d: "Create a store link and preview it in your browser.", i: "link" },
=======
    { t: "WhatsApp orders", d: "Buyers click order → message lands in your WhatsApp instantly. We also log it in your dashboard.", i: "💬" },
    { t: "Real analytics", d: "See which product is selling, where buyers come from, peak hours, and repeat customers.", i: "📈" },
    { t: "Mobile-first", d: "Designed to feel like an app on phones — buttery scrolling, thumb-friendly, lightning fast.", i: "📱" },
    { t: "Themes worth bragging about", d: "Six hand-crafted aesthetics. Switch anytime without losing data.", i: "🎨" },
    { t: "Reviews & ratings", d: "Customers leave reviews on product pages. Social proof, on autopilot.", i: "★" },
    { t: "Your own link", d: "lumé.shop/yourname — put it in your Instagram bio and you&apos;re live.", i: "🔗" },
>>>>>>> origin/main
  ];
  return (
    <section id="features" className="relative px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          eyebrow="Everything you need"
          title="Run your whole shop, calmly."
          sub="No spreadsheets. No DMs lost at midnight. No expensive plugins."
        />
        <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((x) => (
            <SpotlightCard key={x.t} className="rounded-3xl border border-ink/5 bg-white p-7 shadow-card transition hover:-translate-y-1">
<<<<<<< HEAD
              <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-royal-50 text-2xl"><FeatureIcon name={x.i}/></div>
=======
              <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-royal-50 text-2xl">{x.i}</div>
>>>>>>> origin/main
              <div className="font-display text-2xl">{x.t}</div>
              <p className="mt-2 text-ink/70">{x.d}</p>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    { n: "01", t: "Tell us about your shop", d: "Name, what you sell, your WhatsApp. 90 seconds." },
<<<<<<< HEAD
    { n: "02", t: "Pick a theme", d: "Explore six styles with sample products for your category." },
    { n: "03", t: "Launch your preview", d: "Review your chosen storefront." },
    { n: "04", t: "Add your catalog", d: "Manage products and orders from your dashboard." },
=======
    { n: "02", t: "Add a few products", d: "Or use our beautiful demo products — change later anytime." },
    { n: "03", t: "Pick a theme you love", d: "Six aesthetics. Preview live on the right." },
    { n: "04", t: "Share your link, get orders", d: "Drop it in your Instagram bio. Watch orders roll in." },
>>>>>>> origin/main
  ];
  return (
    <section id="how" className="relative px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHead eyebrow="How it works" title="Live in the time it takes to brew chai." />
        <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <SpotlightCard key={s.n} className="rounded-3xl bg-white p-6 shadow-card">
              <div className="font-display text-5xl text-royal-200">{s.n}</div>
              <div className="mt-3 font-display text-xl">{s.t}</div>
              <p className="mt-1 text-sm text-ink/70">{s.d}</p>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────────────────────────────────────────────────────────
function Themes() {
<<<<<<< HEAD
  return <section id="themes" className="px-4 py-16 sm:px-8"><div className="mx-auto max-w-7xl"><SectionHead eyebrow="Themes" title="Find your signature style."/><div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">{currentThemeNames.map(name=><div key={name} className="rounded-2xl border border-ink/10 bg-white p-4 text-center shadow-soft sm:p-7"><h3 className="font-display text-xl sm:text-3xl">{name}</h3></div>)}</div></div></section>;
=======
  const list = [
    { n: "Ivory", v: "Aesthetic · Minimal", g: "linear-gradient(135deg,#FBF8F3 0%,#F3EEE5 100%)", c: "#0B1020" },
    { n: "Noir", v: "Premium · Professional", g: "linear-gradient(135deg,#0B1020 0%,#1E1B4B 100%)", c: "#FBF8F3" },
    { n: "Blossom", v: "Cute · Pastel", g: "linear-gradient(135deg,#FFE4EC 0%,#FFF5F7 100%)", c: "#4A1D2C" },
    { n: "Coffee", v: "Warm · Cozy", g: "linear-gradient(135deg,#6B4F4F 0%,#EDE0D4 100%)", c: "#FBF8F3" },
    { n: "Balsam", v: "Sage · Calm", g: "linear-gradient(135deg,#7F977B 0%,#F1E5D4 100%)", c: "#1F2E1A" },
    { n: "Lavender", v: "Dreamy · Soft", g: "linear-gradient(135deg,#BFA2DB 0%,#F5F2EC 100%)", c: "#3F2A55" },
    { n: "Velvet", v: "Editorial · Bold", g: "linear-gradient(135deg,#0D0D0D 0%,#CEC0B3 100%)", c: "#FBF8F3" },
    { n: "Kona", v: "Earthy · Refined", g: "linear-gradient(135deg,#856551 0%,#E8D8C3 100%)", c: "#FBF8F3" },
    { n: "Vintage", v: "Romantic · Script", g: "linear-gradient(135deg,#FBF1DC 0%,#F1DAB5 100%)", c: "#7A2E2E" },
    { n: "Garden", v: "Floral · Soft", g: "linear-gradient(135deg,#DCE7CE 0%,#F2F6EE 100%)", c: "#1F2E1A" },
    { n: "Midnight", v: "Royal · Luxe", g: "linear-gradient(135deg,#1E1B4B 0%,#4F46E5 100%)", c: "#E0E7FF" },
    { n: "Funk", v: "Bold · Playful", g: "linear-gradient(135deg,#FFE066 0%,#FF5A1F 100%)", c: "#1B1B1B" },
  ];
  return (
    <section id="themes" className="relative px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHead eyebrow="Themes" title="Pick a mood. Switch whenever." />
        <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => (
            <SpotlightCard key={t.n} className="rounded-3xl shadow-card transition hover:-translate-y-1">
              <div className="relative h-56 rounded-3xl p-6" style={{ background: t.g, color: t.c }}>
                <div className="text-xs uppercase tracking-[0.2em] opacity-70">{t.v}</div>
                <div className="font-display text-4xl">{t.n}</div>
                <div className="absolute bottom-4 right-4 rounded-full bg-black/10 px-3 py-1 text-xs backdrop-blur" style={{ color: t.c }}>
                  Preview
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
>>>>>>> origin/main
}

// ───────────────────────────────────────────────────────────────────────────────
function Testimonials() {
  const quotes = [
    { q: "Set up in 8 minutes. First order in 40.", a: "Aanya · Maison Lila" },
    { q: "Finally my Instagram bio link looks luxe.", a: "Riya · Soft Sunday" },
    { q: "The WhatsApp flow alone is worth it.", a: "Kabir · Stem & Bloom" },
  ];
  return (
    <section id="love" className="relative px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
<<<<<<< HEAD
        <SectionHead eyebrow="Illustrative reviews" title="What a seller experience could look like." />
        <div className="mt-10 grid gap-5 sm:mt-12 md:grid-cols-3">
          {quotes.map((x) => (
            <SpotlightCard key={x.a} as="figure" className="flex h-full flex-col rounded-3xl border border-ink/10 bg-white p-6 shadow-card sm:p-7">
              <div className="mb-4 flex gap-1 text-amber-600" aria-label="Illustrative five star rating">{[0,1,2,3,4].map(i=><FeatureIcon key={i} name="star"/>)}</div>
              <blockquote className="font-display text-2xl leading-snug">{x.q}</blockquote>
              <figcaption className="mt-auto flex items-center gap-3 pt-6 text-sm text-ink/70"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-royal-100 font-semibold">{x.a[0]}</span><span>{x.a}<small className="block text-ink/50">Example testimonial</small></span></figcaption>
=======
        <SectionHead eyebrow="Loved by" title="Real sellers. Real glow-ups." />
        <div className="mt-10 grid gap-5 sm:mt-12 md:grid-cols-3">
          {quotes.map((x) => (
            <SpotlightCard key={x.a} as="figure" className="rounded-3xl bg-white p-7 shadow-card">
              <div className="text-2xl text-royal-300">&ldquo;</div>
              <blockquote className="font-display text-2xl leading-snug">{x.q}</blockquote>
              <figcaption className="mt-4 text-sm text-ink/60">— {x.a}</figcaption>
>>>>>>> origin/main
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────────────────────────────────────────────────────────
function CTA() {
  return (
    <section className="relative px-4 py-20 sm:px-8 sm:py-24">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[28px] bg-ink p-8 text-cream shadow-glow sm:rounded-[40px] sm:p-16">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-royal-500/40 blur-3xl" />
          <div className="absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-royal-700/40 blur-3xl" />
        </div>
        <div className="relative grid gap-8 text-center md:grid-cols-[1.4fr_1fr] md:items-center md:text-left">
          <div>
            <h2 className="font-display text-3xl leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Your shop deserves to look this good.
            </h2>
            <p className="mt-4 max-w-xl text-cream/70">
<<<<<<< HEAD
              Explore the store builder and make a storefront that feels like you.
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 md:items-end">
            <RouteLink href="/signin" className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cream px-7 py-4 text-base font-medium text-ink transition hover:bg-white active:scale-[.98] sm:w-auto">
              Start building <ArrowRight />
            </RouteLink>
            <span className="text-xs text-cream/50">No payment required for this preview.</span>
=======
              Free forever for small sellers. No card. No catch. Just gorgeous.
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 md:items-end">
            <Link href="/signin" className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cream px-7 py-4 text-base font-medium text-ink transition hover:bg-white active:scale-[.98] sm:w-auto">
              Start building <ArrowRight />
            </Link>
            <span className="text-xs text-cream/50">Takes 5 minutes. Promise.</span>
>>>>>>> origin/main
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative px-4 pb-10 pt-6 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-ink/10 pt-8 text-sm text-ink/60 sm:flex-row">
        <div className="flex items-center gap-2">
          <Logo />
          <span className="font-display text-lg text-ink">Lumé</span>
          <span>· crafted with care</span>
        </div>
        <div className="flex items-center gap-5">
<<<<<<< HEAD
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          <Link href="/terms" className="hover:text-ink">Terms</Link>

=======
          <a href="#" className="hover:text-ink">Privacy</a>
          <a href="#" className="hover:text-ink">Terms</a>
          <a href="#" className="hover:text-ink">@lume.shop</a>
>>>>>>> origin/main
        </div>
      </div>
    </footer>
  );
}
<<<<<<< HEAD

function FeatureIcon({name}:{name:string}){const paths:Record<string,string>={check:"M5 12l4 4L19 6",chat:"M3 4h18v13H9l-6 4z",chart:"M3 20h18M5 16l5-6 4 3 6-8",phone:"M7 2h10v20H7zM11 18h2",palette:"M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-4c-2-1-1-3 2-3h4A9 9 0 0 0 12 3zM7 9h1m4-3h1m5 4h1",star:"M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",link:"M10 13l4-4M8 16l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M13 17a4 4 0 0 0 6 0l4-5a4 4 0 0 0-6-6l-2 2"};return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]||paths.star}/></svg>}
=======
>>>>>>> origin/main
