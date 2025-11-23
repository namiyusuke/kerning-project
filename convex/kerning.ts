import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ============================================
// クエリ（読み込み）
// ============================================

// 特定URLの文字詰めデータを取得
export const getKerningData = query({
  args: { pageUrl: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("kerningAdjustments")
      .withIndex("by_url", (q) => q.eq("pageUrl", args.pageUrl))
      .order("desc")
      .collect();
  },
});

// アクティブユーザーを取得
export const getActiveUsers = query({
  args: { pageUrl: v.string() },
  handler: async (ctx, args) => {
    const now = Date.now();
    const fiveMinutesAgo = now - 5 * 60 * 1000;

    return await ctx.db
      .query("activeSessions")
      .withIndex("by_url", (q) => q.eq("pageUrl", args.pageUrl))
      .filter((q) => q.gt(q.field("lastActive"), fiveMinutesAgo))
      .collect();
  },
});

// プロジェクト一覧を取得
export const getMyProjects = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const owned = await ctx.db
      .query("projects")
      .withIndex("by_owner", (q) => q.eq("ownerId", identity.subject))
      .order("desc")
      .collect();

    // 自分が参加しているプロジェクトも取得
    const allProjects = await ctx.db.query("projects").collect();
    const collaborative = allProjects.filter((p) => p.collaborators.includes(identity.subject));

    return [...owned, ...collaborative];
  },
});

// 特定プロジェクトを取得
export const getProject = query({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// URLからプロジェクトを検索
export const getProjectByUrl = query({
  args: { pageUrl: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const projects = await ctx.db
      .query("projects")
      .withIndex("by_url", (q) => q.eq("pageUrl", args.pageUrl))
      .collect();

    // 自分がオーナーまたはコラボレーターのプロジェクトを探す
    return projects.find((p) => p.ownerId === identity.subject || p.collaborators.includes(identity.subject));
  },
});

// ============================================
// ミューテーション（書き込み）
// ============================================

// 文字詰めを追加/更新
export const upsertKerning = mutation({
  args: {
    pageUrl: v.string(),
    elementPath: v.string(),
    text: v.string(),
    letterSpacing: v.number(),
    lineHeight: v.optional(v.number()),
    type: v.union(v.literal("char"), v.literal("group")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    // 既存のデータを探す
    const existing = await ctx.db
      .query("kerningAdjustments")
      .withIndex("by_url_and_path", (q) => q.eq("pageUrl", args.pageUrl).eq("elementPath", args.elementPath))
      .first();

    const now = Date.now();

    if (existing) {
      // 更新
      await ctx.db.patch(existing._id, {
        letterSpacing: args.letterSpacing,
        lineHeight: args.lineHeight,
        text: args.text,
        type: args.type,
        updatedAt: now,
        userId: identity.subject,
        userName: identity.name ?? undefined,
      });
      return existing._id;
    } else {
      // 新規作成
      return await ctx.db.insert("kerningAdjustments", {
        ...args,
        userId: identity.subject,
        userName: identity.name ?? undefined,
        createdAt: now,
        updatedAt: now,
      });
    }
  },
});

// 文字詰めを削除
export const deleteKerning = mutation({
  args: { id: v.id("kerningAdjustments") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    await ctx.db.delete(args.id);
  },
});

// すべてリセット
export const resetAll = mutation({
  args: { pageUrl: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const adjustments = await ctx.db
      .query("kerningAdjustments")
      .withIndex("by_url", (q) => q.eq("pageUrl", args.pageUrl))
      .collect();

    for (const adj of adjustments) {
      await ctx.db.delete(adj._id);
    }
  },
});

// アクティブセッションを更新
export const updateActiveSession = mutation({
  args: {
    pageUrl: v.string(),
    color: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db
      .query("activeSessions")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .filter((q) => q.eq(q.field("pageUrl"), args.pageUrl))
      .first();

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, { lastActive: now });
    } else {
      await ctx.db.insert("activeSessions", {
        pageUrl: args.pageUrl,
        userId: identity.subject,
        userName: identity.name || "Anonymous",
        color: args.color,
        lastActive: now,
      });
    }
  },
});

// プロジェクト作成
export const createProject = mutation({
  args: {
    name: v.string(),
    pageUrl: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const now = Date.now();

    return await ctx.db.insert("projects", {
      name: args.name,
      pageUrl: args.pageUrl,
      description: args.description,
      ownerId: identity.subject,
      collaborators: [],
      createdAt: now,
      updatedAt: now,
    });
  },
});

// プロジェクト更新
export const updateProject = mutation({
  args: {
    id: v.id("projects"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const project = await ctx.db.get(args.id);
    if (!project || project.ownerId !== identity.subject) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.id, {
      ...(args.name && { name: args.name }),
      ...(args.description && { description: args.description }),
      updatedAt: Date.now(),
    });
  },
});

// プロジェクト削除
export const deleteProject = mutation({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const project = await ctx.db.get(args.id);
    if (!project || project.ownerId !== identity.subject) {
      throw new Error("Unauthorized");
    }

    // プロジェクトに紐づく文字詰めデータも削除
    const adjustments = await ctx.db
      .query("kerningAdjustments")
      .withIndex("by_url", (q) => q.eq("pageUrl", project.pageUrl))
      .collect();

    for (const adj of adjustments) {
      await ctx.db.delete(adj._id);
    }

    await ctx.db.delete(args.id);
  },
});

// コラボレーターを追加
export const addCollaborator = mutation({
  args: {
    projectId: v.id("projects"),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const project = await ctx.db.get(args.projectId);
    if (!project || project.ownerId !== identity.subject) {
      throw new Error("Unauthorized");
    }

    if (!project.collaborators.includes(args.userId)) {
      await ctx.db.patch(args.projectId, {
        collaborators: [...project.collaborators, args.userId],
        updatedAt: Date.now(),
      });
    }
  },
});

// コラボレーターを削除
export const removeCollaborator = mutation({
  args: {
    projectId: v.id("projects"),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const project = await ctx.db.get(args.projectId);
    if (!project || project.ownerId !== identity.subject) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.projectId, {
      collaborators: project.collaborators.filter((id) => id !== args.userId),
      updatedAt: Date.now(),
    });
  },
});
