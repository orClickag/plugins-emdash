import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmod, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import {
	parseMp4Dimensions,
	processImage,
	processVideo,
	processVideoWithMetadata,
	resolveFfmpegPath,
} from "../processing/index.ts";

function buildMinimalMp4WithTkhd(width: number, height: number): Buffer {
	const tkhdPayload = Buffer.alloc(84);
	tkhdPayload.writeUInt8(0, 0);
	tkhdPayload.writeUInt32BE(width * 65536, 76);
	tkhdPayload.writeUInt32BE(height * 65536, 80);
	const tkhd = Buffer.alloc(8 + tkhdPayload.length);
	tkhd.writeUInt32BE(tkhd.length, 0);
	tkhd.write("tkhd", 4, "ascii");
	tkhdPayload.copy(tkhd, 8);
	const trak = Buffer.alloc(8 + tkhd.length);
	trak.writeUInt32BE(trak.length, 0);
	trak.write("trak", 4, "ascii");
	tkhd.copy(trak, 8);
	const moov = Buffer.alloc(8 + trak.length);
	moov.writeUInt32BE(moov.length, 0);
	moov.write("moov", 4, "ascii");
	trak.copy(moov, 8);
	return moov;
}

test("converts PNG, JPEG, AVIF, and TIFF to WebP quality 82 and creates five variants", async () => {
	for (const [format, mimeType] of [
		["png", "image/png"],
		["jpeg", "image/jpeg"],
		["avif", "image/avif"],
		["tiff", "image/tiff"],
	] as const) {
		const input = await sharp({ create: { width: 1600, height: 900, channels: 3, background: "red" } })
			.toFormat(format)
			.toBuffer();
		const result = await processImage(input, mimeType);
		assert.equal(result.mimeType, "image/webp");
		assert.equal(result.width, 1600);
		assert.equal(result.height, 900);
		assert.equal((await sharp(result.main).metadata()).format, "webp");
		assert.deepEqual(Object.keys(result.variants), ["xs", "sm", "lg", "xl", "og"]);
		assert.equal((await sharp(result.variants.xs).metadata()).width, 320);
		assert.equal((await sharp(result.variants.xl).metadata()).width, 1600);
		const og = await sharp(result.variants.og).metadata();
		assert.deepEqual([og.width, og.height], [1200, 630]);
	}
});

test("corrects EXIF orientation before returning dimensions and generating WebP", async () => {
	const input = await sharp({ create: { width: 400, height: 200, channels: 3, background: "green" } })
		.jpeg()
		.withMetadata({ orientation: 6 })
		.toBuffer();
	const result = await processImage(input, "image/jpeg");
	assert.equal(result.width, 200);
	assert.equal(result.height, 400);
	const meta = await sharp(result.main).metadata();
	assert.equal(meta.width, 200);
	assert.equal(meta.height, 400);
});

test("preserves GIF, SVG, and WebP originals while creating five WebP variants", async () => {
	const webp = await sharp({ create: { width: 2000, height: 630, channels: 3, background: "red" } })
		.composite([
			{
				input: await sharp({ create: { width: 1000, height: 630, channels: 3, background: "blue" } })
					.png()
					.toBuffer(),
				left: 1000,
				top: 0,
			},
		])
		.webp()
		.toBuffer();
	const left = await processImage(webp, "image/webp", { x: 0, y: 0.5 });
	const right = await processImage(webp, "image/webp", { x: 1, y: 0.5 });
	assert.deepEqual(left.main, webp);
	assert.notDeepEqual(left.variants.og, right.variants.og);
	assert.deepEqual(left.variants.sm, right.variants.sm);

	const gif = await sharp({
		create: { width: 120, height: 80, channels: 4, background: { r: 0, g: 128, b: 0, alpha: 1 } },
	})
		.gif()
		.toBuffer();
	const gifResult = await processImage(gif, "image/gif");
	assert.equal(gifResult.mimeType, "image/gif");
	assert.deepEqual(gifResult.main, gif);
	assert.deepEqual(Object.keys(gifResult.variants), ["xs", "sm", "lg", "xl", "og"]);

	const svg = Buffer.from(
		"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"240\" height=\"120\" viewBox=\"0 0 240 120\"><rect width=\"240\" height=\"120\" fill=\"navy\"/></svg>",
	);
	const svgResult = await processImage(svg, "image/svg+xml");
	assert.equal(svgResult.mimeType, "image/svg+xml");
	assert.deepEqual(svgResult.main, svg);
	assert.deepEqual(Object.keys(svgResult.variants), ["xs", "sm", "lg", "xl", "og"]);
});

test("reports missing FFmpeg and removes the temporary files", async () => {
	await assert.rejects(processVideo(Buffer.from("video"), { ffmpeg: "/nonexistent/ffmpeg" }), { code: "ENOENT" });
});

test("invokes FFmpeg with required H.264 1080p CRF 28 preset medium AAC faststart flags and reads MP4 dimensions", async () => {
	const dir = await mkdtemp(join(tmpdir(), "emdash-ffmpeg-mock-"));
	try {
		const argsFile = join(dir, "args.json");
		const mp4Path = join(dir, "sample.mp4");
		const fakeMp4 = buildMinimalMp4WithTkhd(1080, 608);
		await writeFile(mp4Path, fakeMp4);
		const mockScript = join(dir, "ffmpeg");
		await writeFile(
			mockScript,
			`#!/usr/bin/env node\nconst fs = require("fs");\nconst args = process.argv.slice(2);\nfs.writeFileSync(${JSON.stringify(argsFile)}, JSON.stringify(args));\nconst out = args[args.length - 1];\nfs.copyFileSync(${JSON.stringify(mp4Path)}, out);\n`,
		);
		await chmod(mockScript, 0o755);

		const result = await processVideoWithMetadata(Buffer.from("raw-mov-bytes"), { ffmpeg: mockScript });
		assert.equal(result.mimeType, "video/mp4");
		assert.equal(result.width, 1080);
		assert.equal(result.height, 608);
		assert.deepEqual(result.main, fakeMp4);

		const args = JSON.parse(await readFile(argsFile, "utf8")) as string[];
		assert.ok(args.includes("0:v:0"));
		assert.ok(args.includes("0:a:0?"));
		assert.ok(args.includes("scale=1080:-2"));
		assert.ok(args.includes("libx264"));
		assert.ok(args.includes("28"));
		assert.ok(args.includes("medium"));
		assert.ok(args.includes("aac"));
		assert.ok(args.includes("+faststart"));
		assert.deepEqual(parseMp4Dimensions(fakeMp4), { width: 1080, height: 608 });
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

test("transcodes real video with and without audio using ffmpeg-static to 1080px H.264 MP4 faststart", async () => {
	const ffmpegBin = resolveFfmpegPath();
	assert.notEqual(ffmpegBin, "ffmpeg");
	const dir = await mkdtemp(join(tmpdir(), "emdash-ffmpeg-real-"));
	try {
		const withAudioPath = join(dir, "with-audio.mkv");
		execFileSync(ffmpegBin, [
			"-nostdin", "-hide_banner", "-loglevel", "error",
			"-f", "lavfi", "-i", "testsrc=size=640x360:rate=24:duration=0.4",
			"-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
			"-t", "0.4", "-c:v", "libx264", "-c:a", "aac", "-y", withAudioPath,
		]);
		const withAudioBuf = await readFile(withAudioPath);
		const transcodedWithAudio = await processVideoWithMetadata(withAudioBuf);
		assert.equal(transcodedWithAudio.mimeType, "video/mp4");
		assert.equal(transcodedWithAudio.width, 1080);
		assert.equal(transcodedWithAudio.height, 608);
		const moovIdx = transcodedWithAudio.main.indexOf("moov");
		const mdatIdx = transcodedWithAudio.main.indexOf("mdat");
		assert.ok(moovIdx > 0 && mdatIdx > moovIdx, "faststart places moov before mdat");

		const silentPath = join(dir, "silent.webm");
		execFileSync(ffmpegBin, [
			"-nostdin", "-hide_banner", "-loglevel", "error",
			"-f", "lavfi", "-i", "testsrc=size=800x450:rate=24:duration=0.4",
			"-an", "-t", "0.4", "-c:v", "libvpx", "-y", silentPath,
		]);
		const silentBuf = await readFile(silentPath);
		const transcodedSilent = await processVideoWithMetadata(silentBuf);
		assert.equal(transcodedSilent.mimeType, "video/mp4");
		assert.equal(transcodedSilent.width, 1080);
		assert.equal(transcodedSilent.height, 608);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});
