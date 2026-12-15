import assert from "node:assert/strict";
import { chromium } from "playwright";
import {
	initialLeads,
	nodes,
	newJob,
	plant,
	voltage,
} from "../src/engines/field.ts";

const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const base = process.env.KB_URL ?? "http://127.0.0.1:5188";
const dir = process.env.CIRCUIT_QA;
const p0 = plant(newJob());
try {
	for (const [width, lang] of [
		[1440, "en-NZ"],
		[390, "zh-CN"],
		[1280, "zh-CN"],
		[360, "en-NZ"],
	]) {
		const touch = width < 600;
		const p = await browser.newPage({
			viewport: { width, height: 910 },
			hasTouch: touch,
			reducedMotion: "reduce",
		});
		p.setDefaultTimeout(5000);
		p.on("pageerror", (e) => errors.push(e.message));
		p.on("console", (m) => {
			if (m.type() === "error") errors.push(m.text());
		});
		p.on("response", (r) => {
			if (r.status() >= 400) errors.push(r.url());
		});
		await p.addInitScript(
			(v) => localStorage.setItem("field-master.language", v),
			lang,
		);
		await p.goto(`${base}/#/field`);
		const plate = p.locator(".fp-plate");
		const tab = (i) => p.locator(".fp-tabs button").nth(i).click();
		const take = () =>
			p
				.getByRole("button", { name: /Measure & log|测量并记录/ })
				.first()
				.click();
		const shot = async (key) => {
			if (dir) {
				const viewport = p.locator(".fp-drawing .print-scroll");
				await viewport.screenshot({ path: `${dir}/${width}-${key}.png` });
				if (key === "zoomed") {
					await viewport.evaluate((el) => {
						el.scrollLeft = el.scrollWidth - el.clientWidth;
					});
					await viewport.screenshot({
						path: `${dir}/${width}-${key}-right.png`,
					});
					assert.ok(await viewport.evaluate((el) => el.scrollLeft > 0));
				}
			}
			const issues = await plate.evaluate((svg) => {
				const box = svg.getBoundingClientRect();
				const items = Array.from(svg.querySelectorAll("text"), (e) => ({
					r: e.getBoundingClientRect(),
					s: e.textContent,
				}));
				const warnings = [];
				for (const [i, { r, s }] of items.entries()) {
					if (
						r.right > box.right + 1 ||
						r.left < box.left - 1 ||
						r.top < box.top - 1 ||
						r.bottom > box.bottom + 1
					)
						warnings.push(`bounds ${s}`);
					for (const { r: t, s: u } of items.slice(i + 1))
						if (
							Math.min(t.right, r.right) - Math.max(t.left, r.left) > 1 &&
							Math.min(t.bottom, r.bottom) - Math.max(t.top, r.top) > 2
						)
							warnings.push([s, u]);
				}
				if (document.documentElement.scrollWidth > innerWidth + 1)
					warnings.push("overflow");
				return warnings;
			});
			assert.deepEqual(issues, [], `${key} ${width}`);
		};
		await tab(1);
		await p.locator(".fc-socket").first().waitFor();
		await p.evaluate(() => document.fonts.ready);
		await shot("control");
		const pins = p.locator(".fc-socket");
		const activate = async (el, key = "Enter") =>
			touch ? el.tap() : el.press(key);
		assert.equal(await pins.count(), 7);
		assert.equal(await p.locator(".fc-reading").count(), 0);
		await take();
		assert.equal(
			await p.locator(".fc-reading").textContent(),
			`${voltage(p0.chatter, initialLeads).toFixed(2)} V AC`,
		);
		await shot("held");
		if (touch) {
			const zoom = p.locator(".fp-zoom");
			await zoom.tap();
			await p.waitForFunction(
				() => {
					const el = document.querySelector(".fp-plate");
					return el?.clientWidth > el?.parentElement?.clientWidth;
				},
				null,
				{ timeout: 2000 },
			);
			await shot("zoomed");
			await zoom.tap();
			await p.waitForFunction(
				() =>
					document.querySelector(".fp-zoom")?.getAttribute("aria-pressed") ===
					"false",
				null,
				{ timeout: 2000 },
			);
		}
		await activate(pins.nth(6));
		await shot("X9");
		assert.equal(await p.locator(".fc-reading").count(), 0);
		await activate(pins.nth(6), "Space");
		await shot("both");
		await take();
		assert.equal(await p.locator(".fc-reading").textContent(), "0.00 V AC");
		for (let i = 0; i < 6; i++) {
			await activate(pins.nth(i));
			assert.equal(await pins.nth(i).getAttribute("aria-pressed"), "true");
		}
		if (width === 1440) {
			for (const [red, a] of nodes.entries())
				for (const [black, b] of nodes.entries()) {
					await activate(pins.nth(red));
					await activate(pins.nth(black));
					for (const loZ of [false, true]) {
						const mode = p.getByRole("button", { name: /10 MΩ|3 kΩ/ }).first();
						if (loZ) await mode.click();
						if (!(await p.locator(".fc-reading").count())) await take();
						const val = voltage(p0.chatter, {
							...initialLeads,
							red,
							black,
							loZ,
						});
						assert.equal(
							await p.locator(".fc-reading").textContent(),
							`${val.toFixed(2)} V AC`,
						);
						if (loZ) await mode.click();
					}
					const target = plate.locator("text").filter({ hasText: "COM ·" });
					assert.ok(
						(await target.textContent()).includes(`V · ${a}COM · ${b}`),
					);
					if (
						(red === 0 && black === 1) ||
						(red === 1 && black === 2) ||
						(red === 6 && black === 0) ||
						(red === 0 && black === 0)
					)
						await shot(`pair-${a}-${b}`);
					const warnings = await plate.evaluate((svg) => {
						const label = Array.from(svg.querySelectorAll("text"), (el) => ({
							txt: el.textContent,
							r: el.getBoundingClientRect(),
						}));
						const collisions = new Set();
						for (const path of svg.querySelectorAll(
							'g[pointer-events="none"] > path:first-child',
						)) {
							const length = path.getTotalLength();
							for (let i = 0; i < length; i += 2) {
								const { x, y } = path
									.getPointAtLength(i)
									.matrixTransform(path.getScreenCTM());
								for (const { txt, r } of label)
									if (
										x >= r.left - 2 &&
										x <= r.right + 2 &&
										y >= r.top - 2 &&
										y <= r.bottom + 2
									)
										collisions.add(txt);
							}
						}
						return [...collisions];
					});
					if (warnings.length > 0)
						errors.push(`${a} / ${b} overlaps ${warnings.join(" ")}`);
				}
			await p
				.locator(".fp-instrument")
				.getByRole("button", { name: "A", exact: true })
				.click();
			assert.match(await plate.textContent(), /Wrong jack/);
			assert.equal(await p.locator(".fc-reading").count(), 0);
			await shot("wrong-jack");
			await p
				.locator(".fp-instrument")
				.getByRole("button", { name: "V / Ω", exact: true })
				.click();
		}
		await tab(3);
		await shot("cycle");
		const states = p.locator(".fc-state");
		assert.equal(await states.count(), 4);
		for (let i = 0; i < 4; i++) {
			await activate(states.nth(i));
			assert.equal(await states.nth(i).getAttribute("aria-pressed"), "true");
			assert.doesNotMatch(await plate.textContent(), /barG|kJ\/kg|°C/);
		}
		await activate(states.nth(3), "Space");
		await take();
		await shot("cycle-held");
		assert.ok((await plate.textContent()).includes((p0.h1 - p0.h4).toFixed(2)));
		for (let i = 0; i < 4; i++) {
			await activate(states.nth(i));
			await shot(`process-${i + 1}`);
			const s = await plate.textContent();
			assert.ok(
				s.includes(`${p0.w.low.toFixed(2)} barG`) &&
					s.includes(`${p0.w.high.toFixed(2)} barG`),
			);
			if (i === 1) assert.doesNotMatch(s, /kJ\/kg/);
			else assert.ok(s.includes((i === 0 ? p0.h1 : p0.h4).toFixed(2)));
		}

		if (width === 1440) {
			const desk = "field-master:dispatch:1";
			const job = newJob(0, 1);
			assert.equal(plant(job).chatter, true);
			// Change only this test browser's saved training session.
			await p.evaluate(
				({ desk, job, leads }) => {
					const state = JSON.parse(localStorage.getItem(desk));
					localStorage.setItem(
						desk,
						JSON.stringify({
							...state,
							job,
							point: "volts",
							layer: "控制回路",
							leads,
						}),
					);
				},
				{ desk, job, leads: initialLeads },
			);
			await p.reload();
			await take();
			const slider = p.getByRole("slider", { name: "Log cursor" });
			const checkTrace = async (red, black, second) => {
				const expected = voltage(true, { ...initialLeads, red, black, second });
				assert.equal(
					await p.locator(".fc-reading").textContent(),
					`${expected.toFixed(2)} V AC`,
				);
				assert.ok(
					(await p.locator(".fp-lcd").innerText()).includes(
						`${expected.toFixed(2)} V AC`,
					),
				);
				assert.equal(await p.locator(".fp-trace polyline").count(), 1);
				const dot = p.locator(".fp-trace circle");
				assert.equal(Number(await dot.getAttribute("cx")), 28 + second * 19.5);
				assert.ok(
					Math.abs(Number(await dot.getAttribute("cy")) - (60 - expected * 2)) <
						0.001,
				);
			};
			const checkEmpty = async () => {
				assert.equal(await p.locator(".fc-reading").count(), 0);
				assert.equal(await p.locator(".fp-trace polyline").count(), 0);
			};
			for (let second = 3; second <= 9; second++) {
				if (second > 3) await slider.press("ArrowRight");
				await checkTrace(4, 5, second);
				if (second === 7) await shot("coil-dip");
			}
			await activate(pins.nth(2));
			await activate(pins.nth(3));
			await checkEmpty();
			await take();
			await slider.press("ArrowLeft");
			await checkTrace(2, 3, 8);
			await shot("feed-spike");
			await activate(pins.nth(4));
			await activate(pins.nth(5));
			await checkTrace(4, 5, 8);
			await activate(pins.nth(2));
			await activate(pins.nth(3));
			await checkTrace(2, 3, 8);
			await p.evaluate((key) => {
				const state = JSON.parse(localStorage.getItem(key));
				state.job.stage = "retest";
				state.job.round++;
				localStorage.setItem(key, JSON.stringify(state));
			}, desk);
			await p.reload();
			await pins.first().waitFor();
			await checkEmpty();
			await activate(pins.nth(4));
			await activate(pins.nth(5));
			await checkEmpty();
			console.log(
				"PASS 7–8 s coil dip + contact drop, separate captures, prior-round isolation",
			);
		}
		await p.close();
		console.log("PASS", width, lang);
	}
	assert.deepEqual(errors, []);
	console.log(
		"PASS 49 lead pairs × 2 impedances, 4 R134a states, interlocks, keyboard, touch, zoom, bounds, network",
	);
} finally {
	await browser.close();
}
