import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import type { Storage } from "emdash";
import { saveImageDerivatives } from "../storage/index.ts";
import {
	MEDIA_BREAKPOINTS,
	buildDirectMediaUrl,
	buildImageCandidates,
	buildVariantUrl,
	getCachedMediaManifest,
	normalizeMediaInput,
	resolveFocalObjectPosition,
	resolveSizesAttribute,
} from "../components/media.ts";

function createMemoryStorage(): Pick<Storage, "upload" | "download" | "exists" | "delete"> {
	const files = new Map<string, { body: Buffer; contentType: string }>();
	return {
		async upload({ key, body, contentType }) {
			const buf = Buffer.isBuffer(body)
				? body
				: body instanceof Uint8Array
					? Buffer.from(body)
					: Buffer.from(await new Response(body).arrayBuffer());
			files.set(key, { body: buf, contentType });
			return { key, url: `/_emdash/api/media/file/${key}`, size: buf.length };
		},
		async download(key) {
			const file = files.get(key);
			if (!file) throw new Error("Not found");
			return {
				body: new Blob([new Uint8Array(file.body)]).stream(),
				contentType: file.contentType,
				size: file.body.length,
			};
		},
		async exists(key) {
			return files.has(key);
		},
		async delete(key) {
			files.delete(key);
		},
	};
}

test("exposes exact site breakpoints and compiles responsive sizes", () => {
	assert.deepEqual(MEDIA_BREAKPOINTS, {
		xs: 480,
		sm: 640,
		md: 768,
		lg: 1024,
		xl: 1280,
		"2xl": 1536,
		"3xl": 1920,
	});

	assert.equal(
		resolveSizesAttribute({ base: "100vw", md: "50vw", xl: "600px", "3xl": "960px" }),
		"(min-width: 1920px) 960px, (min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw",
	);
	assert.equal(resolveSizesAttribute("(max-width: 768px) 100vw, 50vw"), "(max-width: 768px) 100vw, 50vw");
	assert.equal(resolveSizesAttribute(undefined, 400), "(max-width: 400px) 100vw, 400px");
	assert.equal(resolveSizesAttribute(undefined, undefined, 1200), "(min-width: 1200px) 1200px, 100vw");
	assert.equal(resolveSizesAttribute(undefined, undefined, 2400), "(min-width: 1920px) 1920px, 100vw");
});

test("normalizes EmDash media values, strings, and Portable Text nodes", () => {
	const str = normalizeMediaInput("https://example.com/a<b.jpg");
	assert.equal(str?.src, "https://example.com/a%3Cb.jpg");

	const pt = normalizeMediaInput({
		_type: "image",
		asset: { _ref: "media_pt", url: "/_emdash/api/media/file/media_pt.webp" },
		alt: "Hero",
		width: 1600,
		height: 900,
		displayWidth: 800,
	});
	assert.equal(pt?.id, "media_pt");
	assert.equal(pt?.width, 800);
	assert.equal(pt?.alt, "Hero");
});

test("builds srcset candidates from media-processor manifest and preserves aspect ratio", async () => {
	const storage = createMemoryStorage();
	const png = await sharp({ create: { width: 1600, height: 800, channels: 3, background: "teal" } })
		.png()
		.toBuffer();
	const manifest = await saveImageDerivatives(storage, "media_resp", png, "image/png", { x: 0.25, y: 0.75 }, {
		storageKey: "media_resp.webp",
	});
	const loaded = await getCachedMediaManifest(storage, "media_resp");
	assert.equal(loaded?.version, manifest.version);

	const media = normalizeMediaInput({
		id: "media_resp",
		src: "/_emdash/api/media/file/media_resp.webp",
		mimeType: "image/webp",
		width: 1600,
		height: 800,
		meta: { storageKey: "media_resp.webp" },
	})!;

	const candidates = buildImageCandidates({
		media,
		manifest: loaded,
		width: 400,
		getPublicMediaUrl: (key) => `https://cdn.example.test/${key}`,
	});
	assert.equal(candidates.src, "https://cdn.example.test/media_resp.webp");
	assert.equal(candidates.width, 400);
	assert.equal(candidates.height, 200);
	assert.equal(candidates.objectPosition, "25% 75%");
	assert.equal(
		candidates.srcset,
		[
			`https://cdn.example.test/_media-processed/media_resp/versions/${manifest.version}/xs.webp 320w`,
			`https://cdn.example.test/_media-processed/media_resp/versions/${manifest.version}/sm.webp 640w`,
			`https://cdn.example.test/_media-processed/media_resp/versions/${manifest.version}/lg.webp 1280w`,
			"https://cdn.example.test/media_resp.webp 1600w",
		].join(", "),
	);

	const localCandidates = buildImageCandidates({
		media,
		manifest: loaded,
	});
	assert.equal(
		localCandidates.srcset,
		[
			`${buildVariantUrl("media_resp", "xs")} 320w`,
			`${buildVariantUrl("media_resp", "sm")} 640w`,
			`${buildVariantUrl("media_resp", "lg")} 1280w`,
			"/_emdash/api/media/file/media_resp.webp 1600w",
		].join(", "),
	);

	const ogOnly = buildImageCandidates({
		media,
		manifest: loaded,
		variant: "og",
	});
	assert.equal(ogOnly.src, buildVariantUrl("media_resp", "og"));
	assert.equal(ogOnly.srcset, undefined);
	assert.equal(ogOnly.width, 1200);
	assert.equal(ogOnly.height, 630);
});

test("falls back cleanly without srcset for legacy images, SVGs, and GIFs", async () => {
	const storage = createMemoryStorage();
	const svg = Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='200' height='100'></svg>");
	const svgManifest = await saveImageDerivatives(storage, "media_svg", svg, "image/svg+xml", undefined, {
		storageKey: "media_svg.svg",
	});
	const svgMedia = normalizeMediaInput({
		id: "media_svg",
		mimeType: "image/svg+xml",
		meta: { storageKey: "media_svg.svg" },
	})!;
	const svgCandidates = buildImageCandidates({ media: svgMedia, manifest: svgManifest });
	assert.equal(svgCandidates.src, "/_emdash/api/media/file/media_svg.svg");
	assert.equal(svgCandidates.srcset, undefined);

	const legacyMedia = normalizeMediaInput({
		id: "media_legacy",
		src: "/_emdash/api/media/file/legacy.jpg",
		width: 1200,
		height: 800,
	})!;
	const legacyCandidates = buildImageCandidates({
		media: legacyMedia,
		manifest: null,
		getPublicMediaUrl: (key) => `https://cdn.example.test/${key}`,
	});
	assert.equal(legacyCandidates.src, "https://cdn.example.test/legacy.jpg");
	assert.equal(legacyCandidates.srcset, undefined);
	assert.equal(buildDirectMediaUrl(legacyMedia), "/_emdash/api/media/file/legacy.jpg");
	assert.equal(resolveFocalObjectPosition({ focalX: 0.5, focalY: 0.5 }), undefined);
});
