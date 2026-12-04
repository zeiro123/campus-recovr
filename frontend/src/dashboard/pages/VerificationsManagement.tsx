import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Spinner } from "flowbite-react";
import { FaCheck, FaIdCard, FaTimes } from "react-icons/fa";
import {
  useGetVerificationQueueQuery,
  useReviewVerificationMutation,
} from "../../redux/api/api";
import type { VerificationRequest } from "../../types/types";
import VerifiedBadge from "../../components/verification/VerifiedBadge";
import { getUserLocalStorage } from "../../auth/auth";
import { baseUrl as apiBase } from "../../redux/api/baseApi";
import { getErrorMessage } from "../../utils/getErrorMessage";

// The ID photo is behind an auth guarded route, so it is fetched as a blob
// rather than pointed at with an <img src>.
const Evidence = ({ id }: { id: string }) => {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let objectUrl = "";
    let cancelled = false;

    (async () => {
      try {
        const token = getUserLocalStorage();
        const res = await fetch(`${apiBase}/verification/${id}/evidence`, {
          headers: token ? { authorization: `Bearer ${token}` } : undefined,
        });
        if (!res.ok) throw new Error("no evidence");
        const blob = await res.blob();
        objectUrl = URL.createObjectURL(blob);
        if (!cancelled) setUrl(objectUrl);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  if (failed) {
    return (
      <div className="grid h-24 w-36 place-items-center rounded-lg border border-line bg-surface-2 text-[11px] text-ink-mute">
        No image
      </div>
    );
  }

  if (!url) {
    return (
      <div className="grid h-24 w-36 place-items-center rounded-lg border border-line bg-surface-2">
        <Spinner size="sm" className="text-accent" />
      </div>
    );
  }

  return (
    <a href={url} target="_blank" rel="noreferrer" title="Open full size">
      <img
        src={url}
        alt="Student ID submitted for verification"
        className="h-24 w-36 rounded-lg border border-line object-cover"
      />
    </a>
  );
};

const TABS = ["PENDING", "VERIFIED", "REJECTED"] as const;

const VerificationsManagement = () => {
  const [tab, setTab] = useState<(typeof TABS)[number]>("PENDING");
  const { data, isLoading } = useGetVerificationQueueQuery(tab);
  const [review, { isLoading: reviewing }] = useReviewVerificationMutation();

  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const rows: VerificationRequest[] = data?.data ?? [];

  const act = async (id: string, action: "approve" | "reject", note?: string) => {
    try {
      await review({ id, action, reason: note }).unwrap();
      toast.success(action === "approve" ? "Student verified" : "Request rejected");
      setRejecting(null);
      setReason("");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-line pb-4">
        <h1 className="text-[1.3rem] font-semibold tracking-[-0.02em] text-ink">
          Student verification
        </h1>
        <p className="mt-1 text-[13px] text-ink-dim">
          Check the submitted ID against the registration number and name.
        </p>
      </div>

      <div className="flex gap-1">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium capitalize transition-colors ${
              tab === t
                ? "bg-accent/[0.08] text-accent"
                : "text-ink-dim hover:bg-ink/5 hover:text-ink"
            }`}
          >
            {t.toLowerCase()}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid place-items-center py-16">
          <Spinner size="lg" className="text-accent" />
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="mx-auto mb-4 grid h-11 w-11 place-items-center rounded-lg bg-surface-3 text-ink-mute">
            <FaIdCard />
          </div>
          <p className="text-[14px] font-medium text-ink">
            Nothing {tab.toLowerCase()}
          </p>
          <p className="mt-1 text-[13px] text-ink-dim">
            Requests land here when a student submits their ID.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="divide-y divide-line">
            {rows.map((row) => (
              <div key={row.id} className="flex flex-col gap-4 p-4 lg:flex-row">
                <Evidence id={row.id} />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] font-semibold text-ink">
                      {row.fullName}
                    </p>
                    <VerifiedBadge status={row.status} />
                  </div>
                  <p className="mt-1 text-[12.5px] text-ink-mute">
                    {row.regNumberMasked}
                    {row.programme ? ` · ${row.programme}` : ""}
                  </p>
                  <p className="mt-0.5 text-[12px] text-ink-mute">
                    {row.user?.username || row.user?.email} · submitted{" "}
                    {row.createdAt
                      ? new Date(row.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "recently"}
                  </p>

                  {row.rejectionReason && (
                    <p className="mt-2 text-[12px] text-bad">
                      {row.rejectionReason}
                    </p>
                  )}

                  {rejecting === row.id && (
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <input
                        className="field py-1.5 text-[13px]"
                        placeholder="Reason (shown to the student)"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => act(row.id, "reject", reason)}
                        disabled={reviewing}
                        className="btn btn-danger btn-sm shrink-0"
                      >
                        Confirm reject
                      </button>
                    </div>
                  )}
                </div>

                {row.status === "PENDING" && (
                  <div className="flex shrink-0 items-start gap-2">
                    <button
                      type="button"
                      onClick={() => act(row.id, "approve")}
                      disabled={reviewing}
                      className="btn btn-primary btn-sm"
                    >
                      <FaCheck className="h-2.5 w-2.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejecting(row.id)}
                      disabled={reviewing}
                      className="btn btn-outline btn-sm"
                    >
                      <FaTimes className="h-2.5 w-2.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VerificationsManagement;
