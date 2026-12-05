import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("public/icons", { recursive: true });

const source = "public/favicon.svg";

await sharp(source)
  .resize(192, 192)
  .png()
  .toFile("public/icons/icon-192.png");

await sharp(source)
  .resize(512, 512)
  .png()
  .toFile("public/icons/icon-512.png");

await sharp(source)
  .resize(340, 340)
  .flatten({ background: "#0f172a" })
  .extend({
    top: 86,
    bottom: 86,
    left: 86,
    right: 86,
    background: "#0f172a",
  })
  .png()
  .toFile("public/icons/maskable-512.png");

console.log("PWA icons generated successfully!");