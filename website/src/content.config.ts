import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
export const collections = {
  posts: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/posts" }),
    schema: z.object({
      title: z.string().min(4),
      description: z.string().min(20),
      date: z.coerce.date(),
      topic: z.enum(["teachings", "babasaheb", "community"]),
      image: z.string().regex(/^[a-z0-9-]+$/),
      draft: z.boolean().default(false),
    }),
  }),
};
