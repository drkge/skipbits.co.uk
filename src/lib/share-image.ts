// Builds link-preview images: the product photo centred on a white 1200 x 630
// card, the shape Facebook, LinkedIn, WhatsApp and X show at full width. A
// square or small photo used as it is gets its top and bottom cropped off.
import type { ImageMetadata } from "astro";
import sharp from "sharp";

export const SHARE_IMAGE = { width: 1200, height: 630 };

/** The photo's largest size on the card, leaving a white margin round it. */
const MAX_PHOTO = { width: 1080, height: 560 };
/** Small photos are enlarged at most this much, so they don't turn blurry. */
const MAX_ENLARGE = 2;

export async function productShareImage(photo: ImageMetadata) {
  // Astro keeps the source file's path on imported images.
  const file = (photo as ImageMetadata & { fsPath?: string }).fsPath;
  if (!file) throw new Error(`Can't find the file for ${photo.src}, so its share image can't be built.`);

  const scale = Math.min(MAX_PHOTO.width / photo.width, MAX_PHOTO.height / photo.height, MAX_ENLARGE);
  const resized = await sharp(file)
    .rotate()
    .resize({ width: Math.round(photo.width * scale), height: Math.round(photo.height * scale), fit: "inside" })
    .flatten({ background: "#ffffff" })
    .toBuffer();

  return sharp({ create: { ...SHARE_IMAGE, channels: 3, background: "#ffffff" } })
    .composite([{ input: resized, gravity: "centre" }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}
