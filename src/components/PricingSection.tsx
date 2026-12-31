import type { FC } from "react";
import { Check } from "lucide-react";
import { FREE_MODE } from "../lib/config";

const TIERS = [
  {
    name: "Budget-friendly", price: "₹0–₹200", summary: "To get started",
    points: ["Quick doubt-clearing sessions", "Guidance from junior mentors", "Great for first-time users"],
  },
  {
    name: "Recommended", price: "₹200–₹500", summary: "In-depth guidance from experienced seniors", popular: true,
    points: ["Detailed exam strategy sessions", "Access to top-rated mentors", "Available across all exam categories"],
  },
  {
    name: "Premium", price: "₹500–₹1,000", summary: "Longer sessions with experienced people",
    points: ["Longer, in-depth sessions", "Highly experienced professionals", "Priority scheduling with top mentors"],
  },
];

const PricingSection: FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => (
  <section id="pricing" className="band bg-card">
    <div className="band-inner text-center">
      <p className="label">Pricing</p>
      <h2 className="display-2 mt-3">{FREE_MODE ? "Completely free for students" : "Pay for the session, nothing else"}</h2>
      <p className="text-brand-gradient mt-2 font-display text-[clamp(1.4rem,2.5vw,1.8rem)] font-extrabold">
        {FREE_MODE ? "₹0 to find, message and book mentors" : "₹0 to browse and send a request"}
      </p>
      <p className="lead mx-auto mt-3 max-w-xl">
        {FREE_MODE ? "No subscriptions, no hidden fees and no payments." : "No subscriptions and no hidden fees. Mentors set their own rates, and many offer a free first session."}
      </p>
      <div className="mx-auto mt-12 grid max-w-sm gap-6 text-left lg:max-w-[960px] lg:grid-cols-3">
        {TIERS.map((tier) => (
          <div key={tier.name} className={`relative rounded-[28px] border-2 px-7 py-9 ${tier.popular ? "border-primary bg-gradient-to-b from-primary/10 to-card" : "border-line bg-background"}`}>
            {tier.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-4 py-1 text-xs font-bold text-on-primary">Most popular</span>}
            <h3 className="font-bold">{tier.name}</h3>
            <p className="mt-2 whitespace-nowrap font-display text-[1.7rem] font-extrabold tracking-[-0.02em] text-primary">
              {FREE_MODE ? <>Free <s className="ml-1 text-base text-muted">{tier.price}</s></> : tier.price}
            </p>
            <p className="text-sm text-muted">{FREE_MODE ? "for every session" : "per session"}</p>
            <p className="mt-5 text-sm font-semibold">{tier.summary}</p>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              {tier.points.map((point) => <li key={point} className="flex gap-2"><Check size={18} strokeWidth={2.5} aria-hidden="true" className="mt-px shrink-0 text-primary" />{point}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <button onClick={() => setActiveTab("find-mentor")} className="btn-brand mt-10">Compare mentors</button>
    </div>
  </section>
);

export default PricingSection;
