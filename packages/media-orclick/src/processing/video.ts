import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { ProcessVideoOptions, ProcessedVideoResult } from "../types.ts";

/** Parse video pixel dimensions from MP4 stsd (avc1/hvc1/mp4v), falling back to tkhd. */
export function parseMp4Dimensions(bytes: Buffer | Uint8Array): { width: number; height: number } | null {
	const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
	const containerBoxes = new Set(["moov", "trak", "mdia", "minf", "stbl"]);
	const visualEntries = new Set(["avc1", "avc3", "hvc1", "hev1", "mp4v", "vp09", "av01"]);
	let tkhdDims: { width: number; height: number } | null = null;

	function scan(start: number, end: number): { width: number; height: number } | null {
		let offset = start;
		while (offset + 8 <= end) {
			let size = buf.readUInt32BE(offset);
			const type = buf.toString("ascii", offset + 4, offset + 8);
			let headerSize = 8;
			if (size === 1) {
				if (offset + 16 > end) break;
				size = Number(buf.readBigUInt64BE(offset + 8));
				headerSize = 16;
			} else if (size === 0) {
				size = end - offset;
			}
			if (size < headerSize || offset + size > end) break;
			const payloadStart = offset + headerSize;
			const payloadEnd = offset + size;
			if (type === "stsd" && payloadStart + 8 <= payloadEnd) {
				const found = scan(payloadStart + 8, payloadEnd);
				if (found) return found;
			} else if (visualEntries.has(type) && payloadStart + 28 <= payloadEnd) {
				const width = buf.readUInt16BE(payloadStart + 24);
				const height = buf.readUInt16BE(payloadStart + 26);
				if (width > 0 && height > 0) return { width, height };
			} else if (type === "tkhd" && payloadStart + 4 <= payloadEnd && !tkhdDims) {
				const version = buf.readUInt8(payloadStart);
				const widthOffset = version === 1 ? payloadStart + 88 : payloadStart + 76;
				if (widthOffset + 8 <= payloadEnd) {
					const width = Math.round(buf.readUInt32BE(widthOffset) / 65536);
					const height = Math.round(buf.readUInt32BE(widthOffset + 4) / 65536);
					if (width > 0 && height > 0) tkhdDims = { width, height };
				}
			} else if (containerBoxes.has(type)) {
				const found = scan(payloadStart, payloadEnd);
				if (found) return found;
			}
			offset += size;
		}
		return null;
	}

	return scan(0, buf.length) ?? tkhdDims;
}

export function resolveFfmpegPath(explicitPath?: string): string {
	if (explicitPath) return explicitPath;
	if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
	for (const anchor of [resolve(process.cwd(), "package.json"), import.meta.url]) {
		try {
			const req = createRequire(anchor);
			const candidate: unknown = req("ffmpeg-static");
			if (typeof candidate === "string" && candidate && existsSync(candidate)) {
				return candidate;
			}
		} catch {
			// Try next resolution anchor.
		}
	}
	return "ffmpeg";
}

/** Recode to a single MP4. Input and output files live in a private temporary directory. */
export async function processVideo(
	original: Buffer | Uint8Array,
	options: ProcessVideoOptions = {},
): Promise<Buffer> {
	const ffmpegBin = resolveFfmpegPath(options.ffmpeg);
	const directory = await mkdtemp(join(tmpdir(), "emdash-media-"));
	try {
		const input = join(directory, "input");
		const output = join(directory, "output.mp4");
		await writeFile(input, original);
		await new Promise<void>((resolvePromise, rejectPromise) => {
			const child = spawn(
				ffmpegBin,
				[
					"-nostdin",
					"-hide_banner",
					"-loglevel",
					"error",
					"-i",
					input,
					"-map",
					"0:v:0",
					"-map",
					"0:a:0?",
					"-vf",
					"scale=1080:-2",
					"-c:v",
					"libx264",
					"-crf",
					"28",
					"-preset",
					"medium",
					"-pix_fmt",
					"yuv420p",
					"-c:a",
					"aac",
					"-b:a",
					"128k",
					"-movflags",
					"+faststart",
					"-y",
					output,
				],
				{ stdio: ["ignore", "ignore", "pipe"] },
			);
			let errors = "";
			child.stderr.on("data", (chunk: Buffer | string) => {
				errors = (errors + String(chunk)).slice(-8192);
			});
			child.on("error", rejectPromise);
			child.on("close", (code) =>
				code === 0 ? resolvePromise() : rejectPromise(new Error(`FFmpeg failed (${code}): ${errors}`)),
			);
		});
		return await readFile(output);
	} finally {
		await rm(directory, { recursive: true, force: true });
	}
}

export async function processVideoWithMetadata(
	original: Buffer | Uint8Array,
	options: ProcessVideoOptions = {},
): Promise<ProcessedVideoResult> {
	const main = await processVideo(original, options);
	const dims = parseMp4Dimensions(main);
	return {
		main,
		mimeType: "video/mp4",
		width: dims?.width,
		height: dims?.height,
	};
}
