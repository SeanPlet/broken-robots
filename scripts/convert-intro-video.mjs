import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Encodes the opening scene's looping background from the supplied preview.
// Example: node scripts/convert-intro-video.mjs C:/Users/you/Downloads/brickhold_preview_720p.mp4 [ffmpeg]
// The source already dissolves back into its first frame, so it loops untrimmed.
const source = resolve(
  process.argv[2] ??
    resolve(homedir(), "Downloads", "brickhold_preview_720p.mp4"),
);
const ffmpeg = process.argv[3] ?? "ffmpeg";
const media = fileURLToPath(
  new URL("../apps/shell/public/media/", import.meta.url),
);
// Silent, metadata-free 8-bit 4:2:0 at the source's 1280 × 720 / 30 fps.
// Keyframes every five seconds; the loop restart is always a keyframe.
const common = [
  "-an",
  "-map_metadata",
  "-1",
  "-pix_fmt",
  "yuv420p",
  "-g",
  "150",
];
const outputs = [
  // AV1 for Chromium and Firefox: visual-quality tuning, ~2.7 MB.
  [
    ...common,
    "-c:v",
    "libsvtav1",
    "-preset",
    "3",
    "-crf",
    "51",
    "-svtav1-params",
    "tune=0:enable-variance-boost=1",
    `${media}intro-loop.webm`,
  ],
  // H.264 High@3.1 fallback for Safari and older devices, ~3.1 MB.
  [
    ...common,
    "-c:v",
    "libx264",
    "-preset",
    "veryslow",
    "-tune",
    "film",
    "-crf",
    "31",
    "-profile:v",
    "high",
    "-level:v",
    "3.1",
    "-movflags",
    "+faststart",
    `${media}intro-loop.mp4`,
  ],
  // First frame as the still poster, matching where playback begins.
  [
    "-frames:v",
    "1",
    "-c:v",
    "libwebp",
    "-quality",
    "80",
    "-compression_level",
    "6",
    `${media}intro-poster.webp`,
  ],
];
for (const args of outputs) {
  const result = spawnSync(
    ffmpeg,
    ["-hide_banner", "-loglevel", "error", "-y", "-i", source, ...args],
    { stdio: "inherit" },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
    break;
  }
}
