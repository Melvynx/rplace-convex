import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const CANVAS_ID = "canvas_main";
const CANVAS_SIZE = 50;
const CANVAS_COLOR = "#000000";

export const getCanvas = query({
  args: {},
  handler: async (ctx) => {
    const canvas = await ctx.db.query("canvas").first();

    if (!canvas) {
      return null;
    }

    return canvas;
  },
});

export const ensureCanvas = mutation({
  args: {},
  handler: async (ctx) => {
    const canvas = await ctx.db.query("canvas").first();
    if (!canvas) {
      const pixels = Array(CANVAS_SIZE * CANVAS_SIZE).fill(CANVAS_COLOR);
      await ctx.db.insert("canvas", {
        id: CANVAS_ID,
        pixels,
      });
    }
    return canvas;
  },
});

export const placePixel = mutation({
  args: {
    index: v.number(),
    color: v.string(),
    // Id unique générer par le client
    // ⚠️ Ce n'est pas sécurisé,
    // Il faudrait dans l'idale avoir une authentification
    // ou utiliser un fingerprint de l'utilisateur
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const lastPixel = await ctx.db
      .query("pixelHistory")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .order("desc")
      .first();

    const lastPixelTime = new Date(lastPixel?._creationTime);

    if (lastPixelTime && lastPixelTime.getTime() + 2000 > Date.now()) {
      return {
        error: "Pixel limit reached",
      };
    }

    const canvas = await ctx.db
      .query("canvas")
      .filter((q) => q.eq(q.field("id"), CANVAS_ID))
      .first();
    if (!canvas) {
      return {
        error: "Canvas not found",
      };
    }

    await ctx.db.patch(canvas._id, {
      pixels: canvas.pixels.map((pixel: string, index: number) =>
        index === args.index ? args.color : pixel
      ),
    });

    await ctx.db.insert("pixelHistory", {
      userId: args.userId,
      color: args.color,
      index: args.index,
    });
  },
});
