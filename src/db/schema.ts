import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  username: text('username').notNull(),
  role: text('role').notNull().default('user'),
  balance: doublePrecision('balance').notNull().default(0),
  bonusBalance: doublePrecision('bonus_balance').notNull().default(0),
  totalWon: doublePrecision('total_won').notNull().default(0),
  totalBet: doublePrecision('total_bet').notNull().default(0),
  vipPoints: integer('vip_points').notNull().default(0),
  vipTier: text('vip_tier').notNull().default('ব্রোঞ্জ'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const depositRequests = pgTable('deposit_requests', {
  id: serial('id').primaryKey(),
  requestCode: text('request_code').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  userUid: text('user_uid').notNull(),
  userEmail: text('user_email').notNull(),
  username: text('username').notNull(),
  method: text('method').notNull().default('bkash'),
  amount: doublePrecision('amount').notNull(),
  senderNumber: text('sender_number').notNull().default(''),
  trxId: text('trx_id').notNull().unique(),
  screenshotUrl: text('screenshot_url').notNull().default(''),
  approveTokenHash: text('approve_token_hash'),
  rejectTokenHash: text('reject_token_hash'),
  tokenExpiresAt: timestamp('token_expires_at'),
  tokenUsedAt: timestamp('token_used_at'),
  status: text('status').notNull().default('pending'),
  reviewedBy: text('reviewed_by'),
  rejectionReason: text('rejection_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  reviewedAt: timestamp('reviewed_at'),
});

export const walletTransactions = pgTable('wallet_transactions', {
  id: serial('id').primaryKey(),
  transactionId: text('transaction_id').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  userUid: text('user_uid').notNull(),
  depositId: text('deposit_id').notNull(),
  amount: doublePrecision('amount').notNull(),
  type: text('type').notNull().default('deposit'),
  paymentMethod: text('payment_method').notNull(),
  approvedBy: text('approved_by').notNull(),
  status: text('status').notNull().default('approved'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const withdrawalRequests = pgTable('withdrawal_requests', {
  id: serial('id').primaryKey(),
  requestCode: text('request_code').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  userUid: text('user_uid').notNull(),
  userEmail: text('user_email').notNull(),
  username: text('username').notNull(),
  method: text('method').notNull(),
  amount: doublePrecision('amount').notNull(),
  accountNumber: text('account_number').notNull(),
  status: text('status').notNull().default('pending'),
  processedBy: text('processed_by'),
  rejectionReason: text('rejection_reason'),
  approveTokenHash: text('approve_token_hash'),
  rejectTokenHash: text('reject_token_hash'),
  tokenExpiresAt: timestamp('token_expires_at'),
  tokenUsedAt: timestamp('token_used_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  processedAt: timestamp('processed_at'),
});

export const adminAuditLogs = pgTable('admin_audit_logs', {
  id: serial('id').primaryKey(),
  adminUid: text('admin_uid').notNull(),
  adminEmail: text('admin_email').notNull(),
  action: text('action').notNull(),
  targetRequestId: integer('target_request_id').notNull(),
  targetUserUid: text('target_user_uid').notNull(),
  amount: doublePrecision('amount').notNull(),
  details: text('details').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  titleBn: text('title_bn').notNull(),
  titleEn: text('title_en').notNull(),
  category: text('category').notNull().default('popular'),
  provider: text('provider').notNull().default('Babu22'),
  image: text('image').notNull(),
  badge: text('badge'),
  rtp: text('rtp').notNull().default('97.0%'),
  playableType: text('playable_type').notNull().default('slots'),
  isLive: boolean('is_live').notNull().default(false),
  minBet: doublePrecision('min_bet').notNull().default(10),
  maxMultiplier: text('max_multiplier').notNull().default('5,000x'),
  studioName: text('studio_name'),
  dealerName: text('dealer_name'),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const appConfigs = pgTable('app_configs', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  depositRequests: many(depositRequests),
  walletTransactions: many(walletTransactions),
  withdrawalRequests: many(withdrawalRequests),
}));

export const depositRequestsRelations = relations(depositRequests, ({ one }) => ({
  user: one(users, {
    fields: [depositRequests.userId],
    references: [users.id],
  }),
}));

export const walletTransactionsRelations = relations(walletTransactions, ({ one }) => ({
  user: one(users, {
    fields: [walletTransactions.userId],
    references: [users.id],
  }),
}));

export const withdrawalRequestsRelations = relations(withdrawalRequests, ({ one }) => ({
  user: one(users, {
    fields: [withdrawalRequests.userId],
    references: [users.id],
  }),
}));
