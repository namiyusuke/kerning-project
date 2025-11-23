import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // 文字詰めデータ
  kerningAdjustments: defineTable({
    pageUrl: v.string(),
    elementPath: v.string(),
    text: v.string(),
    letterSpacing: v.number(),
    lineHeight: v.optional(v.number()),
    type: v.union(v.literal("char"), v.literal("group")),
    userId: v.string(),
    userName: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_url", ["pageUrl"])
    .index("by_user", ["userId"])
    .index("by_url_and_path", ["pageUrl", "elementPath"]),

  // アクティブセッション
  activeSessions: defineTable({
    pageUrl: v.string(),
    userId: v.string(),
    userName: v.string(),
    color: v.string(),
    lastActive: v.number(),
  })
    .index("by_url", ["pageUrl"])
    .index("by_user", ["userId"]),

  // プロジェクト
  projects: defineTable({
    name: v.string(),
    pageUrl: v.string(),
    ownerId: v.string(),
    collaborators: v.array(v.string()),
    description: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_owner", ["ownerId"])
    .index("by_url", ["pageUrl"]),
});
