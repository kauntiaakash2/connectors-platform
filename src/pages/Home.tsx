import React, { useState } from "react";
import { ArrowRight, BadgeCheck, BellOff, BookOpen, ChevronDown, CircleCheck, MessageSquare, Plus, ShieldCheck, Star, UsersRound, Video } from "lucide-react";
import { FeaturedMentors, MentorPhoto, mentorPlace, useFeaturedMentors, type FeaturedMentor } from "../components/FeaturedMentors";
import { Footer } from "../components/Footer";
import PricingSection from "../components/PricingSection";
import { QuestionForm } from "../components/QuestionForm";
import { FAQ_DATA } from "../lib/faqData";
import { FREE_MODE } from "../lib/config";
import { toTitleCase } from "../lib/formatters";

interface HomeProps {
  setActiveTab: (tab: string) => void;
}

const FIELDS = ["JEE", "NEET", "CUET", "CAT", "UPSC", "CLAT", "CA"];

const REASONS = [
  { icon: CircleCheck, title: "Verified by real people", text: "Our team reads each application and the proof behind it before a profile goes live. No bots, no fake profiles." },
  { icon: UsersRound, title: "One-on-one, not one-to-many", text: "No crowded lectures and no generic advice. A private conversation with someone who understands your situation." },
  { icon: ShieldCheck, title: "Try before you commit", text: "Read profiles, send a request and chat first. Many mentors offer a free first session, so you can find out if they fit." },
];

const FEATURES = [
  { icon: Video, title: "Live 1-on-1 sessions", text: "Video calls with your mentor for doubts, exam strategy and honest answers. You agree on a time that works for both of you." },
  { icon: MessageSquare, title: "Chat before you meet", text: "Tell your mentor what you need as soon as they accept, so the call starts with your question." },
  { icon: BookOpen, title: "Resource Library", text: "Session recordings and videos picked by our team. Free to watch, whenever you like." },
];

const PATHS = {
  student: {
    label: "I'm a student", action: "Find a mentor", tab: "find-mentor",
    steps: [
      { title: "Choose", text: "Look through mentors and pick someone who has done what you're aiming for." },
      { title: "Agree on a time", text: "Send a request, say what you need and settle on a time that works for both of you." },
      { title: "Meet", text: "Join from your dashboard and ask the things you couldn't find anywhere else." },
      { title: "Leave a rating", text: "Tell us how it went. Your rating helps the next student choose." },
    ],
  },
  mentor: {
    label: "I'm a mentor", action: "Apply as a mentor", tab: "become-mentor",
    steps: [
      { title: "Apply", text: "Tell us about your background and add proof of what you've done." },
      { title: "Get reviewed", text: "Our team checks your application and emails you the result." },
      { title: "Accept requests", text: "See who is asking and why, then take the ones you can help with." },
      { title: "Start helping", text: "Meet the student, share what worked for you and build your rating." },
    ],
  },
};

const PROMISES = [
  { icon: CircleCheck, title: "Checked by people, not bots", text: "A profile goes live only after a person on our team has read the proof behind it." },
  { icon: BellOff, title: "No cold calls", text: "You talk to your mentor in our chat before you meet. You decide who hears from you." },
  { icon: ShieldCheck, title: "Safe to speak up", text: "If something feels wrong, report it. We can restrict or remove an account." },
];

// "Is Connectors free?" says everything is free, so it only belongs next to free pricing
const HOME_FAQ = FAQ_DATA.filter((item) => FREE_MODE || item.question !== "Is Connectors free?");

const Heading: React.FC<{ label: string; title: string; text?: string; centered?: boolean }> = ({ label, title, text, centered }) => (
  <div className={centered ? "text-center" : ""}>
    <p className="label">{label}</p>
    <h2 className="display-2 mt-3">{title}</h2>
    {text && <p className={`lead mt-4 max-w-xl ${centered ? "mx-auto" : ""}`}>{text}</p>}
  </div>
);

/** One of our real mentors, as the picture of the opening screen. */
const HeroMentor: React.FC<{ mentor: FeaturedMentor; onOpen: () => void }> = ({ mentor, onOpen }) => {
  const tags = [...new Set([mentor.exam_category, ...(mentor.areas_of_expertise || [])])].filter(Boolean).slice(0, 3);
  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      <button onClick={onOpen} className="tile block w-full p-6 pb-9 pt-8 text-left shadow-[0_20px_60px_rgba(6,78,59,0.14)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
        <span className="flex items-center gap-4">
          <MentorPhoto mentor={mentor} className="h-16 w-16 rounded-full text-lg" />
          <span className="min-w-0">
            <span className="block font-display text-lg font-bold">{toTitleCase(mentor.full_name)}</span>
            <span className="block text-sm text-muted">{mentorPlace(mentor)}</span>
          </span>
        </span>
        <span className="mt-5 flex flex-wrap gap-2">
          {tags.map((tag) => <span key={tag} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{tag}</span>)}
        </span>
        <span className="mt-5 flex items-center gap-2 text-sm text-muted">
          {mentor.rating ? <><Star size={16} aria-hidden="true" className="fill-current text-primary" /><strong className="text-primary">{Number(mentor.rating).toFixed(1)}</strong><span className="sr-only">out of 5</span></> : null}
          <span className="flex items-center gap-1 font-semibold text-primary">View profile <ArrowRight size={14} aria-hidden="true" /></span>
        </span>
      </button>
      <span className="absolute -top-4 right-2 flex items-center gap-1.5 rounded-[12px] border border-line bg-card px-4 py-2.5 text-[0.8rem] font-semibold text-primary shadow-lg sm:-right-3"><BadgeCheck size={16} aria-hidden="true" /> Verified mentor</span>
      <span className="absolute -bottom-5 left-2 rounded-[12px] bg-primary px-4 py-3 text-[0.8rem] font-semibold text-on-primary shadow-lg sm:-left-3">{FREE_MODE ? "Free for students" : "Free to browse"}</span>
    </div>
  );
};

export const Home: React.FC<HomeProps> = ({ setActiveTab }) => {
  const [side, setSide] = useState<keyof typeof PATHS>("student");
  const path = PATHS[side];
  const { mentors, total } = useFeaturedMentors();
  const stats = [
    total > 0 ? [String(total), total === 1 ? "Verified mentor" : "Verified mentors"] : ["1:1", "Private sessions"],
    [String(FIELDS.length), "Exam categories"],
    FREE_MODE ? ["Free", "For students"] : ["₹0", "To browse and ask"],
  ];

  return (
    <main className="overflow-x-clip text-fg">
      {/* Opening */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#ecfdf5] via-white to-[#d1fae5] px-6 pb-20 pt-14 dark:from-[#0f2a1f] dark:via-[#0a1f17] dark:to-[#064e3b] lg:pb-28 lg:pt-20">
        <span aria-hidden="true" className="absolute -right-24 -top-24 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14),transparent_70%)]" />
        <span aria-hidden="true" className="absolute -bottom-16 -left-16 h-[300px] w-[300px] rounded-full bg-[radial-gradient(circle,rgba(132,204,22,0.14),transparent_70%)]" />
        <div className="band-inner relative grid items-center gap-16 lg:grid-cols-2">
          <div className={mentors.length ? "" : "lg:col-span-2"}>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-[0.8rem] font-semibold text-primary"><CircleCheck size={15} strokeWidth={2.5} aria-hidden="true" /> Every mentor is checked by our team</p>
            <h1 className="display-1 mt-5"><span className="block">Real mentors.</span> <span className="text-brand-gradient block pb-1">Real guidance.</span> <span className="block">No guesswork.</span></h1>
            <p className="lead mt-5 max-w-[480px] text-[1.15rem]">Connect one-on-one with verified college students and graduates who've been exactly where you are, for JEE, NEET, CUET and more.</p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <button onClick={() => setActiveTab("find-mentor")} className="btn-brand">Find a mentor <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" /></button>
              <button onClick={() => setActiveTab("become-mentor")} className="btn-line">Become a mentor</button>
            </div>
            <dl className="mt-10 flex gap-6 sm:gap-8">
              {stats.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse justify-end">
                  <dt className="text-[0.8rem] font-medium text-muted">{label}</dt>
                  <dd className="font-display text-[1.8rem] font-extrabold leading-tight text-primary">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {mentors[0] && <HeroMentor mentor={mentors[0]} onOpen={() => setActiveTab(`mentor-profile/${mentors[0].id}`)} />}
        </div>
      </section>

      {/* Exams */}
      <section className="dark bg-ink px-6 py-12 text-center">
        <p className="label">Mentors for the path you're on</p>
        <ul className="mt-6 flex flex-wrap justify-center gap-3">
          {FIELDS.map((field) => <li key={field} className="rounded-full border border-primary/20 bg-primary/10 px-6 py-2.5 font-display text-[0.95rem] font-bold text-[#6ee7b7]">{field}</li>)}
        </ul>
      </section>

      {/* Why */}
      <section className="band bg-card">
        <div className="band-inner">
          <Heading label="Why Connectors" title="Not algorithms. Real people who've done what you're doing." text="Our mentors have been through the same exams, the same pressure and the same doubts you're facing right now." />
          <ul className="mt-12 grid gap-6 lg:grid-cols-3">
            {REASONS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-[20px] border border-line bg-background px-7 py-9">
                <span className="flex h-14 w-14 items-center justify-center rounded-[14px] bg-primary/10 text-primary"><Icon size={28} aria-hidden="true" /></span>
                <h3 className="mt-5 text-[1.15rem] font-bold">{title}</h3>
                <p className="mt-2.5 text-[0.95rem] leading-[1.7] text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What you get */}
      <section className="dark band relative overflow-hidden bg-gradient-to-b from-[#065f46] to-[#064e3b] text-fg">
        <span aria-hidden="true" className="absolute right-0 top-0 h-[400px] w-[400px] rounded-full bg-[radial-gradient(circle,rgba(163,230,53,0.1),transparent_70%)]" />
        <div className="band-inner relative">
          <Heading label="On Connectors" title="Built around real conversations" text="What you need to get the right guidance, from live video sessions to recordings you can watch any time." />
          <ul className="mt-12 grid gap-6 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-[20px] border border-white/10 bg-white/[0.06] px-7 py-9">
                <span className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-primary/20 text-[#6ee7b7]"><Icon size={24} aria-hidden="true" /></span>
                <h3 className="mt-5 text-[1.1rem] font-bold">{title}</h3>
                <p className="mt-2.5 text-[0.95rem] leading-[1.7] text-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FeaturedMentors mentors={mentors.slice(1).length ? mentors.slice(1) : mentors} setActiveTab={setActiveTab} />

      {/* How it works */}
      <section id="how-it-works" className="band bg-card">
        <div className="band-inner">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <Heading label="How it works" title="Four steps, whichever side you're on" />
            <div role="group" aria-label="Show the steps for" className="inline-flex shrink-0 rounded-[12px] bg-raised p-1">
              {(Object.keys(PATHS) as (keyof typeof PATHS)[]).map((key) => (
                <button key={key} aria-pressed={side === key} onClick={() => setSide(key)} className={`rounded-[9px] px-5 py-2.5 text-sm font-bold ${side === key ? "bg-primary text-on-primary" : "text-muted hover:text-fg"}`}>{PATHS[key].label}</button>
              ))}
            </div>
          </div>
          <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {path.steps.map((step, i) => (
              <li key={step.title}>
                <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-primary/10 font-display text-lg font-extrabold text-primary">{i + 1}</span>
                <h3 className="mt-4 text-[1.1rem] font-bold">{step.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-[1.7] text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
          <button onClick={() => setActiveTab(path.tab)} className="btn-brand mt-12">{path.action}</button>
        </div>
      </section>

      <PricingSection setActiveTab={setActiveTab} />

      {/* Promise */}
      <section className="band bg-[#ecfdf5] dark:bg-background">
        <div className="band-inner grid items-center gap-14 lg:grid-cols-2">
          <div>
            <Heading label="Our promise" title="Good advice starts with trust" text="So you can focus on what matters: finding the right mentor and getting real guidance." />
            <ul className="mt-8 space-y-5">
              {PROMISES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#a7f3d0] text-[#047857]"><Icon size={22} aria-hidden="true" /></span>
                  <div>
                    <h3 className="font-bold">{title}</h3>
                    <p className="mt-1 text-[0.95rem] leading-relaxed text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div aria-hidden="true" className="relative mx-auto hidden aspect-square w-full max-w-[380px] items-center justify-center overflow-hidden rounded-[28px] bg-gradient-to-br from-[#a7f3d0] via-[#6ee7b7] to-[#34d399] lg:flex">
            <span className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-white/20 blur-2xl" />
            <ShieldCheck size={170} strokeWidth={1} className="text-white/70" />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="band bg-card">
        <div className="mx-auto max-w-[760px]">
          <Heading centered label="FAQ" title="Good to know before you start" />
          <div className="mt-12 space-y-3">
            {HOME_FAQ.map((item) => (
              <details key={item.id} className="group rounded-[12px] border border-line bg-background">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-[12px] px-6 py-[18px] font-semibold hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <Plus size={20} strokeWidth={2.5} aria-hidden="true" className="shrink-0 text-primary transition-transform group-open:rotate-45 motion-reduce:transition-none" />
                </summary>
                <p className="px-6 pb-5 text-[0.95rem] leading-[1.7] text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Question */}
      <section className="dark band bg-gradient-to-b from-[#0a1f17] to-[#0f2a1f] text-fg">
        <div className="mx-auto max-w-[680px]">
          <Heading centered label="Ask us" title="Not sure who to talk to?" text="Tell us where you are and where you want to get to. We'll read it and write back." />
          <QuestionForm className="mt-9" icon={<ChevronDown size={18} aria-hidden="true" />} />
        </div>
      </section>

      {/* Become a mentor */}
      <section className="band relative overflow-hidden bg-gradient-to-br from-[#d1fae5] via-[#a7f3d0] to-[#d1fae5] text-center text-[#064e3b]">
        <div className="mx-auto max-w-[680px]">
          <h2 className="display-2">Someone is standing where you stood. Show them the way.</h2>
          <p className="mt-4 text-[1.05rem] leading-[1.7] text-[#065f46]">You've cleared the exam, earned the seat and done the hard work. Now you can help the next batch get there too, and earn while you do it.</p>
          <button onClick={() => setActiveTab("become-mentor")} className="btn-brand mt-8 !bg-[#065f46] !text-white">Become a mentor <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" /></button>
        </div>
      </section>

      <Footer setActiveTab={setActiveTab} />
    </main>
  );
};
