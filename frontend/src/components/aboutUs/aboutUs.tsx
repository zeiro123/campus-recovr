import { FaSearch, FaHandshake, FaShieldAlt } from "react-icons/fa";

const PRINCIPLES = [
  {
    icon: <FaSearch />,
    title: "Search that actually finds things",
    body: "Filter by category, location and date, or describe the item in plain language and let AI rank the closest matches.",
  },
  {
    icon: <FaHandshake />,
    title: "A community that returns things",
    body: "Every report comes from a student or staff member on campus. Found something? Listing it takes under a minute.",
  },
  {
    icon: <FaShieldAlt />,
    title: "Claims verified, privacy kept",
    body: "Ownership is confirmed before handover, and no personal details are published alongside an item.",
  },
];

const AboutUs = () => {
  return (
    <section id="aboutUs" className="py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div>
            <span className="eyebrow">Who we are</span>
            <h2 className="mt-3 text-[1.6rem] font-semibold leading-[1.2] tracking-[-0.02em] text-ink md:text-[1.9rem]">
              A lost student ID should not cost you $20
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink-dim">
              Campus RecovR keeps lost property moving back to its owner. We
              connect what gets handed in with what gets reported missing, so
              the next misplaced phone, laptop or set of keys has somewhere to
              go.
            </p>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-mute">
              It is free to use, run for the University of Zimbabwe community,
              and built so that reporting an item takes less time than walking
              to the security desk.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-surface p-2">
            <div className="divide-y divide-line">
              {PRINCIPLES.map((item) => (
                <div key={item.title} className="flex gap-4 p-5">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent/[0.08] text-[15px] text-accent">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[14px] font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-dim">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default AboutUs;
