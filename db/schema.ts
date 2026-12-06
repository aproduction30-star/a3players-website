import { boolean, integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const submissions = pgTable('submissions', {
  id: serial().primaryKey(),
  kind: text().notNull(),
  fullName: text('full_name').notNull(),
  email: text().notNull(),
  age: integer(),
  phone: text(),
  city: text(),
  program: text(),
  experience: text(),
  message: text().notNull(),
  consent: boolean().notNull(),
  status: text().notNull().default('new'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const contentSections = pgTable('content_sections', {
  key: text().primaryKey(),
  value: jsonb().notNull(),
});
