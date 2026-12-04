import express from "express";
import { userController } from "../modules/user/user.controllers";
import { authController } from "../auth/auth.controller";
import { itemcategoryController } from "../modules/itemCategory/itemcategory.controller";
import auth from "../midddlewares/auth";
import { foundItemController } from "../modules/foundItems/foundItem.controller";
import { claimsController } from "../modules/claim/claim.controller";
import { blocksController } from "../blocks/blocks.controller";
import { notificationsController } from "../notifications/notifications.controller";
import validateRequest from "../midddlewares/validate";
import { authLimiter } from "../midddlewares/rateLimit";
import { UserSchema } from "../modules/user/user.validate";
import { FoundItemCategorySchema } from "../modules/itemCategory/itemCategory.validate";
import { FoundItemSchema } from "../modules/foundItems/foundItems.validate";
import { ItemClaimSchema } from "../modules/claim/claim.validate";
import { lostItemController } from "../modules/lostItem/lost.controller";
import { utils } from "../utils/utils";
import { adminStats } from "../utils/adminStats";
import { aiSearchController } from "../modules/aiSearch/aiSearch.controller";
import { aiSearchValidation } from "../modules/aiSearch/aiSearch.validate";
import { recentActivity } from "../utils/recentActivity";
import { chatController } from "../chat/chat.controller";
import { uploadController, upload } from "../upload/upload.controller";
import { verificationController } from "../modules/verification/verification.controller";
import {
  evidenceUpload,
} from "../modules/verification/verification.upload";
import { VerificationSchema } from "../modules/verification/verification.validate";
import { marketplaceController } from "../modules/marketplace/marketplace.controller";
import { MarketplaceSchema } from "../modules/marketplace/marketplace.validate";
import requireVerified from "../midddlewares/requireVerified";

const router = express.Router();
////////////////////////////////////////////////// user //////////////////////////////////////////////
// user registraion
router.post(
  "/register",
  authLimiter,
  userController.registerUser
);

//get users
router.get(
  "/users",
  // auth(),
  userController.allUsers
);

// user login
router.post(
  "/login",
  authLimiter,
  validateRequest(UserSchema.userLoginSchema),
  authController.login
);

// social sign-in (Google / Facebook via Supabase Auth)
router.post("/auth/oauth", authLimiter, authController.oauthLogin);
///////////////////////////////////////////////////profile //////////////////////////////////////////////
// change password
router.post(
  "/change-password",
  auth(),
  validateRequest(UserSchema.changePasswordSchema),
  authController.newPasswords
);
// change email
router.post(
  "/change-email",
  auth(),
  validateRequest(UserSchema.changeEmailSchema),
  authController.changeEmail
);
// change username
router.post(
  "/change-username",
  auth(),
  validateRequest(UserSchema.changeUsernameSchema),
  authController.changeUsername
);
///////////////////////////////////////////////////found item//////////////////////////////////////////////
// category create
router.post(
  "/item-categories",
  validateRequest(FoundItemCategorySchema.createFoundItemCategory),
  auth(),
  itemcategoryController.createItemCategory
);

// category get
router.get(
  "/item-categories",
  itemcategoryController.getItemCategory
);

// category update
router.put(
  "/item-categories/:id",
  validateRequest(FoundItemCategorySchema.createFoundItemCategory),
  auth(),
  itemcategoryController.updateItemCategory
);

// category delete
router.delete(
  "/item-categories/:id",
  auth(),
  itemcategoryController.deleteItemCategory
);
// found item create
router.post("/found-items",
  validateRequest(FoundItemSchema.createFoundItem),
  auth(),
  foundItemController.createFoundItem
);
// found item get
router.get("/found-items", foundItemController.getFoundItem);
// single found item get
router.get("/found-item/:id", foundItemController.getSingleFoundItem);
///////////////////////////////////////////////////claim//////////////////////////////////////////////
// claim create
router.post(
  "/claims",
  validateRequest(ItemClaimSchema.createClaim),
  auth(),
  claimsController.createClaim
);

// claims get all
router.get("/claims", auth(), claimsController.getClaim);

// my claims get
router.get("/my/claims", auth(), claimsController.getMyClaim);

// claims update
router.put(
  "/claims/:claimId",
  validateRequest(ItemClaimSchema.updateClaim),
  auth(),
  claimsController.updateClaimStatus
);

// publisher opens a claim → mark viewed
router.put("/claims/:claimId/viewed", auth(), claimsController.viewClaim);
// publisher asks the claimant for more information
router.put("/claims/:claimId/request-info", auth(), claimsController.requestInfo);
// claimant adds more information
router.put("/claims/:claimId/update-info", auth(), claimsController.updateClaimInfo);
// claimant appeals a rejected claim
router.put("/claims/:claimId/appeal", auth(), claimsController.appealClaim);
// claims on the items I published (publisher inbox)
router.get("/my/items/claims", auth(), claimsController.getClaimsForMyItems);

// personal blocks (a blocked user cannot message you)
router.post("/blocks", auth(), blocksController.blockUser);
router.delete("/blocks/:userId", auth(), blocksController.unblockUser);
router.get("/blocks", auth(), blocksController.getBlockedUsers);

// notifications (claim + message + system alerts)
router.get("/my/notifications", auth(), notificationsController.getMyNotifications);
router.put("/notifications/:id/read", auth(), notificationsController.markRead);
router.put("/notifications/read-all", auth(), notificationsController.markAllRead);

// ── password reset + email verification (public token flows) ──────────
router.post("/forgot-password", authLimiter, authController.forgotPassword);
router.post("/reset-password", authLimiter, authController.resetPassword);
router.post("/verify-email", authController.verifyEmail);
router.post("/verify-email/resend", auth(), authController.sendVerificationEmail);

///////////////////////////////////////////////////lost item//////////////////////////////////////////////

// lost item mark as found
router.put("/found-lost", auth(), lostItemController.toggleFoundStatus);
// create lost item
router.post("/lostItem", auth(), lostItemController.createLostItem);
// get lost item
router.get("/lostItem", lostItemController.getLostItem);
// get single lost item
router.get("/lostItem/:id", lostItemController.getSingleLostItem);
// get my lost item
router.get("/my/lostItem",auth(), lostItemController.getMyLostItem);
// get my found item
router.get("/my/foundItem",auth(), foundItemController.getMyFoundItem);

// my lost item edit
router.put("/my/lostItem",auth(), lostItemController.editMyLostItem);
// my found item edit
router.put("/my/foundItem",auth(), foundItemController.editMyFoundItem);

// delete my lost item
router.delete("/my/lostItem/:id",auth(), lostItemController.deleteMyLostItem);
// delete my found item
router.delete("/my/foundItem/:id",auth(), foundItemController.deleteMyFoundItem);


// get stats for admin
router.get("/admin/stats",auth(), adminStats);

// block a user
router.put("/block/user/:id",auth(), userController.blockUser);

// change user role
router.put("/change-role/:id",auth(), userController.changeUserRole);

// soft delete user
router.delete("/delete-user/:id",auth(), userController.softDeleteUser);

// AI search
router.post(
  "/ai-search",
  validateRequest(aiSearchValidation.aiSearchSchema),
  aiSearchController.aiSearch
);

// recent activity (admin dashboard feed)
router.get("/recent-activity", auth(), recentActivity);

// image upload (multipart form field: "image")
router.post("/upload", auth(), upload.single("image"), uploadController.uploadImage);

// profile phone number (optional, used for the WhatsApp handoff)
router.put("/user/phone", auth(), userController.updatePhone);

// display name (social users can set an anonymous handle)
router.put("/user/name", auth(), userController.updateName);

//////////////////////////////////////////////////chat//////////////////////////////////////////////
// get (or create) a 1:1 conversation with a user
router.post("/chats", auth(), chatController.createChat);
// list my conversations (with last message + unread count)
router.get("/my/chats", auth(), chatController.getMyChats);
// messages of one conversation; supports ?after=<ISO> for polling
router.get("/chats/:id/messages", auth(), chatController.getChatMessages);
// send a message
router.post("/chats/:id/messages", auth(), chatController.sendMessage);
// edit a message (sender only)
router.patch(
  "/chats/:id/messages/:messageId",
  auth(),
  chatController.editMessage
);
// delete a message: ?scope=self (default) | everyone
router.delete(
  "/chats/:id/messages/:messageId",
  auth(),
  chatController.deleteMessage
);
// delete a conversation from the inbox
router.delete("/chats/:id", auth(), chatController.deleteChat);
// mark incoming messages read
router.put("/chats/:id/read", auth(), chatController.markChatRead);

//////////////////////////////////////////////////verified identity//////////////////////////////////////////////
// submit a student ID for review (multipart field: "evidence")
router.post(
  "/verification",
  auth(),
  evidenceUpload.single("evidence"),
  validateRequest(VerificationSchema.createVerificationSchema),
  verificationController.submit
);
// my verification status
router.get("/verification/me", auth(), verificationController.getMine);
// admin review queue
router.get("/verification", auth(), verificationController.adminList);
// admin only: stream the stored ID photo
router.get("/verification/:id/evidence", auth(), verificationController.evidence);
// admin only: approve or reject
router.put("/verification/:id/:action", auth(), verificationController.review);

//////////////////////////////////////////////////marketplace//////////////////////////////////////////////
// public browsing
router.get("/listings", marketplaceController.getListings);
router.get("/my/listings", auth(), marketplaceController.getMyListings);
router.get("/listings/:id", marketplaceController.getSingle);
// publishing requires a verified student
router.post(
  "/listings",
  auth(),
  requireVerified(),
  validateRequest(MarketplaceSchema.createListingSchema),
  marketplaceController.createListing
);
router.put(
  "/listings/:id",
  auth(),
  validateRequest(MarketplaceSchema.updateListingSchema),
  marketplaceController.updateListing
);
router.put(
  "/listings/:id/status",
  auth(),
  validateRequest(MarketplaceSchema.statusSchema),
  marketplaceController.setStatus
);
router.delete("/listings/:id", auth(), marketplaceController.remove);

export default router;
