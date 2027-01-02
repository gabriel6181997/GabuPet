import { z } from "zod";

// アプリで縮めた写真は、2MBもない。大きすぎるものを送りつけられても、AI に渡さない
const maxPhotoLength = 4_000_000;

/** アプリから届く証明書の写真。アプリを通さずに呼ばれることもあるので、ここでも確かめる */
export const scanRequestSchema = z.object({
  species: z.enum(["cat", "dog"]),
  /** JPEG を Base64 の文字にしたもの。JPEG は、必ずこの文字から始まる */
  photo: z.string().startsWith("/9j/").max(maxPhotoLength),
});

export type Species = z.infer<typeof scanRequestSchema>["species"];
