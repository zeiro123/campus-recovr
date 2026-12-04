import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Spinner } from "flowbite-react";
import { FaCheckCircle, FaClock, FaIdCard, FaShieldAlt } from "react-icons/fa";
import {
  useGetMyVerificationQuery,
  useSubmitVerificationMutation,
} from "../../redux/api/api";
import VerifiedBadge from "../../components/verification/VerifiedBadge";
import { getErrorMessage } from "../../utils/getErrorMessage";

const Verify = () => {
  const { data, isLoading } = useGetMyVerificationQuery({});
  const [submit, { isLoading: submitting }] = useSubmitVerificationMutation();

  const verification = data?.data ?? null;

  const [regNumber, setRegNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [programme, setProgramme] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error("Attach a photo of your student ID.");
      return;
    }

    const form = new FormData();
    form.append("regNumber", regNumber);
    form.append("fullName", fullName);
    form.append("programme", programme);
    form.append("evidence", file);

    try {
      await submit(form).unwrap();
      toast.success("Submitted. We will review your student ID shortly.");
      setFile(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (isLoading) {
    return (
      <div className="page grid place-items-center py-24">
        <Spinner size="lg" className="text-accent" />
      </div>
    );
  }

  const isVerified = verification?.status === "VERIFIED";
  const isPending = verification?.status === "PENDING";

  return (
    <div className="page">
      <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="mb-8 border-b border-line pb-6">
          <span className="eyebrow">Identity</span>
          <h1 className="mt-2 text-[1.75rem] font-semibold tracking-[-0.02em] text-ink md:text-[2rem]">
            Student verification
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] text-ink-dim">
            One verified account per student. Verification unlocks selling on
            the marketplace and is shown next to your name wherever you trade.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Why it exists */}
          <div className="space-y-5">
            <div className="card p-6">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-mute">
                What it unlocks
              </h2>
              <ul className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-ink-dim">
                <li className="flex gap-3">
                  <FaCheckCircle className="mt-1 h-3 w-3 shrink-0 text-ok" />
                  Publishing items for sale on the marketplace.
                </li>
                <li className="flex gap-3">
                  <FaCheckCircle className="mt-1 h-3 w-3 shrink-0 text-ok" />
                  A verified badge on your listings, so buyers know you are a
                  real student.
                </li>
                <li className="flex gap-3">
                  <FaCheckCircle className="mt-1 h-3 w-3 shrink-0 text-ok" />
                  Claims on found items carry a confirmed name at handover.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-line bg-surface-2 p-5">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <FaShieldAlt className="h-3.5 w-3.5 text-ink-mute" />
                How your ID is handled
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-mute">
                The photo is stored privately and is only visible to the
                reviewer. We keep your registration number as a one way hash,
                not as text. You can ask for the photo to be deleted once the
                review is complete.
              </p>
            </div>
          </div>

          {/* Status or form */}
          <div>
            {isVerified ? (
              <div className="card p-6">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-ok/10 text-ok">
                    <FaCheckCircle />
                  </div>
                  <div>
                    <p className="text-[15px] font-semibold text-ink">
                      You are verified
                    </p>
                    <p className="text-[13px] text-ink-mute">
                      {verification?.fullName} ·{" "}
                      {verification?.regNumberMasked}
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link to="/market/sell" className="btn btn-brand">
                    Sell an item
                  </Link>
                  <Link to="/dashboard/myListings" className="btn btn-outline">
                    My listings
                  </Link>
                </div>
              </div>
            ) : isPending ? (
              <div className="card p-6">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-warn/10 text-warn">
                    <FaClock />
                  </div>
                  <div>
                    <p className="text-[15px] font-semibold text-ink">
                      Under review
                    </p>
                    <p className="text-[13px] text-ink-mute">
                      Submitted as {verification?.fullName}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-[13px] leading-relaxed text-ink-dim">
                  A reviewer is checking your student ID. This is done by hand,
                  so it can take a little while. You will see the badge appear
                  on your account once it clears.
                </p>
              </div>
            ) : (
              <div className="card p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h2 className="text-[15px] font-semibold text-ink">
                    Submit your student ID
                  </h2>
                  <VerifiedBadge status={verification?.status} showUnverified />
                </div>

                {verification?.status === "REJECTED" && (
                  <div className="mb-5 rounded-lg border border-bad/20 bg-bad/5 p-3 text-[12.5px] leading-relaxed text-bad">
                    {verification.rejectionReason ||
                      "That submission could not be confirmed. Please try again."}
                  </div>
                )}

                <form onSubmit={onSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="regNumber" className="field-label">
                      Registration number
                    </label>
                    <input
                      id="regNumber"
                      className="field"
                      placeholder="R249831A"
                      value={regNumber}
                      onChange={(e) => setRegNumber(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="fullName" className="field-label">
                      Full name as printed on the card
                    </label>
                    <input
                      id="fullName"
                      className="field"
                      placeholder="Tanaka Chigura"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="programme" className="field-label">
                      Programme (optional)
                    </label>
                    <input
                      id="programme"
                      className="field"
                      placeholder="BSc Software Engineering"
                      value={programme}
                      onChange={(e) => setProgramme(e.target.value)}
                    />
                  </div>

                  <div>
                    <label htmlFor="evidence" className="field-label">
                      Photo of your student ID
                    </label>
                    <input
                      id="evidence"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="field cursor-pointer file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-accent-ink"
                    />
                    <p className="mt-1.5 text-[12px] text-ink-mute">
                      PNG, JPEG or WebP. Make sure the registration number and
                      your photo are readable.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-full"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Spinner size="sm" className="text-canvas" />
                        Submitting
                      </>
                    ) : (
                      <>
                        <FaIdCard className="h-3 w-3" />
                        Submit for review
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Verify;
