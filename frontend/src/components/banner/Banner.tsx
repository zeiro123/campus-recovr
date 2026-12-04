import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaBoxOpen,
  FaHandHoldingHeart,
  FaListAlt,
  FaPlusCircle,
  FaSearch,
} from "react-icons/fa";

const STEPS = [
  {
    title: "Report it",
    body: "Log the item with a photo, the place and the date.",
  },
  {
    title: "Find a match",
    body: "Browse the listings or let AI search rank likely matches.",
  },
  {
    title: "Claim and collect",
    body: "Send a claim, verify the details, arrange the handover.",
  },
];

const Banner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      badge: "Lost something? Report here!",
      title: "Welcome to Campus RecovR",
      highlight: "Campus RecovR",
      description:
        "Campus RecovR is your reliable partner in handling lost items at the University of Zimbabwe. Whether you've misplaced your student ID, phone or laptop — or found something left behind — we're here to help you reunite with what matters.",
      primaryButton: {
        text: "Report a Lost Item",
        href: "/reportlostItem",
        icon: <FaPlusCircle />,
      },
      secondaryButton: {
        text: "Report a Found Item",
        href: "/reportFoundItem",
        icon: <FaHandHoldingHeart />,
      },
    },
    {
      badge: "Found something? Help others!",
      title: "Help Reunite Items with Their Owners",
      highlight: "Reunite Items",
      description:
        "Join our community of helpful citizens. By reporting found items, you're making a difference in someone's day. Every item reported brings us closer to a more connected community.",
      primaryButton: {
        text: "Report Found Item",
        href: "/reportFoundItem",
        icon: <FaHandHoldingHeart />,
      },
      secondaryButton: {
        text: "Browse Lost Items",
        href: "/lostItems",
        icon: <FaListAlt />,
      },
    },
    {
      badge: "Need help? We're here!",
      title: "Track Your Items & Claims",
      highlight: "Items & Claims",
      description:
        "Stay updated on your lost item reports and claim requests. Our advanced tracking system ensures you never miss an update when your belongings are found.",
      primaryButton: {
        text: "View My Found Items",
        href: "/dashboard/myFoundItems",
        icon: <FaBoxOpen />,
      },
      secondaryButton: {
        text: "Browse Found Items",
        href: "/foundItems",
        icon: <FaSearch />,
      },
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(timer);
  }, [slides.length]);

  const handleDotClick = (index: number) => {
    setCurrentSlide(index);
  };

  const currentSlideData = slides[currentSlide];

  // Split the headline so the key phrase can carry the accent colour
  const highlightIndex = currentSlideData.title.indexOf(
    currentSlideData.highlight
  );

  return (
    <section className="relative overflow-hidden border-b border-line bg-surface">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-20">
        <div key={currentSlide} className="animate-fade-up">
          <span className="eyebrow">University of Zimbabwe</span>

          {/* Headline */}
          <h1 className="mt-4 text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[2.6rem] lg:text-[3.1rem]">
            {highlightIndex >= 0 ? (
              <>
                {currentSlideData.title.slice(0, highlightIndex)}
                <span className="text-accent">
                  {currentSlideData.highlight}
                </span>
                {currentSlideData.title.slice(
                  highlightIndex + currentSlideData.highlight.length
                )}
              </>
            ) : (
              currentSlideData.title
            )}
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-dim lg:text-base">
            {currentSlideData.description}
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link
              to={currentSlideData.primaryButton.href}
              className="btn btn-brand btn-lg"
            >
              {currentSlideData.primaryButton.text}
            </Link>
            <Link
              to={currentSlideData.secondaryButton.href}
              className="btn btn-outline btn-lg"
            >
              {currentSlideData.secondaryButton.text}
            </Link>
          </div>

          {/* Carousel indicators */}
          <div className="mt-9 flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {slides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleDotClick(index)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    index === currentSlide
                      ? "w-7 bg-accent"
                      : "w-3 bg-ink/15 hover:bg-ink/30"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === currentSlide ? "true" : undefined}
                />
              ))}
            </div>
            <span className="text-[12px] font-medium tabular-nums text-ink-mute">
              {currentSlide + 1} of {slides.length}
            </span>
          </div>
        </div>

        {/* How it works — quiet supporting panel, no invented numbers */}
        <div className="relative hidden lg:block">
          <div className="rounded-xl border border-line bg-surface-2 p-6">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-mute">
                How it works
              </p>
            </div>
            <ol className="mt-5 space-y-6">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-3.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line-strong bg-surface text-[11px] font-semibold text-ink">
                    {i + 1}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-[13.5px] font-semibold text-ink">
                      {step.title}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-dim">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 border-t border-line pt-4 text-[12.5px] leading-relaxed text-ink-mute">
              Free to use, and no personal details are required to browse.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;
