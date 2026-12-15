import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
	for (const [width, lang] of [
		[390, "zh-CN"],
		[320, "en-NZ"],
		[1440, "zh-CN"],
		[1280, "en-NZ"],
	]) {
		const touch = width < 500;
		const p = await b.newPage({
			viewport: { width, height: 910 },
			hasTouch: touch,
			reducedMotion: "reduce",
		});
		p.setDefaultTimeout(3800);
		p.on("pageerror", (e) => errors.push(e.message));
		p.on("console", (m) => {
			if (m.type() === "error") errors.push(m.text());
		});
		p.on("response", (r) => {
			if (r.status() >= 400) errors.push(r.url());
		});
		await p.addInitScript(
			(l) => localStorage.setItem("field-master.language", l),
			lang,
		);
		await p.goto((process.env.KB_URL ?? "http://127.0.0.1:5188") + "/#/field");
		const plate = p.locator(".fp-plate"),
			layer = (i) => p.locator(".fp-tabs button").nth(i).click();
		const sample = p.locator(".fp-instrument .btn-primary");
		const at = async (x, y) => {
			await plate.scrollIntoViewIfNeeded();
			const a = await plate.boundingBox(),
				dx = a.x + (x * a.width) / 720,
				dy = a.y + (y * a.height) / 378;
			if (touch) await p.touchscreen.tap(dx, dy);
			else await p.mouse.click(dx, dy);
		};
		await plate.waitFor();
		for (const [name, y] of [
			["return", 258],
			["supply", 303],
		]) {
			await layer(0);
			const line = plate.locator("[data-pipe-hit=" + name + "]");
			assert.equal(await line.getAttribute("aria-pressed"), "false");
			await at(472, y);
			assert.equal(
				await line.getAttribute("aria-pressed"),
				"true",
				"pipe " + name + " first tap",
			);
		}
		await sample.click();
		assert.deepEqual(
			await plate.locator("[data-water-reading]").allTextContents(),
			["12.00 °C", "9.05 °C"],
		);
		await layer(2);
		const ir = (k) => plate.locator('[data-ir="' + k + '"]');
		assert.equal(await plate.locator(".fp-leader").count(), 0);
		assert.doesNotMatch(
			await plate.textContent(),
			/26\.88|27\.00|0\.12|滤网|Filter/,
		);
		assert.doesNotMatch(
			await p.locator(".fp-caption").innerText(),
			/26\.88|27\.00|0\.12/,
		);
		await ir("L1").press("Enter");
		assert.equal(await ir("L1").getAttribute("aria-pressed"), "true");
		await at(212, 192);
		assert.equal(await ir("L2").getAttribute("aria-pressed"), "true");
		await sample.click();
		await ir("delta").press("Space");
		assert.equal(await ir("delta").getAttribute("aria-pressed"), "true");
		assert.match(await plate.textContent(), /26\.88 °C.*27\.00 °C.*-0\.12 K/);
		assert.equal(await plate.locator('[data-ir="L3"]').count(), 0);
		const note = p.locator(".fp-caption");
		assert.match(await note.innerText(), /L1 − L2 = -0\.12 K/);
		assert(
			(await note
				.locator("[data-ir-summary]")
				.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))) >= 14,
		);
		await ir("L2").press("Enter");
		assert.match(await note.innerText(), /L2.*27\.00 °C/);
		await layer(4);
		assert.doesNotMatch(await plate.textContent(), /0\.48|滤网|Filter/);
		await sample.click();
		const wave = plate.locator("[data-wave]");
		assert.equal(await wave.count(), 2);
		await at(198, 206);
		assert.equal(
			await plate.locator('[data-wave="detail"]').getAttribute("aria-pressed"),
			"true",
		);
		assert.match(await plate.textContent(), /0\.54 s/);
		await plate.locator('[data-wave="full"]').press("Enter");
		assert.match(await plate.textContent(), /1\.8 s/);
		await layer(2);
		assert.match(await plate.textContent(), /-0\.12 K/);
		assert.equal(await p.locator(".fp-table tbody tr").count(), 3);
		assert.equal(
			await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
			false,
		);
		console.log(
			"PASS first-tap CHWR/CHWS, measured IR, L1/L2/delta, survey and waveform",
			width,
			lang,
		);
		await p.close();
	}
	assert.deepEqual(errors, []);
} finally {
	await b.close();
}
