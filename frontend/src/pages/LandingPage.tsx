import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Box,
  Calculator,
  Compass,
  Grid2x2,
  Layers,
  Menu,
  Palette,
  Ruler,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Badge, BrandLogo, Button, Card, ThemeToggle } from "../components/ui/DesignSystem";
import type { AppRoute, DesignTemplate } from "../types/homeplanner";

interface LandingPageProps {
  dark: boolean;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
  designs: DesignTemplate[];
  onUseDesign: (tpl: DesignTemplate) => void;
}

const FEATURES = [
  {
    title: "Smart Floor Plan Generation",
    desc: "Convert plot length, width, road orientation, and room counts into multiple non-overlapping architectural layouts in seconds.",
    icon: Layers,
    tag: "Parametric Engine",
  },
  {
    title: "Interactive 2D Floor Plan Editor",
    desc: "Drag, resize, add walls, doors, windows, furniture, and measure exact room dimensions on a snap-to-grid CAD canvas.",
    icon: Grid2x2,
    tag: "2D CAD Studio",
  },
  {
    title: "Realistic 3D Visualization",
    desc: "Step inside your design immediately with real-time Three.js 3D massing, cutaway views, sunlight angles, and orbit controls.",
    icon: Box,
    tag: "Three.js Engine",
  },
  {
    title: "Interior Design Inspiration",
    desc: "Pair your architectural shell with curated Modern, Minimalist, Luxury, and Traditional Indian material & lighting palettes.",
    icon: Palette,
    tag: "Curated Moodboards",
  },
  {
    title: "Construction Cost Estimation",
    desc: "Receive transparent trade-by-trade construction budgets from foundation to finishes based on area, floors, and material tier.",
    icon: Calculator,
    tag: "Budget Clarity",
  },
  {
    title: "Vastu-Based Design Preferences",
    desc: "Optimize entrance orientation, Agni kitchen placement, North-East daylighting, and South-West master suites with live scoring.",
    icon: Compass,
    tag: "Vastu Intelligence",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Enter Your Plot Details",
    desc: "Specify plot length, width, shape, orientation, and road-facing side in feet or metres with live boundary feedback.",
  },
  {
    num: "02",
    title: "Customize Your Requirements",
    desc: "Choose floors, bedrooms, bathrooms, parking, balconies, architectural style, and Vastu or open-kitchen preferences.",
  },
  {
    num: "03",
    title: "Generate Your Floor Plan",
    desc: "Compare three tailored layout alternatives, then refine every room, door, and window in the 2D Floor Plan Studio.",
  },
  {
    num: "04",
    title: "Visualize Your Dream Home",
    desc: "Inspect your home in interactive 3D, review trade-level cost estimates, and export architectural PDF blueprints.",
  },
];

export function LandingPage({
  dark,
  onToggleTheme,
  onNavigate,
  designs,
  onUseDesign,
}: LandingPageProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#0D1422] text-[#202938] dark:text-slate-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/88 dark:bg-[#0D1422]/90 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#home" className="shrink-0">
            <BrandLogo />
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#526B8A] dark:text-slate-300">
            <a href="#home" className="hover:text-[#172B4D] dark:hover:text-white transition-colors">
              Home
            </a>
            <a href="#features" className="hover:text-[#172B4D] dark:hover:text-white transition-colors">
              Features
            </a>
            <a href="#explore" className="hover:text-[#172B4D] dark:hover:text-white transition-colors">
              Explore Designs
            </a>
            <a href="#how-it-works" className="hover:text-[#172B4D] dark:hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#about" className="hover:text-[#172B4D] dark:hover:text-white transition-colors">
              About
            </a>
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle dark={dark} onToggle={onToggleTheme} />
            <Button variant="ghost" size="sm" onClick={() => onNavigate("login")}>
              Login
            </Button>
            <Button variant="outline" size="sm" onClick={() => onNavigate("register")}>
              Sign Up
            </Button>
            <Button variant="primary" size="sm" onClick={() => onNavigate("register")}>
              Get Started
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle dark={dark} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E30] px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-sm font-medium">
              <a href="#home" onClick={() => setMobileOpen(false)} className="py-1.5">Home</a>
              <a href="#features" onClick={() => setMobileOpen(false)} className="py-1.5">Features</a>
              <a href="#explore" onClick={() => setMobileOpen(false)} className="py-1.5">Explore Designs</a>
              <a href="#how-it-works" onClick={() => setMobileOpen(false)} className="py-1.5">How It Works</a>
              <a href="#about" onClick={() => setMobileOpen(false)} className="py-1.5">About</a>
            </div>
            <div className="pt-2 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => onNavigate("login")}>Login</Button>
              <Button variant="outline" size="sm" onClick={() => onNavigate("register")}>Sign Up</Button>
              <Button variant="primary" size="sm" onClick={() => onNavigate("register")}>Get Started</Button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden architectural-grid pt-14 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <Badge tone="accent" className="py-1 px-3">
                <Sparkles className="w-3.5 h-3.5" />
                Architectural SaaS · Plan Your Dream. Design Your Future.
              </Badge>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.08] text-[#172B4D] dark:text-white">
                Design Your Dream Home, Before You Build It.
              </h1>

              <p className="text-lg text-[#526B8A] dark:text-slate-300 leading-relaxed max-w-xl">
                Transform your plot dimensions and ideas into beautiful floor plans, realistic 3D
                visualizations and smarter construction estimates.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button variant="accent" size="lg" onClick={() => onNavigate("register")}>
                  Start Planning
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Explore Designs
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 dark:border-slate-800 max-w-lg">
                <div>
                  <div className="font-display text-2xl font-bold text-[#172B4D] dark:text-white">3 Variants</div>
                  <div className="text-xs text-[#788397] dark:text-slate-400">Per plot specification</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-[#172B4D] dark:text-white">2D + 3D</div>
                  <div className="text-xs text-[#788397] dark:text-slate-400">Synced live studio</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-[#299D72]">100% Local</div>
                  <div className="text-xs text-[#788397] dark:text-slate-400">Ollama-ready privacy</div>
                </div>
              </div>
            </motion.div>

            {/* Hero Composition: Photorealistic Render + Technical Architectural Blueprint Overlay */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl bg-white dark:bg-[#151E30]">
                <img
                  src="/images/hero-modern-house.png"
                  alt="Modern architectural residence rendering"
                  className="w-full h-[340px] sm:h-[420px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#172B4D]/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                  <div className="text-white">
                    <div className="text-xs uppercase tracking-wider text-[#E89B52] font-semibold">
                      40 × 60 ft · East-Facing
                    </div>
                    <div className="font-display text-lg font-bold">The Horizon Glass Pavilion</div>
                  </div>
                  <Badge tone="success" className="bg-white/95 dark:bg-[#151E30]/95">
                    Est. $192k · 94% Vastu
                  </Badge>
                </div>
              </div>

              {/* Floating Technical Floor-Plan Blueprint Preview Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="hidden sm:block absolute -bottom-8 -left-6 w-64 rounded-2xl bg-white dark:bg-[#151E30] border border-slate-200 dark:border-slate-700 shadow-xl p-3.5"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono-arch font-semibold text-[#172B4D] dark:text-slate-100 flex items-center gap-1">
                    <Ruler className="w-3.5 h-3.5 text-[#E89B52]" /> CAD PLAN 1:100
                  </span>
                  <span className="text-[10px] font-mono-arch text-[#299D72] font-semibold">30 × 40 ft</span>
                </div>
                <svg viewBox="0 0 180 120" className="w-full h-auto rounded-lg bg-[#F7F8FA] dark:bg-[#0D1422] border border-slate-200 dark:border-slate-800">
                  <rect x="10" y="10" width="76" height="48" fill="#E8F0FA" stroke="#172B4D" strokeWidth="2" />
                  <text x="48" y="37" textAnchor="middle" fontSize="8" fill="#172B4D" fontWeight="600">LIVING 14×12</text>
                  <rect x="86" y="10" width="84" height="48" fill="#FCEADE" stroke="#172B4D" strokeWidth="2" />
                  <text x="128" y="37" textAnchor="middle" fontSize="8" fill="#172B4D" fontWeight="600">KITCHEN 12×10</text>
                  <rect x="10" y="58" width="64" height="52" fill="#DFF2E8" stroke="#172B4D" strokeWidth="2" />
                  <text x="42" y="87" textAnchor="middle" fontSize="8" fill="#172B4D" fontWeight="600">MASTER 12×14</text>
                  <rect x="74" y="58" width="52" height="52" fill="#EAF5EE" stroke="#172B4D" strokeWidth="2" />
                  <text x="100" y="87" textAnchor="middle" fontSize="8" fill="#172B4D" fontWeight="600">BED 2</text>
                  <rect x="126" y="58" width="44" height="52" fill="#EDF2F7" stroke="#172B4D" strokeWidth="2" />
                  <text x="148" y="87" textAnchor="middle" fontSize="8" fill="#172B4D" fontWeight="600">BATH</text>
                  <path d="M 40 58 A 14 14 0 0 1 54 44" fill="none" stroke="#E89B52" strokeWidth="1.4" />
                </svg>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section id="features" className="py-20 bg-white dark:bg-[#111929] border-y border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <Badge tone="primary" className="mb-3">Platform Capabilities</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] dark:text-white">
              Everything required to go from raw land to build-ready clarity
            </h2>
            <p className="mt-3 text-[#526B8A] dark:text-slate-300">
              Built like precision architectural CAD software, wrapped in a calm experience anyone can master.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: i * 0.05 }}
                  whileHover={{ y: -4 }}
                >
                  <Card className="p-6 h-full transition-shadow hover:shadow-lg border-slate-200/90 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-xl bg-[#172B4D]/8 dark:bg-[#E89B52]/15 text-[#172B4D] dark:text-[#E89B52] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono-arch font-medium text-[#788397] dark:text-slate-400">
                        {feat.tag}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#172B4D] dark:text-white mb-2">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-[#788397] dark:text-slate-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Badge tone="accent" className="mb-3">4-Step Workflow</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] dark:text-white">
              How HomePlanner Works
            </h2>
            <p className="mt-3 text-[#526B8A] dark:text-slate-300">
              A structured architectural pipeline designed for homeowners, builders, and studio teams.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
              >
                <Card className="p-6 h-full relative">
                  <div className="font-mono-arch text-3xl font-bold text-[#E89B52]/85 mb-4">
                    {step.num}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#172B4D] dark:text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#788397] dark:text-slate-400 leading-relaxed">
                    {step.desc}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Design Inspiration Gallery */}
      <section id="explore" className="py-20 bg-white dark:bg-[#111929] border-t border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <Badge tone="primary" className="mb-3">Design Inspiration Gallery</Badge>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] dark:text-white">
                Explore Architectural Styles
              </h2>
              <p className="mt-2 text-[#526B8A] dark:text-slate-300 max-w-xl">
                Start from an established residential typology and customize every wall in our 2D & 3D Studio.
              </p>
            </div>
            <Button variant="outline" onClick={() => onNavigate("register")}>
              Create Custom Plan
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {designs.map((tpl) => (
              <motion.div key={tpl.id} whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                <Card className="overflow-hidden h-full flex flex-col">
                  <div className="relative h-52 overflow-hidden bg-slate-200 dark:bg-slate-800">
                    <img
                      src={tpl.thumbnail}
                      alt={tpl.category}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge tone="primary" className="bg-white/95 dark:bg-[#151E30]/95 shadow-sm">
                        {tpl.category}
                      </Badge>
                    </div>
                    <div className="absolute top-3 right-3">
                      <Badge tone="success" className="bg-white/95 dark:bg-[#151E30]/95 shadow-sm">
                        {tpl.vastu_score}% Vastu
                      </Badge>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono-arch text-[#788397] dark:text-slate-400 mb-1.5">
                        <span>Plot {tpl.plot_label}</span>
                        <span>{tpl.area_sqft.toLocaleString()} sq.ft</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
                        {tpl.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#788397] dark:text-slate-400 line-clamp-2">
                        {tpl.summary}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-medium text-[#526B8A] dark:text-slate-300">
                        {tpl.bedrooms} Beds · {tpl.bathrooms} Baths · {tpl.floors}F
                      </span>
                      <Button variant="primary" size="sm" onClick={() => onUseDesign(tpl)}>
                        Open in Studio
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About + CTA Banner */}
      <section id="about" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#172B4D] text-white p-8 sm:p-12 lg:p-14 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E89B52]">
                <ShieldCheck className="w-4 h-4" /> About HomePlanner
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                Private, Precision Architectural Planning Without Guesswork
              </h2>
              <p className="text-slate-300 leading-relaxed max-w-2xl">
                HomePlanner empowers homeowners and designers to test plot layouts, Vastu alignment,
                3D massing, interior finishes, and construction budgets before hiring contractors.
                Built for local-first privacy with optional local Ollama Qwen & Llama intelligence.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Button variant="accent" size="lg" onClick={() => onNavigate("register")}>
                Launch Studio Free
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
                onClick={() => onNavigate("login")}
              >
                Sign In to Projects
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1422] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div className="space-y-3">
              <BrandLogo showTagline />
              <p className="text-xs text-[#788397] dark:text-slate-400 leading-relaxed pt-1">
                Smart Home Planning & Architectural Design Platform for modern residences.
              </p>
            </div>
            <div>
              <h4 className="font-display font-semibold text-sm text-[#172B4D] dark:text-white mb-3">Platform</h4>
              <ul className="space-y-2 text-sm text-[#788397] dark:text-slate-400">
                <li><a href="#about" className="hover:text-[#172B4D] dark:hover:text-white">About HomePlanner</a></li>
                <li><a href="#features" className="hover:text-[#172B4D] dark:hover:text-white">Features</a></li>
                <li><a href="#explore" className="hover:text-[#172B4D] dark:hover:text-white">Explore Designs</a></li>
                <li><a href="#how-it-works" className="hover:text-[#172B4D] dark:hover:text-white">How It Works</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-semibold text-sm text-[#172B4D] dark:text-white mb-3">Legal & Contact</h4>
              <ul className="space-y-2 text-sm text-[#788397] dark:text-slate-400">
                <li><a href="#about" className="hover:text-[#172B4D] dark:hover:text-white">Contact: studio@homeplanner.io</a></li>
                <li><a href="#about" className="hover:text-[#172B4D] dark:hover:text-white">Privacy Policy</a></li>
                <li><a href="#about" className="hover:text-[#172B4D] dark:hover:text-white">Terms and Conditions</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-semibold text-sm text-[#172B4D] dark:text-white mb-3">Connect</h4>
              <div className="flex flex-wrap gap-2">
                {["LinkedIn", "Instagram", "YouTube", "GitHub"].map((social) => (
                  <a
                    key={social}
                    href="#about"
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#526B8A] dark:text-slate-300 hover:border-[#E89B52] hover:text-[#172B4D] dark:hover:text-white transition-colors"
                  >
                    {social}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#788397] dark:text-slate-500">
            <span>© {new Date().getFullYear()} HomePlanner Architectural Systems. All rights reserved.</span>
            <span>Local-First Architecture · PostgreSQL & FastAPI Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
