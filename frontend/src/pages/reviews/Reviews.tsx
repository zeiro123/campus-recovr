import { FaUser } from "react-icons/fa";
import StarRatings from "react-star-ratings";

interface Testimonial {
  rating: number;
  feedback: string;
  name: string;
  position: string;
}

const testimonials: Testimonial[] = [
  {
    rating: 5,
    feedback:
      "This platform saved me $20 — I found my lost ID in just a few days after listing it!",
    name: "Tinotenda Sithole",
    position: "Student, Faculty of Science",
  },
  {
    rating: 4.5,
    feedback:
      "I found a charger cable in the library and listed it here — the owner reached out the very same day.",
    name: "Tanaka Chigura",
    position: "Student, Faculty of Engineering",
  },
  {
    rating: 5,
    feedback:
      "This app is saving us a lot of money. Kudos to the guys who created it!",
    name: "Thomas Tavengwa",
    position: "Student, Faculty of Commerce",
  },
  {
    rating: 3.5,
    feedback:
      "Lost my student ID at the cafeteria and had it back before the week ended. Works like magic!",
    name: "Trinity Tauro",
    position: "Student, Faculty of Law",
  },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const ReviewCard = ({ testimonial }: { testimonial: Testimonial }) => (
  <figure className="card flex w-80 shrink-0 flex-col gap-4 p-5 sm:w-96">
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink/[0.06] text-[12px] font-semibold text-ink-dim">
        {initials(testimonial.name)}
      </div>
      <figcaption className="min-w-0">
        <p className="truncate text-[14px] font-semibold text-ink">
          {testimonial.name}
        </p>
        <p className="truncate text-[12px] text-ink-mute">
          {testimonial.position}
        </p>
      </figcaption>
    </div>

    <StarRatings
      rating={testimonial.rating}
      starDimension="15px"
      starSpacing="1px"
      starRatedColor="#1D4ED8"
      starEmptyColor="rgba(15,23,42,0.15)"
    />

    <blockquote className="text-[13.5px] leading-relaxed text-ink-dim">
      “{testimonial.feedback}”
    </blockquote>
  </figure>
);

const Reviews = () => {
  // Two copies back-to-back so the -50% translate loops seamlessly.
  const loop = [...testimonials, ...testimonials];

  return (
    <section className="py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="section-head">
          <span className="eyebrow">
            <FaUser className="h-3 w-3" />
            Testimonials
          </span>
          <h2 className="section-title">What UZ students say</h2>
          <p className="section-sub">
            Hear from the students who got their belongings back on Campus
            RecovR
          </p>
        </div>
      </div>

      {/* Sliding marquee — pauses on hover, edges fade into the canvas */}
      <div className="relative">
        <div className="marquee-paused overflow-hidden py-1">
          <div className="animate-marquee flex w-max gap-5 px-4">
            {loop.map((testimonial, i) => (
              <ReviewCard
                key={`${testimonial.name}-${i}`}
                testimonial={testimonial}
              />
            ))}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-canvas to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-canvas to-transparent"
        />
      </div>
    </section>
  );
};
export default Reviews;
