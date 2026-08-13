import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, boolean, json } from 'drizzle-orm/pg-core';

// Users (Linked to Firebase Auth)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase UID
  email: text('email').notNull(),
  displayName: text('display_name'),
  photoURL: text('photo_url'),
  whatsappNumber: text('whatsapp_number'), // Optional WhatsApp connection
  role: text('role').default('user'), // 'user', 'admin'
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Profiles / Settings
export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  theme: text('theme').default('dark'),
  notificationsEnabled: boolean('notifications_enabled').default(true),
  bio: text('bio'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Conversations (Can be 1-on-1 or group, or WhatsApp)
export const conversations = pgTable('conversations', {
  id: serial('id').primaryKey(),
  type: text('type').default('direct'), // 'direct', 'whatsapp'
  title: text('title'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Participants in a conversation
export const conversationParticipants = pgTable('conversation_participants', {
  id: serial('id').primaryKey(),
  conversationId: integer('conversation_id').references(() => conversations.id).notNull(),
  userId: integer('user_id').references(() => users.id).notNull(),
  joinedAt: timestamp('joined_at').defaultNow(),
});

// Messages
export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  conversationId: integer('conversation_id').references(() => conversations.id).notNull(),
  senderId: integer('sender_id').references(() => users.id).notNull(),
  content: text('content').notNull(),
  status: text('status').default('sent'), // 'sent', 'delivered', 'read'
  attachmentUrl: text('attachment_url'),
  isWhatsApp: boolean('is_whatsapp').default(false),
  whatsappMessageId: text('whatsapp_message_id'), // To track status from webhook
  createdAt: timestamp('created_at').defaultNow(),
});

// Notifications
export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  type: text('type').notNull(), // 'new_message', 'system'
  content: text('content').notNull(),
  isRead: boolean('is_read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

// Activity/Audit Logs
export const activityLogs = pgTable('activity_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  action: text('action').notNull(),
  metadata: json('metadata'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  profile: one(profiles, {
    fields: [users.id],
    references: [profiles.userId],
  }),
  conversationParticipants: many(conversationParticipants),
  messages: many(messages),
  notifications: many(notifications),
  activityLogs: many(activityLogs),
}));

export const conversationsRelations = relations(conversations, ({ many }) => ({
  participants: many(conversationParticipants),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));
