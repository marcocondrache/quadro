import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The logo, which is also the favicon as it is.
const logo = readFile(join(process.cwd(), "public/icon.svg"), "base64");

/**
 * The logo as a PNG of `size` pixels. Android crops icons to its own shapes,
 * which keep only a circle in the middle 80%: `scale` shrinks the logo onto
 * its background to fit the tail of the Q in it.
 */
export async function appIcon(size: number, scale = 1): Promise<ImageResponse> {
  const src = `data:image/svg+xml;base64,${await logo}`;
  const side = Math.round(size * scale);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        background: "#161718",
      }}
    >
      <img src={src} width={side} height={side} alt="" />
    </div>,
    { width: size, height: size },
  );
}
