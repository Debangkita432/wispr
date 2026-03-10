import { Content } from "next/font/google";
import { z } from "zod";

export const messageSchema= z.object({
    Content:
    z.string()
    .min(10, "content must be at least 10 characters long")
  .max(300, "content must not be longer than 300 charecters")

    
})