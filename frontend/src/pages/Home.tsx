import React from "react";
import {
  Bell,
  User as UserIcon,
  Layout
} from "lucide-react";

/* ---------- App ---------- */

export default function Home() {
  return (
    <section className="relative pt-32 pb-24 overflow-hidden bg-slate-950 text-slate-50">
      
      {/* Background glow */}
      <div className="absolute -top-40 -left-40 w-[420px] h-[420px] bg-indigo-600/20 blur-[140px]" />
      <div className="absolute -bottom-40 -right-40 w-[420px] h-[420px] bg-purple-600/20 blur-[140px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">

        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1 rounded-full
          bg-indigo-500/10 border border-indigo-500/20
          text-indigo-400 text-sm font-medium mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          Real-time Collaboration
        </div>

        {/* Heading */}
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          Work together. <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
            Sync instantly.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="max-w-2xl mx-auto text-lg text-slate-400 mb-12 leading-relaxed">
          A modern collaborative task manager UI designed for fast-moving teams.
          Clean, focused, and beautifully minimal.
        </p>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-24">
          <button
            onClick={() => (window.location.href = "/register")}
            className="px-8 py-4 rounded-full text-lg font-medium
            bg-indigo-600 hover:bg-indigo-500 text-white
            shadow-lg shadow-indigo-600/30 transition"
          >
            Get Started
          </button>

          <button
            className="px-8 py-4 rounded-full text-lg font-medium
            bg-slate-800 hover:bg-slate-700 text-slate-200
            border border-slate-700 transition"
          >
            Learn More
          </button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
          {[
            {
              icon: <Layout className="text-indigo-400" />,
              title: "Clean Interface",
              desc: "Minimal design that keeps your focus on what matters."
            },
            {
              icon: <UserIcon className="text-blue-400" />,
              title: "Team Friendly",
              desc: "Designed for collaboration and shared workflows."
            },
            {
              icon: <Bell className="text-purple-400" />,
              title: "Stay Updated",
              desc: "Visual clarity and instant task awareness."
            }
          ].map((f, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-white/5 border border-white/10
              hover:bg-white/10 hover:border-white/20 transition"
            >
              <div
                className="w-12 h-12 rounded-lg bg-slate-900 border border-white/10
                flex items-center justify-center mb-4"
              >
                {f.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
              <p className="text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
