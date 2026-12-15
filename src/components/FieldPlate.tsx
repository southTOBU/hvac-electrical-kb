import { useId, useMemo, useState } from "react";
import { FIELD_ENGINE_EN } from "../data/enUiPacks";
import {
	type Job,
	type Leads,
	type Point,
	plant,
	points,
} from "../engines/field";
import { useLanguage } from "../language";
import { Control, Refrigerant } from "./FieldCircuits";
import { SchematicTarget } from "./SchematicTarget";
import "./FieldPlate.css";

export const layers = ["剖面", "控制回路", "热像", "冷媒", "声振"] as const;
export type Layer = (typeof layers)[number];
const LAYER_EN: Record<Layer, string> = {
	剖面: "Plant",
	控制回路: "Control",
	热像: "IR",
	冷媒: "Circuit",
	声振: "Sound",
};

const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
const steel = "#a4b4c1";
const ice = "#73c5ff";
const ret = "#c9af90";
const air = "#99dbd9";
const light = "#edf1f3";
const inset = "#11171d";

function AirHandler({
	id,
	job,
	point,
	choose,
}: {
	id: string;
	job: Job;
	point: Point;
	choose: (point: Point) => void;
}) {
	const { pick } = useLanguage();
	const shell = `url(#${id}-steel)`;
	const brass = `url(#${id}-copper)`;
	const temp = job.log
		.find((e) => e.round === job.round && e.point === "temp")
		?.value.match(/-?\d+(?:\.\d+)?/g);
	return (
		<>
			<defs>
				<linearGradient id={`${id}-steel`} x2="0" y2="1">
					<stop stopColor="#e2e8ee" />
					<stop offset=".13" stopColor="#899eaa" />
					<stop offset=".5" stopColor="#576671" />
					<stop offset=".83" stopColor="#293845" />
					<stop offset="1" stopColor="#788b9d" />
				</linearGradient>
				<linearGradient id={`${id}-copper`} x2="0" y2="1">
					<stop stopColor="#935d3e" />
					<stop offset=".3" stopColor="#f7d3ab" />
					<stop offset=".67" stopColor="#ba7d56" />
					<stop offset="1" stopColor="#693b2a" />
				</linearGradient>
				<pattern
					id={`${id}-pleats`}
					width="9"
					height="12"
					patternUnits="userSpaceOnUse"
					patternTransform="skewX(-6)"
				>
					<rect width="9" height="12" fill="#596974" />
					<path d="M1 0V12M3 0V12" stroke="#c7cac4" strokeWidth="2" />
					<path d="M8 0V12" stroke="#283742" strokeWidth="2" />
				</pattern>
			</defs>
			<g strokeLinejoin="round" stroke="#80909d">
				<path d="M22 141H698V221H22" fill="#1c2b34" />
				<path d="M27 136H693V141H27ZM27 221H693V226H27Z" fill={shell} />
				<path d="M86 117L115 101H590L562 117Z" fill="#51616d" />
				<path d="M562 117L590 101V229L562 245Z" fill="#34444f" />
				{seq(6).map((i) => (
					<path
						key={i}
						d={`M568 ${143 + i * 14}l16 -9`}
						stroke="#101920"
						strokeWidth="5"
					/>
				))}
				<rect x="86" y="117" width="476" height="128" fill="#0d141a" />
				<path d="M86 117H562V124H86ZM86 238H562V245H86Z" fill={shell} />
				{[86, 202, 367, 555].map((x) => (
					<g key={x} transform={`translate(${x} 117)`}>
						<rect width="7" height="128" fill={shell} />
						{[4, 124].map((y) => (
							<circle key={y} cx="3.5" cy={y} r="2" fill="#141f25" />
						))}
					</g>
				))}
				<path d="M99 245v8h58v-8M493 245v8h56v-8" fill={shell} />
				<rect
					x="104"
					y="132"
					width="87"
					height="98"
					fill={`url(#${id}-pleats)`}
					stroke={steel}
					strokeWidth="4"
				/>
				<path
					d="M106 134L189 228M189 134L106 228"
					stroke="#354650"
					strokeWidth="3"
				/>
				<path d="M106 134L189 228M189 134L106 228" stroke={steel} />
				<rect x="230" y="134" width="116" height="92" fill="#1e303e" />
				{seq(33).map((i) => (
					<path key={i} d={`M${232 + i * 3.5} 135v90`} stroke="#8299a8" />
				))}
				{seq(6).map((i) => (
					<g key={i} transform={`translate(232 ${139 + i * 15})`}>
						<path
							d="M0 0H112a4 4 0 0 1 0 8H0a4 4 0 0 1 0 -8"
							stroke={brass}
							strokeWidth="4"
							fill="none"
						/>
						<circle r="2.8" fill="#f2c293" stroke="#785037" />
					</g>
				))}
				<path d="M220 134V227M356 134V227" strokeWidth="6" stroke={steel} />
				<path d="M227 139H220M348 222H356" stroke={brass} strokeWidth="5" />
				<path d="M392 238l17 -18h105l16 18Z" fill={shell} />
				<g transform="translate(461 181)">
					<circle r="56" fill={shell} />
					<circle r="49" fill="#0c141a" stroke="#dae0e2" strokeWidth="2" />
					{seq(12).map((i) => (
						<g key={i} transform={`rotate(${i * 30})`}>
							<path
								d="M-4 -12Q-27 -29 -10 -44L1 -45Q-15 -27 4 -13Z"
								fill={shell}
								stroke="#aabdc9"
								strokeWidth=".75"
							/>
							<circle cy="-53" r="1.6" stroke="#69767e" fill={inset} />
						</g>
					))}
					<circle r="16" fill={shell} />
					<circle r="9" fill={inset} />
					<path d="M-6 -3L0 -7L6 -3V3L0 7L-6 3Z" fill={shell} />
				</g>
			</g>
			{[31, 614].map((x) => (
				<g
					key={x}
					transform={`translate(${x} 181)`}
					fill="none"
					stroke={air}
					strokeWidth="2.2"
				>
					{[-19, 0, 19].map((y) => (
						<path key={y} d={`M0 ${y}h${x === 31 ? 39 : 68}m-8 -6l8 6 -8 6`} />
					))}
				</g>
			))}
			<g fill="none" strokeWidth="6" strokeLinejoin="round">
				<path d="M535 303H107V273H356V214" stroke={ice} />
				<path d="M220 145V258H349 Q356 244 363 258H535" stroke={ret} />
			</g>
			<g fill="none" stroke={inset} strokeWidth="2">
				<path d="M438 253l7 5 -7 5M286 268l7 5 -7 5M395 298l-7 5 7 5" />
				<path
					d="M438 253l7 5 -7 5M286 268l7 5 -7 5M395 298l-7 5 7 5"
					stroke={light}
					strokeWidth="1"
				/>
			</g>
			<g stroke={steel}>
				<rect x="529" y="251" width="144" height="60" rx="4" fill="#1d2832" />
				{[256, 282].map((y) => (
					<g key={y} transform={`translate(536 ${y})`}>
						<rect width="130" height="22" rx="10" fill={shell} />
						<path
							d="M13 0V22M18 0V22M112 0V22M117 0V22"
							stroke="#27323a"
							strokeWidth="2"
						/>
					</g>
				))}
				<circle cx="232" cy="303" r="13" fill={inset} />
				<path d="M240 293l-19 10 19 10Z" fill={ice} />
				<path d="M150 293V313M158 293V313" strokeWidth="3" />
				<path d="M141 303V317H167V303" strokeDasharray="3 2" fill="none" />
				<path d="M472 248V268M472 293V313" strokeWidth="3" />
				<circle cx="472" cy="258" r="5" fill={ret} />
				<circle cx="472" cy="303" r="5" fill={ice} />
			</g>
			<text x="401" y="282" fill={ret} className="fp-fig">
				CHWR
			</text>
			<text x="285" y="296" fill={ice} className="fp-fig">
				CHWS
			</text>
			{temp?.length ? (
				<>
					<text
						x="401"
						y="300"
						textAnchor="middle"
						className="fp-fig fp-pipe-value"
						fill={ret}
						data-water-reading="return"
					>
						{temp[0]} °C
					</text>
					<text
						x="285"
						y="327"
						textAnchor="middle"
						className="fp-fig fp-pipe-value"
						fill={ice}
						data-water-reading="supply"
					>
						{temp[1]} °C
					</text>
				</>
			) : null}
			<SchematicTarget
				data-pipe-hit="return"
				className="fp-pipe-hit"
				aria-label={pick(
					"CHWR return-water temperature point",
					"CHWR 回水温度",
				)}
				aria-pressed={point === "temp"}
				onClick={() => choose("temp")}
			>
				<path
					d="M220 145V258H349 Q356 244 363 258H529"
					fill="none"
					stroke="transparent"
					strokeWidth="24"
				/>
			</SchematicTarget>
			<SchematicTarget
				data-pipe-hit="supply"
				className="fp-pipe-hit"
				aria-label={pick(
					"CHWS supply-water temperature point",
					"CHWS 供水温度",
				)}
				aria-pressed={point === "temp"}
				onClick={() => choose("temp")}
			>
				<path
					d="M529 303H107V273H356V214"
					fill="none"
					stroke="transparent"
					strokeWidth="24"
				/>
			</SchematicTarget>
		</>
	);
}

const palette = [
	"#2742a1",
	"#5669fa",
	"#9c49b7",
	"#ed5464",
	"#ff9c39",
	"#fff4a1",
];
function pixel(t: number) {
	const a = Math.min(4.999, Math.max(0, (t - 20) / 12)),
		k = Math.floor(a);
	const channel = (n: number, j: number) =>
		Number.parseInt(palette[n].slice(j, j + 2), 16);
	return `rgb(${[1, 3, 5].map((j) => Math.round(channel(k, j) + (a - k) * (channel(k + 1, j) - channel(k, j)))).join(",")})`;
}
export type Spot = "L1" | "L2" | "delta";
type SpotSelection = { spot: Spot; inspect: (key: Spot) => void };
export function ThermalSummary({ spot, temp }: { spot: Spot; temp?: number }) {
	const { pick } = useLanguage();
	const measured = temp !== undefined;
	const value = !measured
		? pick("Awaiting sample", "待采样")
		: spot === "delta"
			? "L1 − L2 = " + (temp - 27).toFixed(2) + " K"
			: spot + " · " + (spot === "L1" ? temp : 27).toFixed(2) + " °C";
	const hint =
		spot === "L1"
			? pick("Compare at equal current.", "在相近电流下比较温升。")
			: spot === "L2"
				? pick("Match emissivity and angle.", "核对发射率和观察角度。")
				: measured
					? pick("Compare at the same load.", "先确认两相负载可比。")
					: pick("Choose L1, L2 or ΔT.", "点选观察相、参照相或温差。");
	return (
		<div className="fp-ir-summary" data-ir-summary="" aria-live="polite">
			<strong>{value}</strong>
			<span>{hint}</span>
		</div>
	);
}
function Thermal({
	id,
	temp,
	spot,
	inspect,
}: { id: string; temp?: number } & SpotSelection) {
	const { pick } = useLanguage();
	const paired = spot === "delta";
	const note = paired
		? pick(
				"ΔT = L1 − L2. Compare current under the same load.",
				"ΔT = L1 − L2。结合相同负载下的电流判断温差。",
			)
		: spot === "L1"
			? pick(
					"L1 is the test pole. Check its load before judging heat.",
					"L1 是观察相。电流相近时，再看接点有无额外温升。",
				)
			: pick(
					"L2 is the reference. Match surface, angle and emissivity.",
					"L2 是参照相。比较前先核对材质、视角和发射率。",
				);
	return (
		<>
			<defs>
				<linearGradient id={`${id}-scale`} x1="0" y1="1" x2="0" y2="0">
					{palette.map((c, i) => (
						<stop key={c} stopColor={c} offset={i / 5} />
					))}
				</linearGradient>
				{[temp, 27].map((t, i) => (
					<radialGradient
						key={i === 0 ? "L1" : "L2"}
						id={`${id}-ir${i}`}
						cx=".5"
						cy=".42"
						r=".62"
					>
						<stop stopColor={pixel(t ?? 20)} />
						<stop offset=".23" stopColor={pixel(t ?? 20)} />
						<stop offset="1" stopColor="#23274a" />
					</radialGradient>
				))}
			</defs>
			{(["L1", "L2", "delta"] as const).map((key, i) => (
				<SchematicTarget
					key={key}
					className="fp-target fp-station"
					data-ir={key}
					transform={`translate(${24 + i * 132} 79)`}
					aria-label={
						key === "delta"
							? pick("Compare poles, L1 minus L2", "比较两相，L1 减 L2")
							: key
					}
					aria-pressed={spot === key}
					onClick={() => inspect(key)}
				>
					<rect className="fp-key" width="116" height="42" y="-21" rx="3" />
					<text x="58" y="5" textAnchor="middle">
						{
							[
								pick("L1 Test", "L1 观察"),
								pick("L2 Ref", "L2 参照"),
								pick("ΔT Pair", "ΔT 对比"),
							][i]
						}
					</text>
					{i < 2 ? (
						<rect
							x={21 - i * 17}
							y="46"
							width="104"
							height="134"
							rx="6"
							fill="transparent"
							stroke={spot === key ? "#bce8fb" : "transparent"}
							strokeWidth="2"
						/>
					) : (
						<rect x="212" y="122" width="195" height="40" fill="transparent" />
					)}
				</SchematicTarget>
			))}
			<g pointerEvents="none">
				<path d="M24 129H400V278H24Z" fill="#171d24" stroke="#485563" />
				<path
					d="M24 148V129H44M380 129H400V148M24 258V278H44M380 278H400V258"
					fill="none"
					stroke={light}
					strokeWidth="2"
				/>
				{[temp, 27, undefined].map((value, i) => {
					const active = temp !== undefined && value !== undefined;
					return (
						<g
							key={["L1", "L2", "L3"][i]}
							opacity={paired || spot === `L${i + 1}` || i === 2 ? 1 : 0.5}
							transform={`translate(${97 + 115 * i} 195)`}
						>
							<path
								d="M-12 -77V-38H12V-77M-12 63V94H12V63"
								fill="#485464"
								stroke={steel}
							/>
							<path
								d="M-48 -43L-36 -55H36L48 -43V64H-48Z"
								stroke={steel}
								fill={active ? `url(#${id}-ir${i})` : "#263340"}
							/>
							{[-29, 46].map((y) => (
								<g key={y} transform={`translate(0 ${y})`}>
									<circle r="12" fill={inset} opacity=".4" stroke={steel} />
									<path d="M-8 0H8M0 -8V8" stroke={steel} strokeWidth="2" />
								</g>
							))}
							<text
								y="27"
								textAnchor="middle"
								className="fp-fig"
								stroke={inset}
								strokeWidth="3"
								paintOrder="stroke"
							>
								L{i + 1}
							</text>
							{i < 2 && (paired || spot === `L${i + 1}`) && (
								<path
									d="M-15 -5H-5M5 -5H15M0 -20V-10M0 0V10"
									stroke={light}
									strokeWidth="2"
								/>
							)}
						</g>
					);
				})}
				<rect
					x="428"
					y="144"
					width="13"
					height="120"
					fill={`url(#${id}-scale)`}
				/>
				{[80, 60, 40, 20].map((v, i) => (
					<g key={v} transform={`translate(442 ${144 + 40 * i})`}>
						<path d="M0 0H7" stroke={steel} />
						<text x="12" y="5" className="fp-fig">
							{v}
						</text>
					</g>
				))}
				<text x="424" y="129" className="fp-fig">
					°C
				</text>
				<text x="507" y="136">
					{pick("KM1 · Case", "KM1 · 外壳点温")}
				</text>
				{[
					temp,
					temp !== undefined ? 27 : undefined,
					temp !== undefined ? temp - 27 : undefined,
				].map((v, i) => (
					<g
						key={["L1", "L2", "dT"][i]}
						transform={`translate(506 ${164 + 31 * i})`}
					>
						<text
							className="fp-fig"
							fill={spot === ["L1", "L2", "delta"][i] ? air : steel}
						>
							{["L1", "L2", "ΔT"][i]}
						</text>
						<text className="fp-fig" textAnchor="end" x="180" fill={light}>
							{v === undefined ? "—" : v.toFixed(2)} {i === 2 ? "K" : "°C"}
						</text>
					</g>
				))}
				<path d="M506 202H687" stroke="#4b5762" />
				<text x="506" y="257" fill={steel}>
					{pick("L3 · no data", "L3 · 未采集")}
				</text>
				<path d="M24 305H696" stroke="#37404a" />
				<text x="24" y="333" className="fp-title" aria-live="polite">
					{note}
				</text>
				<text x="24" y="358" fill={steel}>
					{temp === undefined
						? pick(
								"Record both spots together. L3 has no reading.",
								"记录后同时显示两点温度。L3 没有采样。",
							)
						: pick(
								"The scale shows case temperature. A warm spot alone cannot prove a fault.",
								"色标表示外壳温度。仅凭热斑无法确认故障。",
							)}
				</text>
			</g>
		</>
	);
}

// Peak envelope of the damped oscillators in listenPlant, before the playback volume ramp.
// The sound is synthesized, so neither amplitude nor frequency is a measured vibration level.
function envelope(chatter: boolean, zoom: boolean) {
	const start = zoom ? 0.48 : 0,
		duration = zoom ? 0.24 : 2.4;
	const tone = (t: number, f: number, d: number, a: number) =>
		t < 0 || t >= d
			? 0
			: a * (0.0001 / a) ** (t / d) * Math.sin(2 * Math.PI * f * t);
	return seq(640)
		.map((i) => {
			let lo = 0,
				hi = 0;
			const steps = zoom ? 12 : 90;
			for (let j = 0; j < steps; j++) {
				const t = start + (duration * (i + j / steps)) / 640;
				let v = 0;
				for (const f of [50, 100, 150, 301]) v += tone(t, f, 5, 0.9);
				if (chatter && t >= 0.5 && t < 1.38) {
					const offset = (t - 0.5) % 0.11;
					v += tone(offset, 760, 0.085, 1) + tone(offset, 1830, 0.04, 0.6);
				}
				lo = Math.min(lo, v);
				hi = Math.max(hi, v);
			}
			return `M${40 + i} ${(201 - hi * 21).toFixed(1)}V${(201 - lo * 21).toFixed(1)}`;
		})
		.join("");
}
function Sound({ chatter }: { chatter?: boolean }) {
	const { pick } = useLanguage();
	const [zoom, setZoom] = useState(false);
	const ready = chatter !== undefined;
	const trace = useMemo(
		() => (chatter === undefined ? "" : envelope(chatter, zoom)),
		[chatter, zoom],
	);
	return (
		<>
			<text x="38" y="85" fill={steel}>
				{pick("Synthesized audio · relative amplitude", "合成声源 · 相对振幅")}
			</text>
			{ready &&
				(["full", "detail"] as const).map((key, i) => (
					<SchematicTarget
						key={key}
						className="fp-target fp-station"
						data-wave={key}
						transform={`translate(${i ? 495 : 376} 80)`}
						onClick={() => setZoom(i === 1)}
						aria-pressed={zoom === (i === 1)}
						aria-label={
							i
								? pick("Zoom to 0.48–0.72 seconds", "细看 0.48 至 0.72 秒波形")
								: pick("Full trace", "恢复全段波形")
						}
					>
						<rect
							className="fp-key"
							width={i ? 185 : 110}
							height="42"
							y="-21"
							rx="3"
						/>
						<text textAnchor="middle" x={i ? 92.5 : 55} y="5">
							{i
								? pick("Detail · 0.48–0.72 s", "细看 0.48–0.72 s")
								: pick("Full trace", "全段 2.4 s")}
						</text>
						{!zoom && i === 1 && (
							<rect
								x="-327"
								y="58"
								width="64"
								height="128"
								stroke={air}
								strokeDasharray="4 3"
								fill="#183d43"
							/>
						)}
					</SchematicTarget>
				))}
			<g pointerEvents="none">
				{ready && !zoom && (
					<path
						d="M168 136V119H232V136M232 119H587V104"
						stroke={air}
						strokeDasharray="4 3"
						fill="none"
					/>
				)}
				<g stroke="#3b4853">
					{seq(5).map((i) => (
						<path key={i} d={`M40 ${138 + i * 32}H680`} />
					))}
					{seq(17).map((i) => (
						<path key={i} d={`M${40 + i * 40} 138V266`} />
					))}
				</g>
				{seq(5).map((i) => (
					<text
						key={i}
						x={40 + i * 160}
						y="289"
						textAnchor="middle"
						className="fp-fig"
					>
						{zoom ? (0.48 + i * 0.06).toFixed(2) : (i * 0.6).toFixed(1)} s
					</text>
				))}
				{ready ? (
					<path d={trace} fill="none" stroke={air} strokeWidth="1.1" />
				) : (
					<text
						x="360"
						y="206"
						textAnchor="middle"
						stroke={inset}
						strokeWidth="8"
						paintOrder="stroke"
					>
						{pick(
							"Record the survey to display the signal.",
							"记录五感巡检后显示波形",
						)}
					</text>
				)}
				<text x="40" y="329" className="fp-title">
					{!ready
						? pick(
								"Listen for short impacts over the fan tone.",
								"听稳定的风机声中有没有短促的敲击声。",
							)
						: chatter
							? pick(
									"Repeated impacts · verify with the control voltage log.",
									"听到间歇拍击，调取控制电压记录交叉核对。",
								)
							: pick(
									"Steady tone · compare airflow with the pressure drop.",
									"运行声平稳，结合风量和压差继续判断。",
								)}
				</text>
				<text x="40" y="355" fill={steel}>
					{pick(
						"Relative signal only. No calibrated vibration measurement.",
						"图示合成声源的相对幅度，无法据此判定机械振动等级。",
					)}
				</text>
			</g>
		</>
	);
}

type PlateProps = SpotSelection & {
	job: Job;
	layer: Layer;
	point: Point;
	choose: (p: Point) => void;
	leads: Leads;
	pin: (n: number) => void;
	captured: boolean;
};
const stations: [Point, number, number, string, string][] = [
	["filter", 148, 70, "F1 滤网", "F1 Filter"],
	["coil", 288, 70, "HX1 盘管", "HX1 Coil"],
	["clamp", 461, 70, "M1 风机", "M1 Fan"],
	["hood", 640, 70, "送风口", "Supply Air"],
	["water", 154, 348, "水流量", "Water Flow"],
	["temp", 410, 348, "回水 / 供水", "Ret / Sup"],
	["refrigerant", 602, 348, "CH-01", "CH-01"],
];
function Selectors({
	job,
	point,
	choose,
}: Pick<PlateProps, "point" | "choose" | "job">) {
	const { zh, pick } = useLanguage();
	return (
		<>
			{stations.map(([k, x, y, nameZh, nameEn], index) => {
				const label = zh ? nameZh : nameEn;
				const raw = job.log.find(
					(e) => e.point === k && e.round === job.round,
				)?.value;
				const sample = raw?.split(" · ")[0];
				const value =
					k === "refrigerant"
						? sample
							? pick("Recorded", "已记录")
							: undefined
						: sample?.replace(" / ", "/");
				const name = zh ? points[k][0] : FIELD_ENGINE_EN.points[k][0];
				const line = [
					"M0 17V28L-50 48V83M0 28L50 48V83",
					"M0 17V28L-74 48V83M0 28L74 48V83",
					"M0 17V54",
					"M0 17V70",
					"M0 -17V-31",
					"M0 -17V-28H62V-45M62 -45V-90",
					"M0 -17V-37",
				][index];
				return (
					<SchematicTarget
						key={k}
						className="fp-target fp-station"
						transform={`translate(${x} ${y})`}
						onClick={() => choose(k)}
						aria-label={
							(zh ? `选取${name} · ${label}` : `Select ${name} · ${label}`) +
							(value ? ` · ${value}` : "")
						}
						aria-pressed={point === k}
					>
						<g
							className="fp-leader"
							pointerEvents="none"
							stroke={steel}
							fill="none"
						>
							<path d={line} stroke={inset} strokeWidth="3" />
							<path d={line} strokeDasharray="3 2" />
							{index < 2 &&
								[-1, 1].map((s) => (
									<circle
										key={s}
										cx={s * (index === 0 ? 50 : 74)}
										cy="83"
										r="3"
										fill={inset}
										strokeWidth="2"
									/>
								))}
						</g>
						{index < 4 && (
							<rect
								x="-51"
								y="53"
								width="102"
								height="110"
								fill="transparent"
							/>
						)}
						<rect x="-62" y="-25" width="124" height="50" fill="transparent" />
						<rect
							className="fp-key"
							x="-59"
							y={value ? -23 : -17}
							width="118"
							height={value ? 46 : 34}
							rx="3"
						/>
						<text y={value ? -4 : 5.5} textAnchor="middle">
							{label}
						</text>
						{value && (
							<text
								data-on-plate={k}
								textAnchor="middle"
								y="14"
								fill={air}
								className="fp-sample"
							>
								{value}
							</text>
						)}
					</SchematicTarget>
				);
			})}
		</>
	);
}

export function FieldPlate({
	job,
	layer,
	point,
	choose,
	leads,
	pin,
	spot,
	inspect,
	captured,
}: PlateProps) {
	const { zh, pick } = useLanguage();
	const id = useId();
	const p = plant(job);
	const heat = layer === "热像";
	const sound = layer === "声振";
	const ready =
		captured &&
		(!heat || point === "infrared") &&
		(!sound || point === "survey");
	return (
		<svg
			viewBox="0 0 720 378"
			className="fp-plate fp-section"
			aria-label={`AHU-03 · ${zh ? layer : LAYER_EN[layer]}`}
		>
			<title>
				{pick(
					"Synthetic training schematic. Use Tab and Enter to pick test targets, or choose them in the instrument tray.",
					"合成机组训练图。用 Tab 和回车选择标注，或在仪表区选择同一测点。",
				)}
			</title>
			<defs>
				<pattern
					id={`${id}-grid`}
					width="24"
					height="24"
					patternUnits="userSpaceOnUse"
				>
					<path d="M0 24V0H24" fill="none" stroke="#212930" strokeWidth=".9" />
				</pattern>
			</defs>
			<rect
				width="720"
				height="378"
				fill={`url(#${id}-grid)`}
				pointerEvents="none"
			/>
			{layer === "控制回路" ? (
				<Control
					p={p}
					leads={leads}
					pin={pin}
					captured={captured && point === "volts"}
				/>
			) : layer === "冷媒" ? (
				<Refrigerant p={p} captured={captured && point === "refrigerant"} />
			) : (
				<>
					<text x="22" y="28" className="fp-title">
						{heat
							? pick("KM1 · Synthetic IR", "KM1 · 合成热像")
							: sound
								? pick("AHU-03 · Sound", "AHU-03 · 声源听诊")
								: pick("AHU-03 · Air & chilled water", "AHU-03 · 风路与冷冻水")}
					</text>
					<text x="698" y="28" textAnchor="end" fill={ready ? air : steel}>
						{zh ? points[point][0] : FIELD_ENGINE_EN.points[point][0]} ·{" "}
						{ready ? pick("Held", "已冻结") : pick("Standby", "待取样")}
					</text>
					<path d="M22 42H698" stroke="#37404a" />
					{heat ? (
						<Thermal
							spot={spot}
							inspect={inspect}
							id={id}
							temp={ready ? p.temp : undefined}
						/>
					) : sound ? (
						<Sound key={job.round} chatter={ready ? p.chatter : undefined} />
					) : (
						<AirHandler id={id} job={job} point={point} choose={choose} />
					)}
					{layer === "剖面" && (
						<Selectors job={job} point={point} choose={choose} />
					)}
				</>
			)}
		</svg>
	);
}
