export type lostItem = {
  id: string;
  img: string;
  userId: string;
  categoryId: string;
  lostItemName: string;
  description: string;
  date: string;
  location: string;
  createdAt: Date;
  isFound: boolean;
  updatedAt: Date;
};

export type modals = {
  message: string;
  status: boolean;
};

export type decodedUser = {
  role: Role;
  id: string;
  email: string;
  name?: string;
  username?: string;
  userImg?: string;
  phone?: string;
  provider?: string;
  iat?: number;
  exp?: number;
};

export type Role = "ADMIN" | "USER";

export type ItemCategory = { id: string; name: string };

export type FoundItem = {
  id: string;
  img?: string;
  foundItemName: string;
  description?: string;
  location?: string;
  date?: string;
  createdAt?: string;
  isClaimed?: boolean;
  category?: ItemCategory | null;
  user?: { username?: string };
};

export type LostItem = {
  id: string;
  img?: string;
  lostItemName: string;
  description?: string;
  location?: string;
  date?: string;
  createdAt?: string;
  isFound?: boolean;
  category?: ItemCategory | null;
  user?: { username?: string };
};

export type Claim = {
  id: string;
  status: string;
  createdAt?: string;
  lostDate?: string;
  distinguishingFeatures?: string;
  foundItem?: FoundItem;
};

export type RecentActivity = {
  id: string;
  type: string;
  title: string;
  description?: string;
  timestamp?: string;
  time?: string;
};

// ── verified student identity ────────────────────────────────────────
export type VerificationStatusT = "PENDING" | "VERIFIED" | "REJECTED";

export type MyVerification = {
  id: string;
  status: VerificationStatusT;
  method: string;
  regNumberMasked: string;
  fullName: string;
  programme?: string;
  rejectionReason?: string | null;
  createdAt?: string;
  reviewedAt?: string | null;
};

export type VerificationRequest = {
  id: string;
  status: VerificationStatusT;
  method: string;
  regNumberMasked: string;
  fullName: string;
  programme?: string;
  createdAt?: string;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  user?: { id: string; username: string; email: string; role: string };
};

// ── marketplace ──────────────────────────────────────────────────────
export type ListingCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";
export type ListingStatusT = "ACTIVE" | "RESERVED" | "SOLD" | "WITHDRAWN";

export type ListingSeller = {
  id: string;
  username?: string;
  name?: string;
  userImg?: string;
  verification?: { status: VerificationStatusT; programme?: string } | null;
};

export type Listing = {
  id: string;
  sellerId?: string;
  title: string;
  description?: string;
  priceCents: number;
  currency: string;
  condition: ListingCondition;
  img?: string;
  location?: string;
  status: ListingStatusT;
  views?: number;
  createdAt?: string;
  category?: ItemCategory | null;
  seller?: ListingSeller;
};