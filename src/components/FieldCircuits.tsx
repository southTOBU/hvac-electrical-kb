import { useState } from "react";
import { nodes, type plant, voltage, type Leads } from "../engines/field";
import { useLanguage } from "../language";
import { SchematicTarget } from "./SchematicTarget";
import "../styles/field-circuits.css";

type Snapshot = { p: ReturnType<typeof plant>; captured: boolean };
const paper = "#eceae3";
const ground = "#101317";
const metal = "#a7b6c6";
const hot = "#ff796b";
const cold = "#62caff";
const faint = "#37404a";

function Legend({ title, status }: { title: string; status: string }) {
	return (
		<>
			<text x="22" y="28" fontWeight="700" fontSize="16">
				{title}
			</text>
			<text x="698" y="28" textAnchor="end" fill={metal}>
				{status}
			</text>
			<path d="M22 42H698 M22 330H698" stroke={faint} />
		</>
	);
}

const terminals = [60, 180, 300, 420, 540, 660, 158];
const level = (n: number) => (n === 6 ? 257 : 151);

// A shared test socket accepts both probes. Draw separate tips, even at zero span.
function Lead({
	terminal,
	common,
	shared,
}: {
	terminal: number;
	common: boolean;
	shared: boolean;
}) {
	const offset = shared ? (common ? -1 : 1) : terminal === 0 ? 1 : 0;
	const x = terminals[terminal] + offset * 11;
	const y = level(terminal);
	const jack = common ? 308 : 412;
	const line =
		terminal === 6
			? `M${x} 289 C ${x} 358 ${x + 43} 196 ${jack} 306`
			: `M${x} ${y + 39} C ${x} ${y + (terminal === 0 ? 80 : 106)} ${jack} 213 ${jack} 301`;
	const colour = common ? "#242b32" : "#e34539";
	const edge = common ? "#bac3cc" : hot;
	return (
		<g pointerEvents="none" fill="none">
			<path d={line} stroke={ground} strokeWidth="10" />
			<path d={line} stroke={edge} strokeWidth="5" />
			<path d={line} stroke={colour} strokeWidth="3" />
			<g transform={`translate(${x} ${y})`}>
				<path d={`M${-offset * 9} 2L0 21`} stroke={ground} strokeWidth="5" />
				<path d={`M${-offset * 9} 2L0 21`} stroke={paper} strokeWidth="2.6" />
				<path
					d="M-3 17H3L5 23V43L2 49H-2L-5 43V23Z"
					fill={colour}
					stroke={edge}
					strokeWidth="1.5"
				/>
				<path d="M-8 23H8M-4 34H4M-4 38H4" stroke={edge} strokeWidth="1.8" />
			</g>
			<circle
				cx={jack}
				cy="306"
				r="11"
				stroke={edge}
				strokeWidth="2"
				fill={ground}
			/>
			<circle cx={jack} cy="306" r="7" fill={colour} stroke={edge} />
		</g>
	);
}

export function Control({
	p,
	leads,
	pin,
	captured,
}: Snapshot & { leads: Leads; pin: (n: number) => void }) {
	const { pick } = useLanguage();
	const shared = leads.red === leads.black;
	const held = captured && !leads.amps;
	return (
		<g className="fp-circuits">
			<Legend
				title={pick(
					"T1 secondary · 24 V AC / 50 Hz",
					"T1 二次回路 · 24 V AC / 50 Hz",
				)}
				status={`${pick("Log cursor", "记录游标")} · ${leads.second} s`}
			/>
			<g stroke={metal} strokeWidth="1.8" fill="none">
				<path d="M60 151V69H342M378 69H660V151" />
				<circle cx="360" cy="69" r="18" fill={ground} stroke={paper} />
				<path d="M349 69C354 52 366 86 371 69" stroke={paper} />
				<path d="M60 151H29V257H86M97 257H158" strokeDasharray="5 4" />
				<path d="M86 245V269 M97 245V269" stroke={paper} strokeWidth="2.5" />
			</g>
			<g stroke={paper} strokeWidth="2.2" fill={ground}>
				<path d="M60 151H219 M261 151H459 M501 151H660" />
				<rect x="98" y="143" width="44" height="16" />
				<path d="M98 151H142" />
				{[240, 480].map((x) => (
					<g key={x} transform={`translate(${x} 151)`}>
						<path d="M-21 0L21 -8V0 M21 -8V-14" />
						<circle cx="-21" r="3.4" />
						<circle cx="21" r="3.4" />
					</g>
				))}
				<rect
					x="346"
					y="137"
					width="28"
					height="28"
					stroke={metal}
					strokeWidth="1"
				/>
				<circle cx="360" cy="151" r="9" />
				<path d="M354 157L366 145" />
				<rect x="577" y="135" width="46" height="32" />
			</g>
			<g textAnchor="middle" className="fc-id">
				{["FU1", "FR 95–96", "XT2", "SF 11–12", "KM1"].map((s, i) => (
					<text key={s} x={120 + i * 120} y="110">
						{s}
					</text>
				))}
			</g>
			<text x="46" y="293" fill={metal} className="fc-id">
				470 pF
			</text>
			<text x="286" y="312" textAnchor="end" className="fc-id">
				COM
			</text>
			<text x="435" y="312" fill={hot} className="fc-id">
				{leads.amps ? "A" : "V"}
			</text>
			{nodes.map((s, i) => {
				const red = i === leads.red;
				const com = i === leads.black;
				const y = level(i);
				return (
					<SchematicTarget
						key={s}
						className="fp-target fc-socket"
						onClick={() => pin(i)}
						aria-label={pick(`Terminal ${s}`, `端子 ${s}`)}
						aria-pressed={red || com}
						transform={`translate(${terminals[i]} ${y})`}
					>
						<rect x="-47" y="-44" width="94" height="94" fill="transparent" />
						<circle
							className="fc-halo"
							r="20"
							fill="none"
							stroke={paper}
							strokeWidth="1.5"
						/>
						<circle
							r="13"
							fill={ground}
							stroke={red ? hot : com ? paper : metal}
							strokeWidth="2"
						/>
						<circle
							r="7"
							fill={com ? "#262e36" : red ? hot : ground}
							stroke={com ? paper : red ? hot : metal}
							strokeWidth="2"
						/>
						<text
							x={i === 0 ? 24 : i === 5 ? -24 : i === 6 ? -35 : 0}
							y={i === 6 ? 21 : -22}
							textAnchor="middle"
							className="fc-id"
							fill={red ? hot : paper}
						>
							{s}
						</text>
					</SchematicTarget>
				);
			})}
			<Lead terminal={leads.black} shared={shared} common />
			<Lead terminal={leads.red} shared={shared} common={false} />
			<g aria-live="polite">
				<text x="22" y="359" className="fc-id">
					<tspan fill={hot}>
						{leads.amps ? "A" : "V"} · {nodes[leads.red]}
					</tspan>
					<tspan dx="19">COM · {nodes[leads.black]}</tspan>
					{!leads.amps && (
						<tspan fill={metal} dx="24">
							{leads.loZ ? "LoZ" : "Hi-Z"}
						</tspan>
					)}
				</text>
				<text
					x="698"
					y="359"
					textAnchor="end"
					className={held ? "fc-reading" : ""}
					fill={leads.amps ? hot : held ? "#f5a524" : metal}
				>
					{leads.amps
						? pick("Wrong jack · select V", "插孔错误 · 请改用 V 孔")
						: held
							? `${voltage(p.chatter, leads).toFixed(2)} V AC`
							: pick("Awaiting sample", "待取样")}
				</text>
			</g>
		</g>
	);
}

// Both heat exchangers are shown in section. A single path marks the shell-side
// change of state, while the horizontal, separate tube bank carries water.
function Exchanger({ condenser }: { condenser: boolean }) {
	const colour = condenser ? hot : cold;
	return (
		<g
			transform={`translate(360 ${condenser ? 104 : 268})`}
			stroke={metal}
			strokeWidth="1.5"
			fill={ground}
		>
			<rect x="-115" y="-20" width="230" height="40" rx="20" />
			<path d="M-94 -20V20 M94 -20V20 M-88 -20V20 M88 -20V20" />
			{[-13, -7, 0, 7, 13].map((y) => (
				<path key={y} d={`M-88 ${y}H88`} strokeWidth="1" stroke="#515f70" />
			))}
			<path
				d="M-115 0H-82L-71 -14L-51 14L-31 -14L-11 14L9 -14L29 14L49 -14L69 14L82 0H115"
				stroke={ground}
				strokeWidth="5"
				fill="none"
			/>
			<path
				d="M-115 0H-82L-71 -14L-51 14L-31 -14L-11 14L9 -14L29 14L49 -14L69 14L82 0H115"
				stroke={colour}
				strokeWidth="2.4"
				fill="none"
			/>
		</g>
	);
}

export function Refrigerant({ p, captured }: Snapshot) {
	const { pick } = useLanguage();
	const [state, select] = useState(0);
	const { w } = p;
	const stages = [
		{
			name: pick("Superheated gas", "吸气 · 过热蒸气"),
			x: 552,
			y: 268,
			label: pick("Evaporator outlet", "蒸发器出口"),
			note: pick(
				"Suction temperature = Tsat + superheat.",
				"吸气温度 = 低压侧饱和温度 + 过热度。",
			),
		},
		{
			name: pick("Discharge gas", "排气 · 高压蒸气"),
			x: 552,
			y: 104,
			label: pick("Compressor discharge", "压缩机排气口"),
			note: pick(
				"Work raises pressure and enthalpy.",
				"压缩机做功，蒸气压力与焓升高。",
			),
		},
		{
			name: pick("Subcooled liquid", "过冷液体"),
			x: 168,
			y: 104,
			label: pick("Condenser outlet", "冷凝器出口"),
			note: pick(
				"Liquid temperature = Tsat − subcooling.",
				"液管温度 = 高压侧饱和温度 − 过冷度。",
			),
		},
		{
			name: pick("Two-phase mix", "气液两相"),
			x: 168,
			y: 268,
			label: pick("Valve outlet", "节流阀出口"),
			note: pick(
				"A pressure drop flashes part of the liquid.",
				"降压时，一部分液体闪蒸为气体。",
			),
		},
	];
	const values = [
		`${(w.evap + 5).toFixed(1)} °C   ·   h₁ = ${p.h1.toFixed(2)} kJ/kg`,
		pick("No discharge temperature in this log", "记录中未提供排气温度"),
		`${(w.cond - 5).toFixed(1)} °C   ·   h₃ = ${p.h4.toFixed(2)} kJ/kg`,
		`h₄ = h₃ = ${p.h4.toFixed(2)} kJ/kg`,
	];
	const active = stages[state - 1];
	const display = (cond: boolean) => {
		const title = cond
			? pick("Condenser", "冷凝器")
			: pick("Evaporator", "蒸发器");
		const side = cond ? pick("High", "高压侧") : pick("Low", "低压侧");
		return (
			<text x="360" y={cond ? 70 : 314} textAnchor="middle">
				{title}
				<tspan
					dx="10"
					fill={cond ? hot : cold}
					className={captured ? "fc-id" : ""}
				>
					{captured
						? `${(cond ? w.high : w.low).toFixed(2)} barG · Tsat ${(cond ? w.cond : w.evap).toFixed(1)} °C`
						: side}
				</tspan>
			</text>
		);
	};
	return (
		<g className="fp-circuits">
			<Legend
				title={pick("CH-01 · R134a cycle", "CH-01 · R134a 循环")}
				status={
					captured
						? pick("Onboard log held", "已冻结机载记录")
						: pick("Awaiting onboard log", "待调取机载记录")
				}
			/>
			<g strokeWidth="3.5" fill="none">
				<path d="M634 150V104H475" stroke={hot} />
				<path d="M245 104H86V167" stroke={hot} strokeDasharray="11 5" />
				<path
					d="M86 205V268H245"
					stroke={cold}
					strokeDasharray="1 7"
					strokeLinecap="round"
				/>
				<path d="M475 268H634V222" stroke={cold} />
			</g>
			<path
				d="M497 104l14 -7v14Z M189 104l14 -7v14Z M86 151l-7 -14h14Z M634 118l-7 14h14Z"
				fill={hot}
			/>
			<path
				d="M511 268l-14 -7v14Z M203 268l-14 -7v14Z M86 251l-7 -14h14Z M634 232l-7 14h14Z"
				fill={cold}
			/>
			<Exchanger condenser />
			<Exchanger condenser={false} />
			{display(true)}
			{display(false)}
			<g stroke={paper} fill={ground} strokeWidth="2">
				<path d="M86 186H47M42 171H52V201H42Z" />
				<path d="M67 167H105L67 205H105Z" />
				<circle cx="634" cy="186" r="36" />
				<path d="M608 211L624 152M660 211L644 152" />
				<path d="M634 201V171m-7 8 7-8 7 8" fill="none" />
			</g>
			<g textAnchor="middle">
				<text x="128" y="188" textAnchor="start">
					{pick("Valve", "节流阀")}
				</text>
				<text x="584" y="188" textAnchor="end">
					{pick("Comp.", "压缩机")}
				</text>
				<g aria-live="polite">
					<text x="360" y="164" fontSize="17" fontWeight="700">
						{active
							? `${state} · ${active.label}`
							: pick("Evaporator heat uptake", "蒸发器吸热")}
					</text>
					<text x="360" y="191" fill={metal}>
						{active?.note ??
							pick(
								"Heat per kg equals the rise in enthalpy.",
								"每千克冷媒的吸热量等于从 4 到 1 的焓升。",
							)}
					</text>
					<text
						x="360"
						y="220"
						fill={captured ? "#f5a524" : paper}
						className={captured && state !== 2 ? "fc-id" : ""}
					>
						{captured
							? active
								? values[state - 1]
								: `h₁ − h₄ = ${(p.h1 - p.h4).toFixed(2)} kJ/kg`
							: active
								? pick("Sample to check this state.", "取样后核对本点记录。")
								: pick(
										"Select a state to inspect the process.",
										"点选状态编号查看过程。",
									)}
					</text>
				</g>
			</g>
			{stages.map(({ x, y, name }, i) => {
				const n = i + 1;
				const colour = y === 104 ? hot : cold;
				return (
					<SchematicTarget
						key={n}
						className="fp-target fc-state"
						aria-label={pick(`State ${n} · ${name}`, `状态 ${n} · ${name}`)}
						aria-pressed={state === n}
						onClick={() => select(state === n ? 0 : n)}
						transform={`translate(${x} ${y})`}
					>
						<rect x="-46" y="-39" width="92" height="78" fill="transparent" />
						<circle
							className="fc-halo"
							r="21"
							fill="none"
							stroke={paper}
							strokeWidth="1.5"
						/>
						<circle
							r="15"
							fill={state === n ? paper : ground}
							stroke={state === n ? paper : colour}
							strokeWidth="2"
						/>
						<text
							textAnchor="middle"
							y="5"
							className="fc-id"
							fill={state === n ? ground : paper}
						>
							{n}
						</text>
						<text
							textAnchor={x < 360 ? "end" : "start"}
							x={x < 360 ? 25 : -25}
							y={y === 104 ? -24 : 35}
							fill={colour}
						>
							{name}
						</text>
					</SchematicTarget>
				);
			})}
			<text x="22" y="358" fill={metal}>
				{captured
					? pick(
							"Assumed · 5 K superheat / 5 K subcooling",
							"模型假设 · 过热度 5 K / 过冷度 5 K",
						)
					: pick("Tsat · Saturation temperature", "Tsat · 饱和温度")}
			</text>
			<text x="698" y="358" textAnchor="end">
				{active
					? pick("Tap again for overview", "再点编号返回总览")
					: pick("4 → 1 · Heat in", "4 → 1 · 吸热")}
			</text>
		</g>
	);
}
