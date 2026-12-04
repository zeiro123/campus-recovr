import { FaCheckCircle, FaClock, FaShieldAlt } from "react-icons/fa";
import type { VerificationStatusT } from "../../types/types";

type Props = {
  status?: VerificationStatusT | null;
  size?: "sm" | "md";
  showUnverified?: boolean;
};

// The single place that renders a student's verification state.
const VerifiedBadge = ({ status, size = "sm", showUnverified = false }: Props) => {
  if (status === "VERIFIED") {
    return (
      <span
        className={`badge badge-ok ${size === "md" ? "px-2.5 py-1 text-[11px]" : ""}`}
        title="Student ID verified"
      >
        <FaCheckCircle className="h-2.5 w-2.5" />
        Verified student
      </span>
    );
  }

  if (status === "PENDING") {
    return (
      <span className="badge badge-warn" title="Verification under review">
        <FaClock className="h-2.5 w-2.5" />
        Under review
      </span>
    );
  }

  if (status === "REJECTED") {
    return (
      <span className="badge badge-danger" title="Verification was rejected">
        <FaShieldAlt className="h-2.5 w-2.5" />
        Not verified
      </span>
    );
  }

  if (!showUnverified) return null;

  return (
    <span className="badge badge-neutral">
      <FaShieldAlt className="h-2.5 w-2.5" />
      Not verified
    </span>
  );
};

export default VerifiedBadge;
