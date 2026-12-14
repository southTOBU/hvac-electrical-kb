import { SchematicTarget } from './SchematicTarget';
import { BenchLesson } from './BenchLesson';
import { BenchTransfer } from './ExamFigures';
import type React from 'react';
import { useState } from 'react';
import { BookOpen, Zap } from 'lucide-react';
import { useLanguage } from '../language';
import { InstrumentTooltip, LiveNum, SlidingSegmented } from './MotionPrimitives';
import { playAlarm, playContinuityBeep, playDetent, playRotaryTick } from '../utils/tactileAudio';

type CircuitSceneId = 'psc' | 'latch' | 'inverter' | 'rcd';
type MeterMode = 'acv' | 'dcv' | 'ohm' | 'diode' | 'cap' | 'meg' | 'clamp';

interface ProbeOption {
  id: string;
  label: string;
  /** Red (+), Black (COM) coordinates in SVG viewBox for live probe lead visualization */
  redPt: [number, number];
  blkPt: [number, number];
}

interface FaultSpec {
  id: string;
  label: string;
  phenomenon: string;
  linkedKp: string;
  readings: Record<MeterMode, Record<string, [string, string]>>;
}

interface SceneSpec {
  id: CircuitSceneId;
  code: string;
  shortCode: string;
  title: string;
  subtitle: string;
  defaultMode: MeterMode;
  probes: ProbeOption[];
  faults: FaultSpec[];
}

const SCENES: SceneSpec[] = [
  {
    id: 'psc',
    code: 'SCH-01 · 单相定速压缩机',
    shortCode: 'PSC 压机',
    title: '单相 PSC 压缩机 C/S/R 绕组与运行电容故障台',
    subtitle: '模拟 C/S/R 三次电阻识别、35μF 电容失容堵转、内置保护器热跳假开路与绕组碰壳接地',
    defaultMode: 'ohm',
    probes: [
      { id: 'CR', label: 'C ↔ R（主绕组）', redPt: [295, 70], blkPt: [245, 148] },
      { id: 'CS', label: 'C ↔ S（副绕组）', redPt: [295, 70], blkPt: [345, 148] },
      { id: 'RS', label: 'R ↔ S（串联总阻）', redPt: [245, 148], blkPt: [345, 148] },
      { id: 'CAP', label: '运行电容两端', redPt: [465, 152], blkPt: [465, 182] },
      { id: 'CPE', label: 'C ↔ 指定机壳测试点', redPt: [295, 70], blkPt: [366, 114] },
      { id: 'CLAMP_MAIN', label: '钳测总火线 L', redPt: [130, 36], blkPt: [152, 36] },
    ],
    faults: [
      {
        id: 'normal',
        label: '正常制冷工况',
        phenomenon: '压缩机干脆起转平稳制冷，总电流 6.8A，电容支路移相电流 3.1A；离线三次阻值 1.6 + 3.5 = 5.1Ω 闭合。',
        linkedKp: 'comp.csr',
        readings: {
          ohm: { CR: ['1.6', 'Ω'], CS: ['3.5', 'Ω'], RS: ['5.1', 'Ω'], CAP: ['OL', 'MΩ (隔直)'], CPE: ['OL', 'MΩ'], CLAMP_MAIN: ['---', '切钳表档'] },
          acv: { CR: ['230.2', 'V AC'], CS: ['248.5', 'V AC'], RS: ['291.0', 'V AC'], CAP: ['291.0', 'V AC (叠加反电势)'], CPE: ['230.2', 'V AC'], CLAMP_MAIN: ['---', '切钳表档'] },
          dcv: { CR: ['0.0', 'V DC'], CS: ['0.0', 'V DC'], RS: ['0.0', 'V DC'], CAP: ['0.0', 'V DC (已放电)'], CPE: ['0.0', 'V DC'], CLAMP_MAIN: ['---', '---'] },
          diode: { CR: ['0.002', 'V (导通绕组)'], CS: ['0.005', 'V'], RS: ['0.007', 'V'], CAP: ['OL', '无PN结'], CPE: ['OL', '正常'], CLAMP_MAIN: ['---', '---'] },
          cap: { CR: ['---', '勿带绕组测容'], CS: ['---', '勿带绕组测容'], RS: ['---', '勿带绕组测容'], CAP: ['35.1', 'μF (标称35±5%)'], CPE: ['0.00', 'μF'], CLAMP_MAIN: ['---', '---'] },
          meg: { CPE: ['>500', 'MΩ (本次对壳读数较高)'] },
          clamp: { CR: ['6.12', 'A (主绕组)'], CS: ['3.15', 'A (电容移相)'], RS: ['---', '钳单根线'], CAP: ['3.15', 'A AC'], CPE: ['0.001', 'A (无漏电)'], CLAMP_MAIN: ['6.82', 'A (额定RLA内)'] },
        },
      },
      {
        id: 'capOpen',
        label: '故障：35μF 电容失容(0.4μF)',
        phenomenon: '通电后压缩机原地“嗡——”沉闷巨响不转！总电流飙至铭牌堵转电流 LRA (38.5A)，持续 4 秒后过载保护“咔哒”跳开！',
        linkedKp: 'comp.capacitors',
        readings: {
          ohm: { CR: ['1.6', 'Ω'], CS: ['3.5', 'Ω'], RS: ['5.1', 'Ω'], CAP: ['OL', '开路'], CPE: ['OL', 'MΩ'], CLAMP_MAIN: ['---', '---'] },
          acv: { CR: ['206.4', 'V AC (大电流压降)'], CS: ['0.2', 'V AC (无移相电流)'], RS: ['206.4', 'V AC'], CAP: ['206.4', 'V AC'], CPE: ['206.4', 'V AC'], CLAMP_MAIN: ['---', '---'] },
          dcv: { CR: ['0.0', 'V DC'], CS: ['0.0', 'V DC'], RS: ['0.0', 'V DC'], CAP: ['0.0', 'V DC'], CPE: ['0.0', 'V DC'], CLAMP_MAIN: ['---', '---'] },
          diode: { CR: ['0.002', 'V'], CS: ['0.005', 'V'], RS: ['0.007', 'V'], CAP: ['OL', '开路'], CPE: ['OL', '正常'], CLAMP_MAIN: ['---', '---'] },
          cap: { CR: ['---', '拔线单测'], CS: ['---', '拔线单测'], RS: ['---', '拔线单测'], CAP: ['0.42', 'μF (严重失容!)'], CPE: ['0.00', 'μF'], CLAMP_MAIN: ['---', '---'] },
          meg: { CPE: ['>500', 'MΩ (不能排除其他支路故障)'] },
          clamp: { CR: ['38.4', 'A (LRA堵转!)'], CS: ['0.08', 'A (副绕组无流!)'], RS: ['---', '---'], CAP: ['0.08', 'A (电容失效!)'], CPE: ['0.001', 'A'], CLAMP_MAIN: ['38.5', 'A (直冲LRA!)'] },
        },
      },
      {
        id: 'iolOpen',
        label: '故障：内置热保护跳开(壳烫)',
        phenomenon: '外机风扇呼呼转、压缩机滚烫无声！R—S 仍有 5.1Ω，但 C 对 R/S 全 OL——头号冤案现场，切勿误判烧断，需降温 30～120 分钟复位！',
        linkedKp: 'comp.overload',
        readings: {
          ohm: { CR: ['OL', 'Ω (内置保护断开!)'], CS: ['OL', 'Ω (内置保护断开!)'], RS: ['5.1', 'Ω (主副绕组其实完好!)'], CAP: ['OL', 'MΩ'], CPE: ['OL', 'MΩ'], CLAMP_MAIN: ['---', '---'] },
          acv: { CR: ['223.0', 'V AC (断口吃全压)'], CS: ['223.0', 'V AC'], RS: ['0.0', 'V AC'], CAP: ['0.0', 'V AC'], CPE: ['223.0', 'V AC'], CLAMP_MAIN: ['---', '---'] },
          dcv: { CR: ['0.0', 'V DC'], CS: ['0.0', 'V DC'], RS: ['0.0', 'V DC'], CAP: ['0.0', 'V DC'], CPE: ['0.0', 'V DC'], CLAMP_MAIN: ['---', '---'] },
          diode: { CR: ['OL', '断开'], CS: ['OL', '断开'], RS: ['0.007', 'V'], CAP: ['OL', '---'], CPE: ['OL', '---'], CLAMP_MAIN: ['---', '---'] },
          cap: { CR: ['---', '---'], CS: ['---', '---'], RS: ['---', '---'], CAP: ['34.9', 'μF (电容正常)'], CPE: ['0.00', 'μF'], CLAMP_MAIN: ['---', '---'] },
          meg: { CPE: ['>300', 'MΩ (公共端开路，不能代表绕组绝缘)'] },
          clamp: { CR: ['0.00', 'A'], CS: ['0.00', 'A'], RS: ['---', '---'], CAP: ['0.00', 'A'], CPE: ['0.000', 'A'], CLAMP_MAIN: ['0.00', 'A (热保断开无流)'] },
        },
      },
      {
        id: 'groundFault',
        label: '故障：绕组酸蚀碰壳接地',
        phenomenon: '保护动作记录与对壳绝缘偏低需要分开看。0.08 MΩ 不能直接解释全部跳闸电流；保持隔离，复查支路、瞬态与测试条件。',
        linkedKp: 'comp.winding-test',
        readings: {
          ohm: { CR: ['1.6', 'Ω'], CS: ['3.5', 'Ω'], RS: ['5.1', 'Ω'], CAP: ['OL', 'MΩ'], CPE: ['24.5', 'kΩ (低压欧姆档易漏判)'], CLAMP_MAIN: ['---', '---'] },
          acv: { CR: ['0.0', 'V (上级漏保已跳断)'], CS: ['0.0', 'V'], RS: ['0.0', 'V'], CAP: ['0.0', 'V'], CPE: ['0.0', 'V'], CLAMP_MAIN: ['---', '---'] },
          dcv: { CR: ['0.0', 'V'], CS: ['0.0', 'V'], RS: ['0.0', 'V'], CAP: ['0.0', 'V'], CPE: ['0.0', 'V'], CLAMP_MAIN: ['---', '---'] },
          diode: { CR: ['0.002', 'V'], CS: ['0.005', 'V'], RS: ['0.007', 'V'], CAP: ['OL', '---'], CPE: ['OL', '3V顶不开微裂'], CLAMP_MAIN: ['---', '---'] },
          cap: { CR: ['---', '---'], CS: ['---', '---'], RS: ['---', '---'], CAP: ['35.0', 'μF'], CPE: ['---', '---'], CLAMP_MAIN: ['---', '---'] },
          meg: { CPE: ['0.08', 'MΩ (偏低，保持隔离复查)'] },
          clamp: { CR: ['---', '已跳闸'], CS: ['---', '已跳闸'], RS: ['---', '---'], CAP: ['---', '---'], CPE: ['0.48', 'A (对地大漏流秒跳!)'], CLAMP_MAIN: ['0.00', 'A (RCD已切断)'] },
        },
      },
    ],
  },
  {
    id: 'latch',
    code: 'SCH-02 · 二次启保停控制链',
    shortCode: '自锁控制',
    title: '二次“启保停”自锁回路、热继 95-96 与主触点虚接压降台',
    subtitle: '掌握带电顺藤摸瓜查安全链断点与带载“毫伏/低伏压降法”抓接触器主触点烧蚀虚接',
    defaultMode: 'acv',
    probes: [
      { id: 'A1_A2', label: '线圈 A1 ↔ A2', redPt: [430, 68], blkPt: [498, 68] },
      { id: 'FR_95_96', label: '热继 95 ↔ 96 两端', redPt: [105, 68], blkPt: [155, 68] },
      { id: 'KM_13_14', label: '自锁 13 ↔ 14 两端', redPt: [315, 122], blkPt: [365, 122] },
      { id: 'MAIN_L1_T1', label: '主触点 1/L1 ↔ 2/T1 压降', redPt: [60, 165], blkPt: [185, 165] },
    ],
    faults: [
      {
        id: 'runOk',
        label: '正常吸合自锁运行',
        phenomenon: '按下 SB2 后 KM 啪声吸合并借 13-14 自锁保持；所有闭合触点两端压降均为 0V，230 V 全额加在 KM 线圈两端。',
        linkedKp: 'draw.control-circuit',
        readings: {
          acv: { A1_A2: ['230.0', 'V AC (吸合正常)'], FR_95_96: ['0.00', 'V AC (闭合导通)'], KM_13_14: ['0.00', 'V AC (已自锁闭合)'], MAIN_L1_T1: ['0.03', 'V AC (银触点极佳)'] },
          dcv: { A1_A2: ['0.0', 'V'], FR_95_96: ['0.0', 'V'], KM_13_14: ['0.0', 'V'], MAIN_L1_T1: ['0.0', 'V'] },
          ohm: { A1_A2: ['580', 'Ω (断电线圈铜阻)'], FR_95_96: ['0.1', 'Ω (常闭导通)'], KM_13_14: ['OL', 'Ω (断电释放态常开)'], MAIN_L1_T1: ['OL', 'Ω (释放态断开)'] },
          diode: { A1_A2: ['---', '---'], FR_95_96: ['0.000', 'V'], KM_13_14: ['OL', '---'], MAIN_L1_T1: ['OL', '---'] },
          cap: { A1_A2: ['---', '---'], FR_95_96: ['---', '---'], KM_13_14: ['---', '---'], MAIN_L1_T1: ['---', '---'] },
          meg: { A1_A2: ['>100', 'MΩ (对壳)'], FR_95_96: ['---', '---'], KM_13_14: ['---', '---'], MAIN_L1_T1: ['>200', 'MΩ'] },
          clamp: { A1_A2: ['0.04', 'A (线圈保持电流)'], FR_95_96: ['0.04', 'A'], KM_13_14: ['0.04', 'A'], MAIN_L1_T1: ['15.2', 'A (7.5kW水泵额定)'] },
        },
      },
      {
        id: 'frTrip',
        label: '故障：热继 FR(95-96) 跳脱',
        phenomenon: '按启动钮 SB2 毫无反应！串联分压铁律：唯一断开的 FR(95-96) 独自吞掉全部 230 V 控制电压，线圈 A1-A2 为 0V！',
        linkedKp: 'ctrl.thermal-relay',
        readings: {
          acv: { A1_A2: ['0.0', 'V AC (线圈失压)'], FR_95_96: ['230.0', 'V AC (本例单断点且下游回路完整)'], KM_13_14: ['0.0', 'V AC'], MAIN_L1_T1: ['230.0', 'V (断开)'] },
          dcv: { A1_A2: ['0.0', 'V'], FR_95_96: ['0.0', 'V'], KM_13_14: ['0.0', 'V'], MAIN_L1_T1: ['0.0', 'V'] },
          ohm: { A1_A2: ['580', 'Ω'], FR_95_96: ['OL', 'Ω (95-96已断开!需按RESET)'], KM_13_14: ['OL', 'Ω'], MAIN_L1_T1: ['OL', 'Ω'] },
          diode: { A1_A2: ['---', '---'], FR_95_96: ['OL', '断开'], KM_13_14: ['OL', '---'], MAIN_L1_T1: ['OL', '---'] },
          cap: { A1_A2: ['---', '---'], FR_95_96: ['---', '---'], KM_13_14: ['---', '---'], MAIN_L1_T1: ['---', '---'] },
          meg: { A1_A2: ['>100', 'MΩ'], FR_95_96: ['---', '---'], KM_13_14: ['---', '---'], MAIN_L1_T1: ['>200', 'MΩ'] },
          clamp: { A1_A2: ['0.00', 'A'], FR_95_96: ['0.00', 'A'], KM_13_14: ['0.00', 'A'], MAIN_L1_T1: ['0.00', 'A'] },
        },
      },
      {
        id: 'latchOpen',
        label: '故障：KM(13-14) 自锁线松脱',
        phenomenon: '手指死按住绿钮 SB2 时水泵能转，手指一松开水泵立刻停转（自锁变点动）！直接锁定 13-14 并联支路断线或辅助触点氧化。',
        linkedKp: 'draw.control-circuit',
        readings: {
          acv: { A1_A2: ['0.0', 'V AC (松手失电)'], FR_95_96: ['0.00', 'V AC (完好)'], KM_13_14: ['230.0', 'V AC (自锁支路开路)'], MAIN_L1_T1: ['230.0', 'V'] },
          dcv: { A1_A2: ['0.0', 'V'], FR_95_96: ['0.0', 'V'], KM_13_14: ['0.0', 'V'], MAIN_L1_T1: ['0.0', 'V'] },
          ohm: { A1_A2: ['580', 'Ω'], FR_95_96: ['0.1', 'Ω'], KM_13_14: ['OL', 'Ω (按压支架仍OL!)'], MAIN_L1_T1: ['OL', 'Ω'] },
          diode: { A1_A2: ['---', '---'], FR_95_96: ['0.000', 'V'], KM_13_14: ['OL', '开路'], MAIN_L1_T1: ['OL', '---'] },
          cap: { A1_A2: ['---', '---'], FR_95_96: ['---', '---'], KM_13_14: ['---', '---'], MAIN_L1_T1: ['---', '---'] },
          meg: { A1_A2: ['>100', 'MΩ'], FR_95_96: ['---', '---'], KM_13_14: ['---', '---'], MAIN_L1_T1: ['>200', 'MΩ'] },
          clamp: { A1_A2: ['0.00', 'A'], FR_95_96: ['0.00', 'A'], KM_13_14: ['0.00', 'A'], MAIN_L1_T1: ['0.00', 'A'] },
        },
      },
      {
        id: 'pittedMain',
        label: '故障：L1-T1 主触点严重烧蚀虚接',
        phenomenon: '断电用蜂鸣档测明明“滴”声导通（约 1.2Ω），但一跑 15A 负载电流，L1-T1 纵向压降高达 18.2V，局部发热 270W 烤焦桩头！',
        linkedKp: 'fund.ohm',
        readings: {
          acv: { A1_A2: ['229.5', 'V AC'], FR_95_96: ['0.00', 'V AC'], KM_13_14: ['0.00', 'V AC'], MAIN_L1_T1: ['18.2', 'V AC (严重烧蚀虚接!)'] },
          dcv: { A1_A2: ['0.0', 'V'], FR_95_96: ['0.0', 'V'], KM_13_14: ['0.0', 'V'], MAIN_L1_T1: ['0.0', 'V'] },
          ohm: { A1_A2: ['580', 'Ω'], FR_95_96: ['0.1', 'Ω'], KM_13_14: ['OL', 'Ω'], MAIN_L1_T1: ['1.2', 'Ω (手动按压时阻值偏大)'] },
          diode: { A1_A2: ['---', '---'], FR_95_96: ['0.000', 'V'], KM_13_14: ['OL', '---'], MAIN_L1_T1: ['---', '---'] },
          cap: { A1_A2: ['---', '---'], FR_95_96: ['---', '---'], KM_13_14: ['---', '---'], MAIN_L1_T1: ['---', '---'] },
          meg: { A1_A2: ['>100', 'MΩ'], FR_95_96: ['---', '---'], KM_13_14: ['---', '---'], MAIN_L1_T1: ['>200', 'MΩ'] },
          clamp: { A1_A2: ['0.04', 'A'], FR_95_96: ['0.04', 'A'], KM_13_14: ['0.04', 'A'], MAIN_L1_T1: ['12.8', 'A (三相电流严重失衡!)'] },
        },
      },
    ],
  },
  {
    id: 'inverter',
    code: 'SCH-03 · 变频交直交高压链',
    shortCode: '变频母线',
    title: '变频外机主板“整流—有源PFC—380V直流母线—IPM逆变”实验台',
    subtitle: '实测待机 325 V→加载 380V 母线跃升、预充电继电器假吸合塌陷、5V 外设拉死与 IPM 六步续流管压降',
    defaultMode: 'dcv',
    probes: [
      { id: 'BUS_PN', label: '直流母线 P(+) ↔ N(-)', redPt: [432, 46], blkPt: [492, 46] },
      { id: 'RY_DROP', label: '预充电旁路继电器触点两端', redPt: [36, 56], blkPt: [88, 56] },
      { id: 'VCC_15V', label: '开关电源 +15V ↔ GND', redPt: [435, 130], blkPt: [460, 130] },
      { id: 'MCU_5V', label: '主控/压传 +5V ↔ GND', redPt: [470, 130], blkPt: [496, 130] },
      { id: 'IPM_NW', label: 'IPM 下桥 N → W（拔压机线）', redPt: [558, 120], blkPt: [610, 120] },
    ],
    faults: [
      {
        id: 'invNormal',
        label: '正常高频加载 (Boost PFC 升压)',
        phenomenon: '压缩机升至 65Hz，有源 Boost PFC 将单相母线稳稳抬升至 380V DC，+15V 与 +5V 纹丝不动，IPM 六只续流管对称 0.48V。',
        linkedKp: 'inv.pfc',
        readings: {
          dcv: { BUS_PN: ['380.4', 'V DC (PFC已升压)'], RY_DROP: ['0.00', 'V'], VCC_15V: ['15.05', 'V DC'], MCU_5V: ['5.01', 'V DC'], IPM_NW: ['190.2', 'V (PWM均压)'] },
          acv: { BUS_PN: ['1.2', 'V (极小纹波)'], RY_DROP: ['0.02', 'V AC (旁路已吸牢)'], VCC_15V: ['0.0', 'V'], MCU_5V: ['0.0', 'V'], IPM_NW: ['165.0', 'V True-RMS'] },
          diode: { BUS_PN: ['0.96', 'V (断电放净电测)'], RY_DROP: ['0.000', 'V'], VCC_15V: ['0.54', 'V'], MCU_5V: ['0.51', 'V'], IPM_NW: ['0.482', 'V (续流管对称完好)'] },
          ohm: { BUS_PN: ['充电爬升', 'kΩ'], RY_DROP: ['45.0', 'Ω (断电测并联PTC)'], VCC_15V: ['4.2', 'kΩ'], MCU_5V: ['2.8', 'kΩ'], IPM_NW: ['OL', '用二极管档测!'] },
          cap: { BUS_PN: ['1360', 'μF (两颗680μF并联)'], RY_DROP: ['---', '---'], VCC_15V: ['---', '---'], MCU_5V: ['---', '---'], IPM_NW: ['---', '---'] },
          meg: { BUS_PN: ['严禁!', '500V必击穿主板芯片!'], RY_DROP: ['严禁!', '禁摇主板'], VCC_15V: ['严禁!', '禁摇主板'], MCU_5V: ['严禁!', '禁摇主板'], IPM_NW: ['严禁!', '摇压缩机前必拔线!'] },
          clamp: { BUS_PN: ['---', '---'], RY_DROP: ['9.40', 'A AC (走旁路触点)'], VCC_15V: ['---', '---'], MCU_5V: ['---', '---'], IPM_NW: ['7.20', 'A (U/V/W平衡)'] },
        },
      },
      {
        id: 'prechargeFail',
        label: '故障：预充电旁路继电器未吸合',
        phenomenon: '待机母线有 325 V 看似正常，压缩机刚一起转抽大电流，全部电流硬挤过 PTC 预充电电阻，母线瞬间塌到 138V 报 P0/欠压保护！',
        linkedKp: 'inv.dc-bus',
        readings: {
          dcv: { BUS_PN: ['138.2', 'V DC (加载瞬间暴跌!)'], RY_DROP: ['0.0', 'V DC'], VCC_15V: ['14.88', 'V DC'], MCU_5V: ['5.00', 'V DC'], IPM_NW: ['0.0', 'V (已封波)'] },
          acv: { BUS_PN: ['18.5', 'V (大纹波)'], RY_DROP: ['174.0', 'V AC (触点未吸吃压!)'], VCC_15V: ['0.0', 'V'], MCU_5V: ['0.0', 'V'], IPM_NW: ['0.0', 'V'] },
          diode: { BUS_PN: ['0.96', 'V'], RY_DROP: ['---', '---'], VCC_15V: ['0.54', 'V'], MCU_5V: ['0.51', 'V'], IPM_NW: ['0.482', 'V (IPM其实没坏!)'] },
          ohm: { BUS_PN: ['充电爬升', 'kΩ'], RY_DROP: ['45.0', 'Ω (仅剩PTC阻值)'], VCC_15V: ['4.2', 'kΩ'], MCU_5V: ['2.8', 'kΩ'], IPM_NW: ['OL', '---'] },
          cap: { BUS_PN: ['1350', 'μF'], RY_DROP: ['---', '---'], VCC_15V: ['---', '---'], MCU_5V: ['---', '---'], IPM_NW: ['---', '---'] },
          meg: { BUS_PN: ['严禁!', '禁摇主板'], RY_DROP: ['严禁!', '---'], VCC_15V: ['严禁!', '---'], MCU_5V: ['严禁!', '---'], IPM_NW: ['严禁!', '---'] },
          clamp: { BUS_PN: ['---', '---'], RY_DROP: ['0.00', 'A (触点支路断路!)'], VCC_15V: ['---', '---'], MCU_5V: ['---', '---'], IPM_NW: ['0.00', 'A'] },
        },
      },
      {
        id: 'ipmShorted',
        label: '故障：IPM 模块 W 相下桥击穿',
        phenomenon: '一送电炸保险或一发脉冲 0.5 秒锁死报 H5/P0！断电放净余电、拔掉压缩机线后，二极管档测红 N → 黑 W 为 0.002V 直通蜂鸣！',
        linkedKp: 'inv.ipm',
        readings: {
          dcv: { BUS_PN: ['0.0', 'V DC (前级保险已炸断)'], RY_DROP: ['0.0', 'V'], VCC_15V: ['0.0', 'V'], MCU_5V: ['0.0', 'V'], IPM_NW: ['0.0', 'V'] },
          acv: { BUS_PN: ['0.0', 'V'], RY_DROP: ['0.0', 'V'], VCC_15V: ['0.0', 'V'], MCU_5V: ['0.0', 'V'], IPM_NW: ['0.0', 'V'] },
          diode: { BUS_PN: ['0.002', 'V (母线被拉短!)'], RY_DROP: ['---', '---'], VCC_15V: ['0.54', 'V'], MCU_5V: ['0.51', 'V'], IPM_NW: ['0.002', 'V (IGBT物理击穿!)'] },
          ohm: { BUS_PN: ['0.4', 'Ω'], RY_DROP: ['45.0', 'Ω'], VCC_15V: ['4.2', 'kΩ'], MCU_5V: ['2.8', 'kΩ'], IPM_NW: ['0.3', 'Ω (击穿短路)'] },
          cap: { BUS_PN: ['---', '并联短路无法测'], RY_DROP: ['---', '---'], VCC_15V: ['---', '---'], MCU_5V: ['---', '---'], IPM_NW: ['---', '---'] },
          meg: { BUS_PN: ['严禁!', '禁摇主板'], RY_DROP: ['严禁!', '---'], VCC_15V: ['严禁!', '---'], MCU_5V: ['严禁!', '---'], IPM_NW: ['严禁!', '---'] },
          clamp: { BUS_PN: ['---', '---'], RY_DROP: ['0.00', 'A'], VCC_15V: ['---', '---'], MCU_5V: ['---', '---'], IPM_NW: ['0.00', 'A'] },
        },
      },
      {
        id: 'sensor5vShort',
        label: '故障：三线压力传感器把 +5V 拉死',
        phenomenon: '外机整板黑屏灯全灭，内机报“通讯故障”！母线明明躺着 325 V DC，开关电源却因外部压传芯片短路进入打嗝保护，一拔压传整板秒复活！',
        linkedKp: 'sens.pressure-transducer',
        readings: {
          dcv: { BUS_PN: ['325.0', 'V DC (注意仍有高压!)'], RY_DROP: ['0.0', 'V'], VCC_15V: ['2.1', 'V (打嗝跳变)'], MCU_5V: ['0.35', 'V DC (被压传拉死!)'], IPM_NW: ['0.0', 'V'] },
          acv: { BUS_PN: ['0.1', 'V'], RY_DROP: ['0.0', 'V (待机微流)'], VCC_15V: ['0.0', 'V'], MCU_5V: ['0.0', 'V'], IPM_NW: ['0.0', 'V'] },
          diode: { BUS_PN: ['0.96', 'V'], RY_DROP: ['---', '---'], VCC_15V: ['0.54', 'V'], MCU_5V: ['0.012', 'V (拔掉压传即恢复0.51V!)'], IPM_NW: ['0.482', 'V'] },
          ohm: { BUS_PN: ['充电爬升', 'kΩ'], RY_DROP: ['45.0', 'Ω'], VCC_15V: ['4.2', 'kΩ'], MCU_5V: ['4.8', 'Ω (外设短路)'], IPM_NW: ['OL', '---'] },
          cap: { BUS_PN: ['1360', 'μF'], RY_DROP: ['---', '---'], VCC_15V: ['---', '---'], MCU_5V: ['---', '---'], IPM_NW: ['---', '---'] },
          meg: { BUS_PN: ['严禁!', '禁摇主板'], RY_DROP: ['严禁!', '---'], VCC_15V: ['严禁!', '---'], MCU_5V: ['严禁!', '---'], IPM_NW: ['严禁!', '---'] },
          clamp: { BUS_PN: ['---', '---'], RY_DROP: ['0.01', 'A'], VCC_15V: ['---', '---'], MCU_5V: ['---', '---'], IPM_NW: ['0.00', 'A'] },
        },
      },
    ],
  },
  {
    id: 'rcd',
    code: 'SCH-04 · TN-S 与漏电保护器',
    shortCode: 'TN-S / RCD',
    title: 'TN-S 五线制与 30mA 剩余电流保护器（RCD）接线禁区实验台',
    subtitle: '直观验证“抱钳火零算差流”、出线零地混接开机秒跳，以及违规将 PE 穿进零序磁环导致碰壳拒动的致命原理',
    defaultMode: 'clamp',
    probes: [
      { id: 'CLAMP_LN', label: '毫安钳同时抱 L + N', redPt: [215, 48], blkPt: [215, 92] },
      { id: 'CLAMP_PE', label: '钳测外壳 PE 保护地线', redPt: [130, 144], blkPt: [152, 144] },
      { id: 'LOAD_N_PE', label: '脱线测负载侧 N ↔ PE 阻值', redPt: [350, 92], blkPt: [350, 144] },
      { id: 'SHELL_EARTH', label: '外壳 ↔ 大地接触电压', redPt: [498, 156], blkPt: [548, 156] },
    ],
    faults: [
      {
        id: 'tnsClean',
        label: '标准 TN-S 接线（2P 漏保，PE 绕外）',
        phenomenon: '本例同相回流相差 0.9 mA，保护未动作。外壳对参考点读零不能证明保护路径和切断时间合格。',
        linkedKp: 'prot.rcd',
        readings: {
          clamp: { CLAMP_LN: ['0.9', 'mA (平衡不跳)'], CLAMP_PE: ['0.9', 'mA (微小EMC本底)'], LOAD_N_PE: ['---', '切欧姆档'], SHELL_EARTH: ['---', '切交流档'] },
          ohm: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['OL', 'MΩ (零地严格分家)'], SHELL_EARTH: ['0.18', 'Ω (PE接地极佳)'] },
          acv: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['0.4', 'V AC'], SHELL_EARTH: ['0.0', 'V AC (本次读数)'] },
          dcv: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['0.0', 'V'], SHELL_EARTH: ['0.0', 'V'] },
          diode: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['OL', '---'], SHELL_EARTH: ['0.000', 'V'] },
          cap: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['---', '---'], SHELL_EARTH: ['---', '---'] },
          meg: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['>200', 'MΩ'], SHELL_EARTH: ['0.00', 'MΩ (已接大地)'] },
        },
      },
      {
        id: 'nPeMix',
        label: '违章 1：漏保下口 N 与 PE 混接相碰',
        phenomenon: '空载合闸有时不跳，一开空调 10A 工作电流有一半从接地点溜走，磁环检出数安培巨大差流，0.03 秒瞬间误跳漏保！',
        linkedKp: 'prot.rcd',
        readings: {
          clamp: { CLAMP_LN: ['4850', 'mA (>30mA 瞬间秒跳!)'], CLAMP_PE: ['4.85', 'A (工作电流窜入地线!)'], LOAD_N_PE: ['---', '---'], SHELL_EARTH: ['---', '---'] },
          ohm: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['0.2', 'Ω (抓获零地混接!)'], SHELL_EARTH: ['0.18', 'Ω'] },
          acv: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['0.0', 'V (已跳闸)'], SHELL_EARTH: ['0.0', 'V'] },
          dcv: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['0.0', 'V'], SHELL_EARTH: ['0.0', 'V'] },
          diode: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['0.000', 'V (混接导通)'], SHELL_EARTH: ['0.000', 'V'] },
          cap: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['---', '---'], SHELL_EARTH: ['---', '---'] },
          meg: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['0.00', 'MΩ (混接)'], SHELL_EARTH: ['0.00', 'MΩ'] },
        },
      },
      {
        id: 'peThroughRing',
        label: '致命违章 2：把 PE 线也穿进磁环 + 外机漏电',
        phenomenon: '外机漏电 1.5A 顺 PE 线从磁环里又流回去了！L 进 11.5A = N 回 10A + PE 回 1.5A，磁环算账为 0 彻底变瞎拒动，埋下致命隐患！',
        linkedKp: 'prot.rcd',
        readings: {
          clamp: { CLAMP_LN: ['1500', 'mA (单独抱L+N有大漏流，但磁环错抱了PE抵消为0!)'], CLAMP_PE: ['1.50', 'A (外机正在严重漏电!)'], LOAD_N_PE: ['---', '---'], SHELL_EARTH: ['---', '---'] },
          ohm: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['OL', 'MΩ'], SHELL_EARTH: ['0.18', 'Ω'] },
          acv: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['1.2', 'V'], SHELL_EARTH: ['6.8', 'V AC (一旦PE松脱即升至230 V!)'] },
          dcv: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['0.0', 'V'], SHELL_EARTH: ['0.0', 'V'] },
          diode: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['OL', '---'], SHELL_EARTH: ['---', '---'] },
          cap: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['---', '---'], SHELL_EARTH: ['---', '---'] },
          meg: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['>200', 'MΩ'], SHELL_EARTH: ['---', '---'] },
        },
      },
    ],
  },
];

const METER_MODES: { id: MeterMode; label: string; enLabel: string; short: string }[] = [
  { id: 'acv', label: 'V~ 交流电压', enLabel: 'V~ AC Voltage', short: 'AC V' },
  { id: 'dcv', label: 'V⎓ 直流电压', enLabel: 'V⎓ DC Voltage', short: 'DC V' },
  { id: 'ohm', label: 'Ω 低阻欧姆', enLabel: 'Ω Low-Ohms', short: 'Ω' },
  { id: 'diode', label: '─►|─ 二极管', enLabel: '─►|─ Diode Drop', short: 'Diode' },
  { id: 'cap', label: 'μF 电容档', enLabel: 'μF Capacitance', short: 'μF' },
  { id: 'meg', label: '500V 兆欧表', enLabel: '500V Insulation IR', short: '500V MΩ' },
  { id: 'clamp', label: 'A/mA 钳形表', enLabel: 'A/mA Clamp Meter', short: 'Clamp A' },
];

const SCENE_EN: Record<CircuitSceneId, {
  code: string; shortCode: string; title: string; subtitle: string;
  probes: Record<string, string>;
  faults: Record<string, { label: string; phenomenon: string }>;
}> = {
  psc: {
    code: 'SCH-01 · 1-Ph Fixed Compressor',
    shortCode: 'PSC Comp',
    title: 'Single-Phase PSC Compressor C/S/R Windings & Run Capacitor',
    subtitle: 'Test C/S/R math, failed 35 μF cap LRA stall, hot internal Klixon open-circuit trap, and earth fault',
    probes: {
      CR: 'C ↔ R (Run winding)', CS: 'C ↔ S (Start winding)', RS: 'R ↔ S (Series sum)',
      CAP: 'Across Run Capacitor', CPE: 'C ↔ Chassis test point', CLAMP_MAIN: 'Clamp Active L',
    },
    faults: {
      normal: { label: 'Healthy cooling', phenomenon: 'Crisp start, 6.8 A total draw, 3.15 A phase-shift cap current; off-line math closes cleanly: 1.6 + 3.5 = 5.1 Ω.' },
      capOpen: { label: 'Fault: 35 μF cap open (0.4 μF)', phenomenon: 'Compressor hums loudly and stalls! Total current spikes to 38.5 A LRA before Klixon trips in 4 s.' },
      iolOpen: { label: 'Fault: Internal Klixon open (hot dome)', phenomenon: 'Condenser fan spins while hot dome stays silent. R–S still reads 5.1 Ω while C–R and C–S read OL—let it cool 30–120 min before condemning!' },
      groundFault: { label: 'Fault: Winding acid-etched to earth', phenomenon: 'RCD trip and 0.08 MΩ IR reading require isolated branch tracing before condemning compressor vs leads.' },
    },
  },
  latch: {
    code: 'SCH-02 · 230 V Start/Stop Latch',
    shortCode: 'Latch ctrl',
    title: '3-Wire Start/Stop Latch, Overload 95–96 & Pitted Contact Drop',
    subtitle: 'Trace live series breaks on the safety chain and load-test contact drop across main poles',
    probes: {
      A1_A2: 'Coil A1 ↔ A2', FR_95_96: 'Overload 95 ↔ 96', KM_13_14: 'Latch 13 ↔ 14', MAIN_L1_T1: 'Main 1/L1 ↔ 2/T1 drop',
    },
    faults: {
      runOk: { label: 'Healthy latched run', phenomenon: 'Pressing SB2 pulls KM in and latches via 13–14; closed contacts drop ~0 V while full 230 V feeds the coil.' },
      frTrip: { label: 'Fault: Overload FR(95–96) open', phenomenon: 'SB2 does nothing. In a single-break series loop, open 95–96 drops the entire 230 V while A1–A2 sits at 0 V.' },
      latchOpen: { label: 'Fault: KM(13–14) latch open', phenomenon: 'Motor runs only while holding SB2 and drops immediately on release—trace 13–14 wire or tarnished aux contact.' },
      pittedMain: { label: 'Fault: Burnt L1–T1 main pole', phenomenon: 'Continuity beeps off-line (~1.2 Ω), yet under 15 A load L1–T1 drops 18.2 V (270 W local I²R heat!).' },
    },
  },
  inverter: {
    code: 'SCH-03 · VSD AC–DC–AC Chain',
    shortCode: 'VSD Bus',
    title: 'Inverter Board: Rectifier → Boost PFC → DC Bus → IPM 6-Leg Bridge',
    subtitle: 'Verify 325 V standby vs 380 V PFC boost, failed pre-charge relay sag, shorted 5 V rail, and IPM diode drops',
    probes: {
      BUS_PN: 'DC Bus P(+) ↔ N(−)', RY_DROP: 'Pre-charge bypass relay', VCC_15V: 'SMPS +15 V ↔ GND',
      MCU_5V: 'Sensor +5 V ↔ GND', IPM_NW: 'IPM N → W (leads pulled)',
    },
    faults: {
      invNormal: { label: 'Healthy high-Hz Boost PFC', phenomenon: 'Active PFC lifts bus to 380 V DC under load; +15 V and +5 V stay rock solid; all 6 IPM diodes read ~0.48 V.' },
      prechargeFail: { label: 'Fault: Pre-charge relay open', phenomenon: 'Standby bus shows normal 325 V DC, then collapses to 138 V through the PTC as soon as the compressor draws current.' },
      ipmShorted: { label: 'Fault: IPM W-leg IGBT shorted', phenomenon: 'Blows fuse or trips instantaneously on pulse. With power discharged and compressor unplugged, N→W reads 0.002 V.' },
      sensor5vShort: { label: 'Fault: External sensor shorting +5 V', phenomenon: 'Outdoor board looks dead and throws comms fault while lethal 325 V sits on the DC bus! Unplug the shorted transducer and +5 V pops back.' },
    },
  },
  rcd: {
    code: 'SCH-04 · TN-S / MEN & 30 mA RCD',
    shortCode: 'MEN / RCD',
    title: '30 mA RCD Toroid, Downstream N–E Faults & Illegal PE Routing',
    subtitle: 'Clamp active+neutral differential leakage, catch N–E swaps on plug-in, and see why routing PE through the core blinds an RCD',
    probes: {
      CLAMP_LN: 'mA clamp L + N together', CLAMP_PE: 'Clamp chassis PE earth', LOAD_N_PE: 'Off-line N ↔ PE Ohms', SHELL_EARTH: 'Chassis ↔ Earth touch volts',
    },
    faults: {
      tnsClean: { label: 'Healthy wiring (PE outside core)', phenomenon: '0.9 mA normal leakage; RCD holds cleanly. Zero touch volts never waives continuity/loop testing.' },
      nPeMix: { label: 'Fault 1: Downstream N–E bridge', phenomenon: 'Half of return current bypasses Neutral into PE—RCD sees amps of out-of-balance flux and trips immediately under load.' },
      peThroughRing: { label: 'Hazard 2: PE routed through RCD core + leakage', phenomenon: '1.5 A earth fault returns right back through the toroid via PE, cancelling the flux and blinding the RCD!' },
    },
  },
};

function descEn(desc: string): string {
  if (!/[\u4e00-\u9fff]/.test(desc)) return desc;
  const rules: [RegExp, string][] = [
    [/切钳表档/, 'Use clamp mode'],
    [/切欧姆档/, 'Use Ohms'],
    [/切交流档/, 'Use AC V'],
    [/隔直/, 'MΩ (DC blocked)'],
    [/叠加反电势/, 'V AC (back-EMF)'],
    [/已放电/, 'V DC (discharged)'],
    [/无PN结/, 'No PN junction'],
    [/正常/, 'OK'],
    [/勿带绕组测容/, 'Unplug windings first'],
    [/标称35/, 'μF (rated 35 ±5%)'],
    [/主绕组/, 'A (Run winding)'],
    [/电容移相/, 'A (Cap phase)'],
    [/钳单根线/, 'Clamp single core'],
    [/无漏电/, 'A (negligible leakage)'],
    [/额定RLA内/, 'A (within RLA)'],
    [/开路/, 'Open'],
    [/大电流压降/, 'V AC (LRA sag)'],
    [/无移相电流/, 'V AC (no phase shift)'],
    [/拔线单测/, 'Unplug cap to test'],
    [/严重失容/, 'μF (failed low!)'],
    [/LRA堵转/, 'A (LRA stall!)'],
    [/副绕组无流/, 'A (open start path!)'],
    [/电容失效/, 'A (cap dead!)'],
    [/直冲LRA/, 'A (locked rotor!)'],
    [/内置保护断开/, 'Ω (Klixon open!)'],
    [/主副绕组其实完好/, 'Ω (windings intact!)'],
    [/断口吃全压/, 'V AC (across open break)'],
    [/断开/, 'Open'],
    [/电容正常/, 'μF (cap OK)'],
    [/热保断开无流/, 'A (Klixon open)'],
    [/本次对壳读数较高/, 'MΩ (high IR reading)'],
    [/公共端开路/, 'MΩ (common open — windings untested)'],
    [/不能排除其他支路/, 'MΩ (does not clear other circuits)'],
    [/低压欧姆档易漏判/, 'kΩ (low-V ohms misses insulation faults)'],
    [/偏低，保持隔离/, 'MΩ (LOW — keep isolated!)'],
    [/上级漏保已跳断/, 'V (RCD tripped)'],
    [/3V顶不开/, '3 V meter misses flash-over'],
    [/对地大漏流/, 'A (high earth fault — RCD trip!)'],
    [/RCD已切断/, 'A (RCD tripped)'],
    [/已跳闸/, 'Tripped'],
    [/吸合正常/, 'V AC (pulled in)'],
    [/闭合导通/, 'V AC (closed)'],
    [/已自锁闭合/, 'V AC (latched)'],
    [/银触点极佳/, 'V AC (clean pole)'],
    [/断电线圈铜阻/, 'Ω (cold coil)'],
    [/常闭导通/, 'Ω (NC closed)'],
    [/断电释放态常开/, 'Ω (NO open)'],
    [/释放态断开/, 'Ω (open)'],
    [/线圈保持电流/, 'A (coil hold)'],
    [/水泵额定/, 'A (7.5 kW pump FLC)'],
    [/线圈失压/, 'V AC (coil dead)'],
    [/本例单断点/, 'V AC (single open break)'],
    [/95-96已断开/, 'Ω (95–96 tripped! Reset after fault check)'],
    [/松手失电/, 'V AC (drops on release)'],
    [/完好/, 'V AC (healthy)'],
    [/自锁支路开路/, 'V AC (latch open)'],
    [/按压支架仍OL/, 'Ω (still OL when pushed)'],
    [/严重烧蚀虚接/, 'V AC (burnt high-R pole!)'],
    [/手动按压时阻值偏大/, 'Ω (high R when pressed)'],
    [/三相电流严重失衡/, 'A (severe 3-ph unbalance!)'],
    [/PFC已升压/, 'V DC (PFC boosted)'],
    [/纹丝|极小纹波/, 'V (low ripple)'],
    [/旁路已吸牢/, 'V AC (bypass closed)'],
    [/PWM均压/, 'V (PWM avg)'],
    [/断电放净/, 'V (test discharged)'],
    [/续流管对称完好/, 'V (diodes balanced)'],
    [/充电爬升/, 'kΩ (cap charging)'],
    [/并联PTC/, 'Ω (PTC across open relay)'],
    [/用二极管档测/, 'Use Diode mode!'],
    [/并联/, 'μF (2× 680 μF in parallel)'],
    [/严禁!/, 'FORBIDDEN!'],
    [/500V必击穿/, '500 V blows PCB chips!'],
    [/禁摇主板/, 'Never Megger PCB!'],
    [/摇压缩机前必拔线/, 'Unplug U/V/W first!'],
    [/走旁路触点/, 'A AC (via bypass relay)'],
    [/平衡/, 'A (U/V/W balanced)'],
    [/加载瞬间暴跌/, 'V DC (sags under load!)'],
    [/触点未吸吃压/, 'V AC (open relay drops volts!)'],
    [/IPM其实没坏/, 'V (IPM intact!)'],
    [/仅剩PTC阻值/, 'Ω (PTC only)'],
    [/触点支路断路/, 'A (bypass relay open!)'],
    [/保险已炸断/, 'V DC (mains fuse blown)'],
    [/母线被拉短/, 'V (bus shorted!)'],
    [/IGBT物理击穿/, 'V (IGBT shorted!)'],
    [/击穿短路/, 'Ω (dead short)'],
    [/并联短路无法测/, 'Shorted in parallel'],
    [/注意仍有高压/, 'V DC (HIGH VOLTS ON BUS!)'],
    [/打嗝跳变/, 'V (SMPS hiccup)'],
    [/被压传拉死/, 'V DC (pulled down by sensor!)'],
    [/拔掉压传即恢复/, 'V (recovers when sensor unplugged!)'],
    [/外设短路/, 'Ω (external short)'],
    [/平衡不跳/, 'mA (balanced)'],
    [/微小EMC本底/, 'mA (EMC floor)'],
    [/零地严格分家/, 'MΩ (N–E isolated)'],
    [/接地极佳/, 'Ω (solid earth)'],
    [/本次读数/, 'V AC'],
    [/已接大地/, 'MΩ (earthed)'],
    [/瞬间秒跳/, 'mA (>30 mA trip!)'],
    [/工作电流窜入地线/, 'A (load current on PE!)'],
    [/抓获零地混接/, 'Ω (N–E bridge caught!)'],
    [/混接导通/, 'V (N–E shorted)'],
    [/混接/, 'MΩ (N–E bridged)'],
    [/错抱了PE/, 'mA (core sees 0 because PE cancels L+N!)'],
    [/严重漏电/, 'A (earth fault current!)'],
    [/一旦PE松脱/, 'V AC (touch hazard if PE lifts!)'],
    [/无流/, 'A (no current)'],
  ];
  for (const [re, rep] of rules) {
    if (re.test(desc)) return rep;
  }
  return desc.replace(/[\u4e00-\u9fff（）！：]+/g, ' ').trim() || '---';
}

function parseNumericDisplay(raw: string): { num: number; decimals: number } | null {
  if (!/^-?\d+(\.\d+)?$/.test(raw.trim())) return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  const dot = raw.indexOf('.');
  return { num: n, decimals: dot >= 0 ? raw.length - dot - 1 : 0 };
}

function isContinuityTone(mode: MeterMode, val: string, unit: string): boolean {
  const parsed = parseNumericDisplay(val);
  if (!parsed) return false;
  if (mode === 'ohm' && unit.startsWith('Ω') && parsed.num <= 30) return true;
  if (mode === 'diode' && parsed.num <= 0.05) return true;
  return false;
}

interface CircuitMultimeterLabProps {
  latchOnly?: boolean;
  compact?: boolean;
  onOpenKp: (kpId: string) => void;
}

export const CircuitMultimeterLab: React.FC<CircuitMultimeterLabProps> = ({
  latchOnly=false,
  compact = false,
  onOpenKp,
}) => {
  const { zh, pick } = useLanguage();
  const [sceneId, setSceneId] = useState<CircuitSceneId>(latchOnly?'latch':'psc');
  const scene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];
  const sceneEn = SCENE_EN[scene.id];
  const [faultId, setFaultId] = useState<string>(scene.faults[0].id);
  const [probeId, setProbeId] = useState<string>(scene.probes[0].id);
  const [drag,setDrag]=useState<{lead:'redPt'|'blkPt';x:number;y:number}|null>(null);
  const [meterMode, setMeterMode] = useState<MeterMode>(scene.defaultMode);
  const [blindId, setBlindId] = useState<string | null>(null);
  const [guess, setGuess] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const blind = blindId !== null && guess === null;

  const handleSceneChange = (nextId: CircuitSceneId) => {
    const nextScene = SCENES.find((s) => s.id === nextId) ?? SCENES[0];
    setSceneId(nextId);
    setDrag(null);
    setBlindId(null);
    setGuess(null);
    setNotes({});
    setFaultId(nextScene.faults[0].id);
    setProbeId(nextScene.probes[0].id);
    setMeterMode(nextScene.defaultMode);
  };

  const activeFault = scene.faults.find((f) => f.id === (blindId ?? faultId)) ?? scene.faults[0];
  const activeProbe = scene.probes.find((p) => p.id === probeId) ?? scene.probes[0];
  const incompatible = meterMode === 'meg' && !(sceneId === 'psc' && probeId === 'CPE');
  const [rawVal, rawDescription] = incompatible
    ? [pick('BLOCKED', '禁止'), pick('500 V IR test allowed on isolated PSC winding-to-chassis only here', '本题仅允许已隔离的 PSC 绕组对指定机壳点绝缘测试')]
    : activeFault.readings[meterMode]?.[activeProbe.id] ?? ['---', pick('Switch range', '切换档位')];
  const valStr = zh ? rawVal : rawVal === '充电爬升' ? 'Charging' : rawVal === '严禁!' ? 'FORBIDDEN' : rawVal;
  const description = zh ? rawDescription : descEn(rawDescription);
  const unitOnly = (label: string) => label.match(/^(?:MΩ|kΩ|Ω|mA|A|μF|V AC|V DC|V)/)?.[0] ?? '';
  const unitStr = blind ? unitOnly(description) : description;
  const recordKey = `${meterMode}:${probeId}`;
  const distinct = new Set(Object.keys(notes).map(k => k.split(':')[1])).size;
  const remaining = scene.faults.slice(1).filter(candidate => Object.keys(notes).every(k => {
    const [mode, probe] = k.split(':');
    const observed = (f: FaultSpec) => {
      const [value, label] = f.readings[mode as MeterMode][probe] ?? ['---', ''];
      return `${value} ${unitOnly(label)}`;
    };
    return observed(candidate) === observed(activeFault);
  }));
  const isFaultActive = faultId !== scene.faults[0].id;
  const numericDisplay = parseNumericDisplay(valStr);
  const isBeep = isContinuityTone(meterMode, valStr, unitStr);
  const isDangerReading = /禁止|严禁|危险|BLOCKED|FORBIDDEN|DANGER/i.test(valStr + description);

  const triggerProbe = (nextProbeId: string) => {
    setProbeId(nextProbeId);
    const [nextVal, nextUnit] = activeFault.readings[meterMode]?.[nextProbeId] ?? ['---', ''];
    if (isContinuityTone(meterMode, nextVal, nextUnit)) playContinuityBeep();
    else playDetent();
  };

  const triggerMode = (nextMode: MeterMode) => {
    setMeterMode(nextMode);
    const [nextVal, nextUnit] = activeFault.readings[nextMode]?.[activeProbe.id] ?? ['---', ''];
    if (isContinuityTone(nextMode, nextVal, nextUnit)) playContinuityBeep();
    else playRotaryTick();
  };

  /** Renders dynamic SVG Red (+) & Black (COM) probe tips and leads directly on the schematic */
  const renderLiveProbes = (viewW: number) => {
    const [rx, ry] = drag?.lead==='redPt'?[drag.x,drag.y]:activeProbe.redPt;
    const [bx, by] = drag?.lead==='blkPt'?[drag.x,drag.y]:activeProbe.blkPt;
    const anchorX = viewW - 8;
    const local=(e:React.PointerEvent<SVGCircleElement>)=>{
      const ctm=e.currentTarget.getScreenCTM();
      return ctm ? new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse()) : null;
    };
    function handle(lead:'redPt'|'blkPt',x:number,y:number) {
      return <circle cx={x} cy={y} r={Math.min(22,Math.hypot(rx-bx,ry-by)/2)} fill="transparent" pointerEvents="all" style={{touchAction:'none',cursor:'grab'}}
        onPointerDown={e=>{
          if(!e.isPrimary || e.button!==0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag({lead,x,y});
        }}
        onPointerMove={e=>{
          if(!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const p=local(e);
          if(p) setDrag({lead,x:p.x,y:p.y});
        }}
        onLostPointerCapture={()=>setDrag(null)}
        onPointerUp={e=>{
          const p=local(e);
          setDrag(null);
          if(!p) return;
          const distance=(probe:ProbeOption)=>Math.hypot(p.x-probe[lead][0],p.y-probe[lead][1]);
          const match=scene.probes.reduce((prior,next)=>distance(next)<distance(prior)?next:prior,activeProbe);
          if(distance(match)<26) triggerProbe(match.id);
        }}/>;
    }
    if(activeProbe.id.startsWith('CLAMP') && meterMode==='clamp'){
      return <g pointerEvents="none" transform={`translate(${(rx+bx)/2} ${(ry+by)/2})`}>
        <ellipse rx="24" ry={activeProbe.id==='CLAMP_LN'?37:19} fill="none" stroke="var(--ink)" strokeWidth="9"/>
        <ellipse rx="24" ry={activeProbe.id==='CLAMP_LN'?37:19} fill="none" stroke="var(--lcd)" strokeWidth="5"/>
        <rect x="20" y="-8" width="58" height="16" rx="4" fill="var(--ink)"/>
        <text x="49" y="4" fontSize="11" textAnchor="middle" fill="var(--sheet)">A ~</text>
      </g>;
    }
    return (
      <g pointerEvents="none">
        {drag && scene.probes.map(probe=><circle key={probe.id} cx={probe[drag.lead][0]} cy={probe[drag.lead][1]}
          r="11" stroke="var(--cobalt)" fill="var(--cobalt-soft)" strokeWidth="2"/>)}
        {/* Red (+) test lead curve */}
        <path
          d={`M ${anchorX} 26 C ${anchorX - 50} 26, ${rx + 36} ${Math.max(10, ry - 44)}, ${rx} ${ry}`}
          fill="none"
          stroke="var(--diag-live)"
          strokeWidth="3"
          opacity="0.88"
        />
        <circle cx={rx} cy={ry} r="9" fill="var(--diag-live)" fillOpacity="0.22" className="dmm-probe-pulse" />
        <circle cx={rx} cy={ry} r="4.5" fill="var(--diag-live)" stroke="var(--sheet)" strokeWidth="1.4" />
        <text x={Math.max(12, rx - 26)} y={Math.max(14, ry - 9)} fontSize="9.5" fontWeight="800" fontFamily="var(--font-mono)" fill="var(--diag-live)">
          {pick('RED+', '红+')}
        </text>

        {/* Black (COM) test lead curve */}
        <path
          d={`M ${anchorX} 44 C ${anchorX - 42} 44, ${bx + 30} ${by + 36}, ${bx} ${by}`}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="3"
          opacity="0.78"
        />
        <circle cx={bx} cy={by} r="9" fill="var(--ink)" fillOpacity="0.16" />
        <circle cx={bx} cy={by} r="4.5" fill="var(--ink)" stroke="var(--sheet)" strokeWidth="1.4" />
        <text x={bx + 10} y={Math.min(212, by + 17)} fontSize="9.5" fontWeight="800" fontFamily="var(--font-mono)" fill="var(--ink)">
          {pick('BLK COM', '黑COM')}
        </text>
        {handle('redPt',rx,ry)}
        {handle('blkPt',bx,by)}
      </g>
    );
  };

  return (
    <div className={compact ? 'dmm-compact-bar' : undefined}>
      {/* Scene Switcher Strip */}
      <div className="meter-scenes"
        style={{
          padding: '6px 0 12px',
          borderBottom: '1px solid var(--rule)',
          background: 'transparent',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {!latchOnly && <SlidingSegmented
          layoutGroupId={compact ? 'dmm-scene-compact' : 'dmm-scene-full'}
          className="seg-sm"
          ariaLabel={pick('Circuit scenarios', '电路实测场景')}
          value={sceneId}
          options={SCENES.filter(sc=>sc.id!=='latch').map((sc) => ({
            value: sc.id,
            label: zh ? sc.shortCode : SCENE_EN[sc.id].shortCode,
          }))}
          onChange={handleSceneChange}
        />}
        <button
          type="button"
          className="inline-ref"
          hidden={blind}
          onClick={() => onOpenKp(blind ? scene.faults[0].linkedKp : activeFault.linkedKp)}
        >
          <BookOpen size={12} /> {pick('Topic:', '原理：')}{blind ? pick('Reveal after guess', '提交后查看') : activeFault.linkedKp}
        </button>
      </div>

      <div className="lab-split" style={compact ? { gridTemplateColumns: 'minmax(0, 1fr)', minHeight: 0 } : undefined}>
        {/* Left Schematic & Fault Injection Stage */}
        <div
          className="lab-canvas-pane"
          style={compact ? { padding: '12px 0', borderRight: 0, borderBottom: '1px solid var(--rule)' } : undefined}
        >
          <output className="lab-follow">{drag?pick('Moving probe', '移笔中'):`${activeProbe.id} · ${METER_MODES.find(m=>m.id===meterMode)?.short}　${valStr} ${unitOnly(unitStr)}`}</output>
          {!compact && (
            <div className="meter-intro" style={{ marginBottom: 14 }}>
              <h2 style={{ fontSize: 21, fontWeight: 720, margin: '0 0 4px', letterSpacing: '-0.012em' }}>
                {zh ? scene.title : sceneEn.title}
              </h2>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-3)' }}>{zh ? scene.subtitle : sceneEn.subtitle}</p>
            </div>
          )}

          <p className="desk-meta">{['acv','dcv','clamp'].includes(meterMode)?pick('Energized reading — simulation display only.', '运行记录，限屏幕读数。'):pick('Dead-test reading — assumes LOTO, Prove-Test-Prove, discharged caps, and isolated PCBs.', '离线记录，假设已隔离、验电、放电并分离敏感设备。')}</p>
          <div className="pill-row meter-modes">
            <button type="button" className="btn" onClick={() => handleSceneChange(sceneId)}>{pick('Free explore', '自由探索')}</button>
            <button type="button" className="btn" onClick={() => {
              handleSceneChange(sceneId);
              setBlindId(scene.faults[1 + Math.floor(Math.random() * (scene.faults.length - 1))].id);
            }}>{pick('Random blind test', '随机盲测')}</button>
          </div>
          {!blindId && <BenchLesson key={sceneId} steps={(sceneId === 'psc'
            ? [['cap', 'CAP'], ['clamp', 'CLAMP_MAIN']] as const
            : [[scene.defaultMode, scene.probes[0].id], [scene.defaultMode, scene.probes[1].id]] as const
          ).flatMap(([mode, probe], i) => (i ? [1] : [0, 1]).map(n => ({
            goal: `${zh ? scene.faults[n].label : sceneEn.faults[scene.faults[n].id]?.label ?? scene.faults[n].label} · ${METER_MODES.find(m => m.id === mode)?.short} · ${zh ? scene.probes.find(p => p.id === probe)?.label : sceneEn.probes[probe]}`,
            hint: i ? pick('Cross-verify with a second test point. Live vs dead readings come from separate states—never change ohms/cap live.', '用第二项证据交叉检查。运行与离线快照是不同条件的记录，不能直接带电切档。') : n ? pick('Inject just the fault and compare the same point against baseline.', '只改变故障，比较同一测点相对基线的变化。') : pick('Read the healthy baseline first; verify units and COM reference.', '先读正常基准，核对单位和参考端。'),
            ready: faultId === scene.faults[n].id && meterMode === mode && probeId === probe,
            show: () => { setFaultId(scene.faults[n].id); setMeterMode(mode); setProbeId(probe); },
          })))} />}
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 650, color: 'var(--ink-3)', marginBottom: 6 }}>
              {blind ? pick('Diagram stays in reference state. Log two different test points, then submit your diagnosis.', '图纸保持正常参考态。先记录两个不同测点，再选择故障提交。') : pick('1. Inject fault or restore healthy circuit', '1. 注入或恢复电路元件状态')}
            </div>
            <div className="pill-row">
              {scene.faults.map((f, idx) => blind && !idx ? null : (
                <button
                  key={f.id}
                  type="button"
                  className={`btn btn-sm ${f.id === faultId ? (idx === 0 ? 'btn-on' : 'danger') : ''}`}
                  disabled={blind && distinct < 2}
                  onClick={() => {
                    if (blind) {
                      setGuess(f.id);
                      setFaultId(activeFault.id);
                      return;
                    }
                    setBlindId(null);
                    setGuess(null);
                    setNotes({});
                    if (idx === 0) playDetent();
                    else playAlarm();
                    setFaultId(f.id);
                  }}
                >
                  {zh ? f.label : sceneEn.faults[f.id]?.label ?? f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Blueprint Schematic SVG with Clickable Probe Pads + Live Red/Black Leads */}
          <div className="anatomy-canvas-box" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--ink-3)', marginBottom: 6 }}>
              <span className="mono">{zh ? scene.code : sceneEn.code}</span>
              <span>{pick('Drag probe tips to blue pads, or click targets below', '拖动表笔至蓝圈，或点选测点对')}</span>
            </div>

            {sceneId === 'psc' && (
              <svg viewBox="0 0 640 220" width="100%" aria-label={pick('Single-phase PSC compressor schematic', '单相PSC压缩机原理图')}>
                <title>{pick('Single-phase PSC compressor schematic', '单相PSC压缩机原理图')}</title>
                <line
                  x1="30"
                  y1="36"
                  x2="255"
                  y2="36"
                  stroke="var(--vermilion)"
                  strokeWidth="2.4"
                  strokeDasharray={faultId !== 'groundFault' ? '7 4' : undefined}
                  className={faultId !== 'groundFault' ? 'wire-flow-anim-px' : undefined}
                />
                <text x="24" y="24" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--vermilion)">
                  L 230 V~ 50Hz
                </text>
                <line x1="30" y1="188" x2="465" y2="188" stroke="var(--cobalt)" strokeWidth="2.2" />
                <text x="24" y="206" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--cobalt)">
                  {pick('N Neutral', 'N 中性线')}
                </text>

                <circle
                  cx="295"
                  cy="114"
                  r="72"
                  fill="var(--sheet)"
                  stroke={faultId === 'groundFault' ? 'var(--vermilion)' : 'var(--rule-strong)'}
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                />
                <text x="382" y="56" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink-3)">
                  {pick('Chassis test point', '机壳指定测试点')}
                </text>

                {/* Internal Overload */}
                <line
                  x1="255"
                  y1="36"
                  x2="295"
                  y2={faultId === 'iolOpen' ? '56' : '70'}
                  stroke="var(--vermilion)"
                  strokeWidth="2.2"
                  strokeDasharray={faultId === 'iolOpen' ? '4 3' : undefined}
                />
                <text x="166" y="64" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink-2)">
                  {faultId === 'iolOpen' ? pick('Klixon [OPEN!]', '内置热保 [已跳开!]') : pick('Internal O/L (IOL)', '内置热保 IOL')}
                </text>

                {/* C / R / S Windings */}
                <line x1="295" y1="70" x2="245" y2="148" stroke="var(--ink)" strokeWidth="2.8" />
                <text x="214" y="114" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink)">
                  {pick('Run 1.6Ω', '主 1.6Ω')}
                </text>
                <line x1="245" y1="148" x2="245" y2="188" stroke="var(--cobalt)" strokeWidth="2" />

                <line x1="295" y1="70" x2="345" y2="148" stroke="var(--ink)" strokeWidth="1.8" />
                <text x="334" y="114" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink)">
                  {pick('Start 3.5Ω', '副 3.5Ω')}
                </text>

                {/* Clickable Probe Pads on C, R, S, CAP, PE */}
                <SchematicTarget aria-label={pick('Probe CR', '测量 CR')} className="dmm-probe-hit" onClick={() => triggerProbe('CR')}>
                  <circle cx="295" cy="70" r="8" fill="var(--amber)" stroke="var(--sheet)" strokeWidth="1.5" />
                  <text x="309" y="74" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--ink)">C</text>
                </SchematicTarget>
                <SchematicTarget aria-label={pick('Probe RS', '测量 RS')} className="dmm-probe-hit" onClick={() => triggerProbe('RS')}>
                  <circle cx="245" cy="148" r="8" fill="var(--cobalt)" stroke="var(--sheet)" strokeWidth="1.5" />
                  <text x="223" y="153" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--ink)">R</text>
                </SchematicTarget>
                <SchematicTarget aria-label={pick('Probe CS', '测量 CS')} className="dmm-probe-hit" onClick={() => triggerProbe('CS')}>
                  <circle cx="345" cy="148" r="8" fill="var(--amber)" stroke="var(--sheet)" strokeWidth="1.5" />
                  <text x="358" y="153" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--ink)">S</text>
                </SchematicTarget>

                {faultId === 'groundFault' && (
                  <path d="M345 148 L368 134" stroke="var(--vermilion)" strokeWidth="2.5" strokeDasharray="3 2" />
                )}

                {/* CBB65 Run Capacitor */}
                <SchematicTarget aria-label={pick('Probe CAP', '测量 CAP')} className="dmm-probe-hit" onClick={() => triggerProbe('CAP')}>
                  <path d="M345 148 H465 V162" fill="none" stroke="var(--amber)" strokeWidth="2" />
                  <line x1="448" y1="162" x2="482" y2="162" stroke="var(--ink)" strokeWidth="2.5" />
                  <line x1="448" y1="171" x2="482" y2="171" stroke="var(--ink)" strokeWidth="2.5" />
                  <line x1="465" y1="171" x2="465" y2="188" stroke="var(--cobalt)" strokeWidth="2" />
                  <text
                    x="490"
                    y="171"
                    fontSize="11.5"
                    fontFamily="var(--font-mono)"
                    fontWeight="700"
                    fill={faultId === 'capOpen' ? 'var(--vermilion)' : 'var(--emerald)'}
                  >
                    {faultId === 'capOpen' ? pick('CBB65: 0.4μF FAILED!', 'CBB65: 0.4μF 失容!') : 'CBB65: 35μF/450V'}
                  </text>
                </SchematicTarget>

                {renderLiveProbes(640)}
              </svg>
            )}

            {sceneId === 'latch' && (
              <svg viewBox="0 0 600 185" width="100%" aria-label={pick('Secondary 3-wire latch & contact drop schematic', '二次启保停控制与主触点压降图')}>
                <title>{pick('Secondary 3-wire latch & contact drop schematic', '二次启保停控制与主触点压降图')}</title>
                <line x1="30" y1="20" x2="30" y2="165" stroke="var(--vermilion)" strokeWidth="2.5" />
                <text x="16" y="15" fontSize="11" fontFamily="var(--font-mono)" fill="var(--vermilion)">L1 230 V</text>
                <line x1="565" y1="20" x2="565" y2="165" stroke="var(--cobalt)" strokeWidth="2.5" />
                <text x="548" y="15" fontSize="11" fontFamily="var(--font-mono)" fill="var(--cobalt)">N 0V</text>

                <line x1="30" y1="68" x2="105" y2="68" stroke="var(--ink)" strokeWidth="1.8" />
                <SchematicTarget aria-label={pick('Probe FR 95-96', '测量 FR_95_96')} className="dmm-probe-hit" onClick={() => triggerProbe('FR_95_96')}>
                  <line
                    x1="105"
                    y1="68"
                    x2="155"
                    y2={faultId === 'frTrip' ? '48' : '68'}
                    stroke={faultId === 'frTrip' ? 'var(--vermilion)' : 'var(--emerald)'}
                    strokeWidth="2.6"
                  />
                  <text x="96" y="42" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink)">FR(95-96)</text>
                </SchematicTarget>

                <line x1="155" y1="68" x2="225" y2="68" stroke="var(--ink)" strokeWidth="1.8" />
                <line x1="225" y1="68" x2="268" y2="68" stroke="var(--emerald)" strokeWidth="2.2" />
                <text x="220" y="42" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink)">{pick('SB1 Stop', 'SB1 停止')}</text>

                <line x1="268" y1="68" x2="315" y2="68" stroke="var(--ink)" strokeWidth="1.8" />
                <line x1="315" y1="68" x2="365" y2="52" stroke="var(--ink)" strokeWidth="1.8" />
                <text x="312" y="42" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink)">{pick('SB2 Start', 'SB2 启动')}</text>
                <line x1="365" y1="68" x2="430" y2="68" stroke="var(--ink)" strokeWidth="1.8" />

                <SchematicTarget aria-label={pick('Probe KM 13-14', '测量 KM_13_14')} className="dmm-probe-hit" onClick={() => triggerProbe('KM_13_14')}>
                  <path d="M290 68 V122 H315" fill="none" stroke="var(--ink)" strokeWidth="1.6" />
                  <line
                    x1="315"
                    y1="122"
                    x2="365"
                    y2={faultId === 'runOk' || faultId === 'pittedMain' ? '122' : '104'}
                    stroke={faultId === 'latchOpen' ? 'var(--vermilion)' : 'var(--cobalt)'}
                    strokeWidth="2.4"
                    strokeDasharray={faultId === 'latchOpen' ? '4 3' : undefined}
                  />
                  <path d="M365 122 H395 V68" fill="none" stroke="var(--ink)" strokeWidth="1.6" />
                  <text x="298" y="142" fontSize="11" fontFamily="var(--font-mono)" fill="var(--cobalt)">
                    {pick('KM(13-14) Latch', 'KM(13-14) 自锁支路')}
                  </text>
                </SchematicTarget>

                <SchematicTarget aria-label={pick('Probe A1-A2', '测量 A1_A2')} className="dmm-probe-hit" onClick={() => triggerProbe('A1_A2')}>
                  <rect
                    x="430"
                    y="48"
                    width="68"
                    height="40"
                    rx="4"
                    fill={faultId === 'runOk' || faultId === 'pittedMain' ? 'var(--emerald-soft)' : 'var(--sheet)'}
                    stroke="var(--ink)"
                    strokeWidth="1.8"
                  />
                  <text x="464" y="73" textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--ink)">
                    {pick('KM Coil', 'KM线圈')}
                  </text>
                </SchematicTarget>
                <line
                  x1="498"
                  y1="68"
                  x2="565"
                  y2="68"
                  stroke={faultId === 'runOk' || faultId === 'pittedMain' ? 'var(--emerald)' : 'var(--ink)'}
                  strokeWidth="2"
                  strokeDasharray={faultId === 'runOk' || faultId === 'pittedMain' ? '6 4' : undefined}
                  className={faultId === 'runOk' || faultId === 'pittedMain' ? 'wire-flow-anim-px' : undefined}
                />

                <SchematicTarget aria-label={pick('Probe MAIN L1-T1', '测量 MAIN_L1_T1')} className="dmm-probe-hit" onClick={() => triggerProbe('MAIN_L1_T1')}>
                  <text x="36" y="169" fontSize="11.2" fontFamily="var(--font-mono)" fill="var(--ink-2)">
                    {pick('Main Pole 1/L1—2/T1:', '一次主触点 1/L1—2/T1：')}
                    {faultId === 'pittedMain'
                      ? pick(' Pitted / high R (18.2 V drop under load!)', ' 银触头烧蚀氧化 (带载压降 18.2V!)')
                      : faultId === 'runOk'
                        ? pick(' Clean contact (0.03 V drop)', ' 闭合良好 (压降 0.03V)')
                        : pick(' Open', ' 释放断开')}
                  </text>
                </SchematicTarget>

                {renderLiveProbes(600)}
              </svg>
            )}

            {sceneId === 'inverter' && (
              <svg viewBox="0 0 640 175" width="100%" aria-label={pick('Inverter AC-DC-AC five-stage block diagram', '变频外机交直交五站框图')}>
                <title>{pick('Inverter AC-DC-AC five-stage block diagram', '变频外机交直交五站框图')}</title>
                <SchematicTarget aria-label={pick('Probe RY drop', '测量 RY_DROP')} className="dmm-probe-hit" onClick={() => triggerProbe('RY_DROP')}>
                  <rect x="14" y="48" width="96" height="76" rx="4" fill="var(--sheet)" stroke="var(--rule-strong)" />
                  <text x="62" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">{pick('Pre-Chg+RY', '预充电+RY')}</text>
                  <text x="62" y="100" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--cobalt)">
                    {faultId === 'prechargeFail' ? pick('RY OPEN!', 'RY触点未吸!') : pick('RY Closed', 'RY旁路闭合')}
                  </text>
                </SchematicTarget>

                <line x1="110" y1="86" x2="144" y2="86" stroke="var(--ink)" strokeWidth="2" strokeDasharray="5 3" className="wire-flow-anim-px" />
                <rect x="144" y="48" width="98" height="76" rx="4" fill="var(--sheet)" stroke="var(--rule-strong)" />
                <text x="193" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">{pick('Rectifier', '桥式整流')}</text>
                <text x="193" y="100" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--ink-3)">√2×230≈325 V</text>

                <line x1="242" y1="86" x2="276" y2="86" stroke="var(--amber)" strokeWidth="2.2" strokeDasharray="5 3" className="wire-flow-anim-px" />
                <rect x="276" y="48" width="104" height="76" rx="4" fill="var(--sheet)" stroke="var(--amber)" strokeWidth="1.6" />
                <text x="328" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">Boost PFC</text>
                <text x="328" y="100" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--emerald)">{pick('Boost PF 0.99', '升压稳流 PF0.99')}</text>

                <line x1="380" y1="86" x2="414" y2="86" stroke="var(--vermilion)" strokeWidth="2.6" strokeDasharray="6 4" className="wire-flow-anim-px" />
                <SchematicTarget aria-label={pick('Probe BUS P-N', '测量 BUS_PN')} className="dmm-probe-hit" onClick={() => triggerProbe('BUS_PN')}>
                  <rect x="414" y="36" width="96" height="100" rx="4" fill="var(--sheet)" stroke="var(--cobalt)" strokeWidth="1.8" />
                  <text x="462" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">{pick('DC Bus P–N', '直流母线 P-N')}</text>
                  <text x="462" y="88" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--vermilion)">
                    {faultId === 'invNormal' ? '380V DC' : faultId === 'prechargeFail' ? pick('138V SAG!', '138V 塌陷!') : faultId === 'ipmShorted' ? pick('0V SHORT!', '0V 短路!') : pick('325V STBY', '325 V 待机')}
                  </text>
                  <text x="462" y="116" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-2)">
                    {faultId === 'sensor5vShort' ? pick('+5V PULLED!', '+5V 被压传拉死!') : 'SMPS +15V/+5V'}
                  </text>
                </SchematicTarget>

                <line x1="510" y1="86" x2="538" y2="86" stroke="var(--cobalt)" strokeWidth="2.2" />
                <SchematicTarget aria-label={pick('Probe IPM N-W', '测量 IPM_NW')} className="dmm-probe-hit" onClick={() => triggerProbe('IPM_NW')}>
                  <rect
                    x="538"
                    y="48"
                    width="90"
                    height="76"
                    rx="4"
                    fill="var(--sheet)"
                    stroke={faultId === 'ipmShorted' ? 'var(--vermilion)' : 'var(--rule-strong)'}
                    strokeWidth="1.8"
                  />
                  <text x="583" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">{pick('IPM Bridge', 'IPM 六管桥')}</text>
                  <text x="583" y="100" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--ink)">
                    {faultId === 'ipmShorted' ? pick('W Low 0.00V!', 'W下桥 0.00V!') : pick('0.48V ×6 Bal', '0.48V×6 对称')}
                  </text>
                </SchematicTarget>

                {renderLiveProbes(640)}
              </svg>
            )}

            {sceneId === 'rcd' && (
              <svg viewBox="0 0 600 180" width="100%" aria-label={pick('TN-S & 30 mA RCD zero-sequence toroid schematic', 'TN-S漏电保护器零序磁环对账图')}>
                <title>{pick('TN-S & 30 mA RCD zero-sequence toroid schematic', 'TN-S漏电保护器零序磁环对账图')}</title>
                <line x1="30" y1="48" x2="430" y2="48" stroke="var(--vermilion)" strokeWidth="2.4" strokeDasharray="7 4" className="wire-flow-anim-px" />
                <text x="24" y="38" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--vermilion)">{pick('Active L (10 A out)', 'L 相线 (进 10A)')}</text>
                <line x1="30" y1="92" x2="430" y2="92" stroke="var(--cobalt)" strokeWidth="2.4" strokeDasharray="7 4" className="wire-flow-anim-px" />
                <text x="24" y="110" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--cobalt)">{pick('Neutral N', 'N 工作零线')}</text>

                <SchematicTarget aria-label={pick('Clamp PE', '测量 CLAMP_PE')} className="dmm-probe-hit" onClick={() => triggerProbe('CLAMP_PE')}>
                  <path
                    d={faultId === 'peThroughRing' ? 'M 30 144 L 180 110 H 250 L 310 144 H 430' : 'M 30 144 H 430'}
                    fill="none"
                    stroke="var(--emerald)"
                    strokeWidth="2.2"
                    strokeDasharray="6 3"
                  />
                  <text x="24" y="164" fontSize="11" fontFamily="var(--font-mono)" fill="var(--emerald)">
                    {faultId === 'peThroughRing' ? pick('PE routed INSIDE core (RCD BLINDED!)', 'PE 违规穿进了零序磁环（致命拒动！）') : pick('PE Earth (bypasses core to chassis)', 'PE 黄绿保护线（绕开磁环直连外壳）')}
                  </text>
                </SchematicTarget>

                <SchematicTarget aria-label={pick('Clamp L+N', '测量 CLAMP_LN')} className="dmm-probe-hit" onClick={() => triggerProbe('CLAMP_LN')}>
                  <ellipse
                    cx="215"
                    cy={faultId === 'peThroughRing' ? '82' : '70'}
                    rx="24"
                    ry={faultId === 'peThroughRing' ? '48' : '38'}
                    fill="none"
                    stroke="var(--amber)"
                    strokeWidth="3"
                  />
                  <text x="164" y="22" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--amber)">
                    {pick('RCD Toroid Core', 'RCD 零序磁环')}
                  </text>
                </SchematicTarget>

                {faultId === 'nPeMix' && (
                  <line x1="350" y1="92" x2="350" y2="144" stroke="var(--vermilion)" strokeWidth="3.2" />
                )}

                <SchematicTarget aria-label={pick('Probe Shell to Earth', '测量 SHELL_EARTH')} className="dmm-probe-hit" onClick={() => triggerProbe('SHELL_EARTH')}>
                  <rect x="430" y="34" width="136" height="122" rx="4" fill="var(--sheet)" stroke="var(--rule-strong)" strokeWidth="1.8" />
                  <text x="498" y="84" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)">{pick('Condenser Load', '空调外机负载')}</text>
                  <text x="498" y="108" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink-2)">{pick('Frame earthed (PE)', '金属外壳接 PE')}</text>
                </SchematicTarget>

                {renderLiveProbes(600)}
              </svg>
            )}
          </div>

          {/* 2. Probe Point Selector */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 650, color: 'var(--ink-3)', marginBottom: 6 }}>
              {pick('2. Select probe test pair', '2. 选择表笔搭接测点')}
            </div>
            <div className="pill-row">
              {scene.probes.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`chip mono ${p.id === probeId ? 'is-on' : ''}`}
                  onClick={() => triggerProbe(p.id)}
                >
                  {zh ? p.label : sceneEn.probes[p.id] ?? p.label}
                </button>
              ))}
            </div>
            {!blindId && <BenchTransfer rig={sceneId==='inverter'?'signal':'contact'} refs={['DMM','NZ']}/>}
          </div>
        </div>

        {/* Right Virtual Fluke Multimeter / Megger / Clamp Rack */}
        <aside className="lab-dmm-pane" style={compact ? { padding: '12px 0 0', background: 'transparent' } : undefined}>
          <div className="dmm-unit-box">
            <div
              className="mono"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                fontSize: 11,
                color: 'var(--lcd)',
                marginBottom: 8,
              }}
            >
              <span>{pick('FLUKE SIM · SCENARIO LOG', '虚拟仪表 · 情景记录')}</span>
              <span style={{ color: isBeep ? 'var(--lamp-ok)' : 'var(--slate-ink-2)' }}>
                {isBeep ? pick('● BEEP CONT', '● 蜂鸣导通') : `${pick('Point:', '测点：')}${activeProbe.id}`}
              </span>
            </div>

            <div className="dmm-screen">
              <div className="dmm-screen-meta mono">
                <span>{METER_MODES.find((m) => m.id === meterMode)?.short} · AUTO RANGE</span>
                <span>{isDangerReading ? 'ALARM' : isBeep ? 'CONT ♪' : 'HOLD OFF'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                <span className="dmm-digits">
                  {drag?'—':numericDisplay ? (
                    <LiveNum
                      value={numericDisplay.num}
                      format={{
                        minimumFractionDigits: numericDisplay.decimals,
                        maximumFractionDigits: numericDisplay.decimals,
                      }}
                    />
                  ) : (
                    valStr
                  )}
                </span>
                <span className="mono" style={{ fontSize: 12.5, fontWeight: 700 }}>
                  {drag?pick('Moving', '移笔中'):unitStr}
                </span>
              </div>
            </div>

            <div style={{ fontSize: 11.5, color: 'var(--slate-ink-2)', marginBottom: 6 }}>
              {pick('3. Click dial range or drag rotary knob', '3. 点选档位或左右拖动选择盘')}
            </div>
            <div className="lab-rotary">
              <div className="lab-knob" style={{transform:`rotate(${(METER_MODES.findIndex(m=>m.id===meterMode)-3)*40}deg)`}}/>
              <input type="range" aria-label={pick('Meter dial', '仪表旋钮')} aria-valuetext={zh ? METER_MODES.find(m=>m.id===meterMode)?.label : METER_MODES.find(m=>m.id===meterMode)?.enLabel}
                min={0} max={METER_MODES.length-1} value={METER_MODES.findIndex(m=>m.id===meterMode)}
                onChange={e=>triggerMode(METER_MODES[Number(e.target.value)].id)}/>
              <strong>{METER_MODES.find(m=>m.id===meterMode)?.short}</strong>
            </div>
            <fieldset className="dmm-dial-grid" aria-label={pick('Multimeter range selector', '虚拟万用表档位')}>
              {METER_MODES.map((m) => (
                <InstrumentTooltip key={m.id} content={zh ? m.label : m.enLabel}>
                  <button
                    type="button"
                    aria-pressed={meterMode === m.id}
                    className={`dial-key ${meterMode === m.id ? 'active' : ''}`}
                    onClick={() => triggerMode(m.id)}
                  >
                    {m.short}
                  </button>
                </InstrumentTooltip>
              ))}
            </fieldset>
          </div>

          {blind && <button type="button" className="btn btn-primary" disabled={isDangerReading || valStr === '---' || !!notes[recordKey]}
            onClick={() => setNotes({ ...notes, [recordKey]: `${zh ? activeProbe.label : sceneEn.probes[activeProbe.id] ?? activeProbe.label} · ${valStr} ${unitStr}` })}>{pick('Log reading', '记录本次测量')}</button>}
          {Object.entries(notes).map(([key, text]) => <p className="rig-log" key={key}>{text}</p>)}
          {guess && <p>{pick(`Score ${(guess === blindId ? 60 : 0) + Math.round(40 / remaining.length)} / 100 · Your call: ${sceneEn.faults[guess]?.label ?? guess}. Actual: ${sceneEn.faults[activeFault.id]?.label ?? activeFault.label}. Logged readings still match ${remaining.length} candidate(s).`, `得分 ${(guess === blindId ? 60 : 0) + Math.round(40 / remaining.length)} / 100 · 你的判断：${scene.faults.find(f => f.id === guess)?.label}。实际为 ${activeFault.label}。读数仍符合 ${remaining.length} 个故障，证据分为 40 除以候选数。`)}</p>}
          {!blind && <div className={`verdict-box ${isFaultActive ? 'is-alarm' : 'is-ok'}`}>
            <div className="verdict-title">
              <Zap size={15} />
              <span>{isFaultActive ? pick('Fault symptom & physics', '故障现象与机理') : pick('Healthy baseline state', '正常基准状态')}</span>
            </div>
            <p className="verdict-sub">{zh ? activeFault.phenomenon : sceneEn.faults[activeFault.id]?.phenomenon ?? activeFault.phenomenon}</p>
          </div>}
        </aside>
      </div>
    </div>
  );
};
