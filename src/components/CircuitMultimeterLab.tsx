import React, { useState } from 'react';

type CircuitSceneId = 'psc' | 'latch' | 'inverter' | 'rcd';
type MeterMode = 'acv' | 'dcv' | 'ohm' | 'diode' | 'cap' | 'meg' | 'clamp';

interface ProbeOption {
  id: string;
  label: string;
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
    title: '单相 PSC 压缩机 C/S/R 绕组与运行电容故障台',
    subtitle: '模拟 C/S/R 三次电阻识别、35μF 电容失容堵转、内置保护器热跳假开路与绕组碰壳接地',
    defaultMode: 'ohm',
    probes: [
      { id: 'CR', label: 'C ↔ R（主绕组）' },
      { id: 'CS', label: 'C ↔ S（副绕组）' },
      { id: 'RS', label: 'R ↔ S（串联总阻）' },
      { id: 'CAP', label: '运行电容两端' },
      { id: 'CPE', label: 'C ↔ 裸铜管 PE' },
      { id: 'CLAMP_MAIN', label: '钳测总火线 L' },
    ],
    faults: [
      {
        id: 'normal',
        label: '正常制冷工况',
        phenomenon: '压缩机干脆起转平稳制冷，总电流 6.8A，电容支路移相电流 3.1A；离线三次阻值 1.6 + 3.5 = 5.1Ω 闭合。',
        linkedKp: 'comp.csr',
        readings: {
          ohm: { CR: ['1.6', 'Ω'], CS: ['3.5', 'Ω'], RS: ['5.1', 'Ω'], CAP: ['OL', 'MΩ (隔直)'], CPE: ['OL', 'MΩ'], CLAMP_MAIN: ['---', '切钳表档'] },
          acv: { CR: ['221.2', 'V AC'], CS: ['248.5', 'V AC'], RS: ['291.0', 'V AC'], CAP: ['291.0', 'V AC (叠加反电势)'], CPE: ['221.2', 'V AC'], CLAMP_MAIN: ['---', '切钳表档'] },
          dcv: { CR: ['0.0', 'V DC'], CS: ['0.0', 'V DC'], RS: ['0.0', 'V DC'], CAP: ['0.0', 'V DC (已放电)'], CPE: ['0.0', 'V DC'], CLAMP_MAIN: ['---', '---'] },
          diode: { CR: ['0.002', 'V (导通绕组)'], CS: ['0.005', 'V'], RS: ['0.007', 'V'], CAP: ['OL', '无PN结'], CPE: ['OL', '正常'], CLAMP_MAIN: ['---', '---'] },
          cap: { CR: ['---', '勿带绕组测容'], CS: ['---', '勿带绕组测容'], RS: ['---', '勿带绕组测容'], CAP: ['35.1', 'μF (标称35±5%)'], CPE: ['0.00', 'μF'], CLAMP_MAIN: ['---', '---'] },
          meg: { CR: ['0.00', 'MΩ (同绕组)'], CS: ['0.00', 'MΩ'], RS: ['0.00', 'MΩ'], CAP: ['禁止', '禁摇薄膜电容'], CPE: ['>500', 'MΩ (绝缘极佳)'], CLAMP_MAIN: ['---', '---'] },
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
          meg: { CR: ['0.00', 'MΩ'], CS: ['0.00', 'MΩ'], RS: ['0.00', 'MΩ'], CAP: ['禁止', '---'], CPE: ['>500', 'MΩ (未漏电)'], CLAMP_MAIN: ['---', '---'] },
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
          meg: { CR: ['>200', 'MΩ (C柱悬空)'], CS: ['>200', 'MΩ'], RS: ['0.00', 'MΩ'], CAP: ['禁止', '---'], CPE: ['>300', 'MΩ (对地完好)'], CLAMP_MAIN: ['---', '---'] },
          clamp: { CR: ['0.00', 'A'], CS: ['0.00', 'A'], RS: ['---', '---'], CAP: ['0.00', 'A'], CPE: ['0.000', 'A'], CLAMP_MAIN: ['0.00', 'A (热保断开无流)'] },
        },
      },
      {
        id: 'groundFault',
        label: '故障：绕组酸蚀碰壳接地',
        phenomenon: '一推上闸启动压缩机瞬间，配电箱 30mA 漏电保护器秒跳（复位方钮弹出）！500V 兆欧表测 C 对裸铜管仅 0.08 MΩ！',
        linkedKp: 'comp.winding-test',
        readings: {
          ohm: { CR: ['1.6', 'Ω'], CS: ['3.5', 'Ω'], RS: ['5.1', 'Ω'], CAP: ['OL', 'MΩ'], CPE: ['24.5', 'kΩ (低压欧姆档易漏判)'], CLAMP_MAIN: ['---', '---'] },
          acv: { CR: ['0.0', 'V (上级漏保已跳断)'], CS: ['0.0', 'V'], RS: ['0.0', 'V'], CAP: ['0.0', 'V'], CPE: ['0.0', 'V'], CLAMP_MAIN: ['---', '---'] },
          dcv: { CR: ['0.0', 'V'], CS: ['0.0', 'V'], RS: ['0.0', 'V'], CAP: ['0.0', 'V'], CPE: ['0.0', 'V'], CLAMP_MAIN: ['---', '---'] },
          diode: { CR: ['0.002', 'V'], CS: ['0.005', 'V'], RS: ['0.007', 'V'], CAP: ['OL', '---'], CPE: ['OL', '3V顶不开微裂'], CLAMP_MAIN: ['---', '---'] },
          cap: { CR: ['---', '---'], CS: ['---', '---'], RS: ['---', '---'], CAP: ['35.0', 'μF'], CPE: ['---', '---'], CLAMP_MAIN: ['---', '---'] },
          meg: { CR: ['0.00', 'MΩ'], CS: ['0.00', 'MΩ'], RS: ['0.00', 'MΩ'], CAP: ['禁止', '---'], CPE: ['0.08', 'MΩ (<0.5MΩ 碰壳报废!)'], CLAMP_MAIN: ['---', '---'] },
          clamp: { CR: ['---', '已跳闸'], CS: ['---', '已跳闸'], RS: ['---', '---'], CAP: ['---', '---'], CPE: ['0.48', 'A (对地大漏流秒跳!)'], CLAMP_MAIN: ['0.00', 'A (RCD已切断)'] },
        },
      },
    ],
  },
  {
    id: 'latch',
    code: 'SCH-02 · 二次启保停控制链',
    title: '二次“启保停”自锁回路、热继 95-96 与主触点虚接压降台',
    subtitle: '掌握带电顺藤摸瓜查安全链断点与带载“毫伏/低伏压降法”抓接触器主触点烧蚀虚接',
    defaultMode: 'acv',
    probes: [
      { id: 'A1_A2', label: '线圈 A1 ↔ A2' },
      { id: 'FR_95_96', label: '热继 95 ↔ 96 两端' },
      { id: 'KM_13_14', label: '自锁 13 ↔ 14 两端' },
      { id: 'MAIN_L1_T1', label: '主触点 1/L1 ↔ 2/T1 纵向压降' },
    ],
    faults: [
      {
        id: 'runOk',
        label: '正常吸合自锁运行',
        phenomenon: '按下 SB2 后 KM 啪声吸合并借 13-14 自锁保持；所有闭合触点两端压降均为 0V，220V 全额加在 KM 线圈两端。',
        linkedKp: 'draw.control-circuit',
        readings: {
          acv: { A1_A2: ['221.0', 'V AC (吸合正常)'], FR_95_96: ['0.00', 'V AC (闭合导通)'], KM_13_14: ['0.00', 'V AC (已自锁闭合)'], MAIN_L1_T1: ['0.03', 'V AC (银触点极佳)'] },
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
        phenomenon: '按启动钮 SB2 毫无反应！串联分压铁律：唯一断开的 FR(95-96) 独自吞掉全部 221V 控制电压，线圈 A1-A2 为 0V！',
        linkedKp: 'ctrl.thermal-relay',
        readings: {
          acv: { A1_A2: ['0.0', 'V AC (无控制电)'], FR_95_96: ['221.0', 'V AC (谁断谁吃满压!)'], KM_13_14: ['0.0', 'V AC'], MAIN_L1_T1: ['221.0', 'V (断开)'] },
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
          acv: { A1_A2: ['0.0', 'V AC (松手失电)'], FR_95_96: ['0.00', 'V AC (完好)'], KM_13_14: ['221.0', 'V AC (自锁支路开路)'], MAIN_L1_T1: ['221.0', 'V'] },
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
          acv: { A1_A2: ['220.5', 'V AC'], FR_95_96: ['0.00', 'V AC'], KM_13_14: ['0.00', 'V AC'], MAIN_L1_T1: ['18.2', 'V AC (严重烧蚀虚接!)'] },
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
    title: '变频外机主板“整流—有源PFC—380V直流母线—IPM逆变”实验台',
    subtitle: '实测待机 310V→加载 380V 母线跃升、预充电继电器假吸合塌陷、5V 外设拉死与 IPM 六步续流管压降',
    defaultMode: 'dcv',
    probes: [
      { id: 'BUS_PN', label: '直流母线 P(+) ↔ N(-)' },
      { id: 'RY_DROP', label: '预充电旁路继电器触点两端' },
      { id: 'VCC_15V', label: '开关电源 +15V ↔ GND' },
      { id: 'MCU_5V', label: '主控/压传 +5V ↔ GND' },
      { id: 'IPM_NW', label: 'IPM 下桥 N → W（拔压机线）' },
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
        phenomenon: '待机母线有 310V 看似正常，压缩机刚一起转抽大电流，全部电流硬挤过 PTC 预充电电阻，母线瞬间塌到 138V 报 P0/欠压保护！',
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
        phenomenon: '外机整板黑屏灯全灭，内机报“通讯故障”！母线明明躺着 311V DC，开关电源却因外部压传芯片短路进入打嗝保护，一拔压传整板秒复活！',
        linkedKp: 'sens.pressure-transducer',
        readings: {
          dcv: { BUS_PN: ['311.0', 'V DC (注意仍有高压!)'], RY_DROP: ['0.0', 'V'], VCC_15V: ['2.1', 'V (打嗝跳变)'], MCU_5V: ['0.35', 'V DC (被压传拉死!)'], IPM_NW: ['0.0', 'V'] },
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
    title: 'TN-S 五线制与 30mA 剩余电流保护器（RCD）接线禁区实验台',
    subtitle: '直观验证“抱钳火零算差流”、出线零地混接开机秒跳，以及违规将 PE 穿进零序磁环导致碰壳拒动的致命原理',
    defaultMode: 'clamp',
    probes: [
      { id: 'CLAMP_LN', label: '毫安钳同时抱 L + N（测剩余电流）' },
      { id: 'CLAMP_PE', label: '钳测外壳 PE 保护地线' },
      { id: 'LOAD_N_PE', label: '脱线测负载侧 N ↔ PE 阻值' },
      { id: 'SHELL_EARTH', label: '外壳 ↔ 大地接触电压' },
    ],
    faults: [
      {
        id: 'tnsClean',
        label: '标准 TN-S 接线（2P 漏保，PE 绕外）',
        phenomenon: '火线进 10.000A、零线回 9.999A，零序磁环差流仅 0.9mA (<15mA 不动作门槛)，设备外壳对地 0V 安全可靠。',
        linkedKp: 'prot.rcd',
        readings: {
          clamp: { CLAMP_LN: ['0.9', 'mA (平衡不跳)'], CLAMP_PE: ['0.9', 'mA (微小EMC本底)'], LOAD_N_PE: ['---', '切欧姆档'], SHELL_EARTH: ['---', '切交流档'] },
          ohm: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['OL', 'MΩ (零地严格分家)'], SHELL_EARTH: ['0.18', 'Ω (PE接地极佳)'] },
          acv: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['0.4', 'V AC'], SHELL_EARTH: ['0.0', 'V AC (安全等电位)'] },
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
          acv: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['1.2', 'V'], SHELL_EARTH: ['6.8', 'V AC (一旦PE松脱即升至220V!)'] },
          dcv: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['0.0', 'V'], SHELL_EARTH: ['0.0', 'V'] },
          diode: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['OL', '---'], SHELL_EARTH: ['---', '---'] },
          cap: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['---', '---'], SHELL_EARTH: ['---', '---'] },
          meg: { CLAMP_LN: ['---', '---'], CLAMP_PE: ['---', '---'], LOAD_N_PE: ['>200', 'MΩ'], SHELL_EARTH: ['---', '---'] },
        },
      },
    ],
  },
];

const METER_MODES: { id: MeterMode; label: string }[] = [
  { id: 'acv', label: 'V~ 交流电压' },
  { id: 'dcv', label: 'V⎓ 直流电压' },
  { id: 'ohm', label: 'Ω 低阻欧姆' },
  { id: 'diode', label: '─►|─ 二极管' },
  { id: 'cap', label: 'μF 电容档' },
  { id: 'meg', label: '500V 兆欧表' },
  { id: 'clamp', label: 'A/mA 钳形表' },
];

interface CircuitMultimeterLabProps {
  onOpenKp: (kpId: string) => void;
}

export const CircuitMultimeterLab: React.FC<CircuitMultimeterLabProps> = ({ onOpenKp }) => {
  const [sceneId, setSceneId] = useState<CircuitSceneId>('psc');
  const scene = SCENES.find((s) => s.id === sceneId)!;
  const [faultId, setFaultId] = useState<string>(scene.faults[0].id);
  const [probeId, setProbeId] = useState<string>(scene.probes[0].id);
  const [meterMode, setMeterMode] = useState<MeterMode>(scene.defaultMode);

  const handleSceneChange = (nextId: CircuitSceneId) => {
    const nextScene = SCENES.find((s) => s.id === nextId)!;
    setSceneId(nextId);
    setFaultId(nextScene.faults[0].id);
    setProbeId(nextScene.probes[0].id);
    setMeterMode(nextScene.defaultMode);
  };

  const activeFault = scene.faults.find((f) => f.id === faultId) ?? scene.faults[0];
  const activeProbe = scene.probes.find((p) => p.id === probeId) ?? scene.probes[0];
  const [valStr, unitStr] = activeFault.readings[meterMode]?.[activeProbe.id] ?? ['---', '切换档位'];
  const isFaultActive = faultId !== scene.faults[0].id;

  return (
    <div>
      {/* Scene Switcher Strip */}
      <div
        style={{
          padding: '12px 20px',
          borderBottom: '1.5px solid var(--rule-heavy)',
          background: 'var(--paper)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {SCENES.map((sc) => (
            <button
              key={sc.id}
              type="button"
              className={`bp-btn ${sc.id === sceneId ? 'primary' : ''}`}
              onClick={() => handleSceneChange(sc.id)}
            >
              {sc.code}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="bp-btn"
          onClick={() => onOpenKp(activeFault.linkedKp)}
        >
          查看对应原理解析 ({activeFault.linkedKp})
        </button>
      </div>

      <div className="lab-split">
        {/* Left Schematic & Fault Injection Stage */}
        <div className="lab-canvas-pane">
          <div style={{ marginBottom: 14 }}>
            <span className="mono" style={{ fontSize: 12, color: 'var(--cobalt)', fontWeight: 700 }}>
              {scene.code}
            </span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 23, margin: '4px 0 6px' }}>
              {scene.title}
            </h2>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-3)' }}>{scene.subtitle}</p>
          </div>

          {/* 1. Fault Injection Toggle Buttons */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 6 }}>
              第一步：注入或恢复电路元件状态
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {scene.faults.map((f, idx) => (
                <button
                  key={f.id}
                  type="button"
                  className={`bp-btn ${f.id === faultId ? (idx === 0 ? 'active' : 'danger') : ''}`}
                  onClick={() => setFaultId(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Blueprint Schematic SVG */}
          <div
            style={{
              border: '1px solid var(--rule-strong)',
              background: 'var(--paper)',
              padding: 16,
              marginBottom: 16,
            }}
          >
            {sceneId === 'psc' && (
              <svg viewBox="0 0 640 220" width="100%" aria-label="单相PSC压缩机原理图">
                <line x1="30" y1="36" x2="255" y2="36" stroke="var(--vermilion)" strokeWidth="2.2" />
                <text x="24" y="24" fontSize="12" fontFamily="var(--font-mono)" fill="var(--vermilion)">
                  L 220V~ 50Hz
                </text>
                <line x1="30" y1="188" x2="465" y2="188" stroke="var(--cobalt)" strokeWidth="2.2" />
                <text x="24" y="206" fontSize="12" fontFamily="var(--font-mono)" fill="var(--cobalt)">
                  N 中性线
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
                <text x="382" y="56" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--ink-3)">
                  全封闭壳体 / 裸铜管 (PE)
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
                <text x="172" y="64" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink-2)">
                  {faultId === 'iolOpen' ? '内置热保 [已跳开!]' : '内置热保 IOL'}
                </text>

                {/* C / R / S Nodes */}
                <circle cx="295" cy="70" r="6" fill="var(--amber)" />
                <text x="307" y="74" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)" fill="currentColor">
                  C
                </text>

                <line x1="295" y1="70" x2="245" y2="148" stroke="currentColor" strokeWidth="2.8" />
                <text x="218" y="114" fontSize="11.5" fontFamily="var(--font-mono)" fill="currentColor">
                  主 1.6Ω
                </text>
                <circle cx="245" cy="148" r="6" fill="var(--cobalt)" />
                <text x="223" y="153" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)" fill="currentColor">
                  R
                </text>
                <line x1="245" y1="148" x2="245" y2="188" stroke="var(--cobalt)" strokeWidth="2" />

                <line x1="295" y1="70" x2="345" y2="148" stroke="currentColor" strokeWidth="1.8" />
                <text x="334" y="114" fontSize="11.5" fontFamily="var(--font-mono)" fill="currentColor">
                  副 3.5Ω
                </text>
                <circle cx="345" cy="148" r="6" fill="var(--amber)" />
                <text x="356" y="153" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)" fill="currentColor">
                  S
                </text>

                {/* Ground fault spark */}
                {faultId === 'groundFault' && (
                  <path
                    d="M345 148 L368 134"
                    stroke="var(--vermilion)"
                    strokeWidth="2.5"
                    strokeDasharray="3 2"
                  />
                )}

                {/* CBB65 Run Capacitor */}
                <path d="M345 148 H465 V162" fill="none" stroke="var(--amber)" strokeWidth="2" />
                <line x1="448" y1="162" x2="482" y2="162" stroke="currentColor" strokeWidth="2.5" />
                <line x1="448" y1="171" x2="482" y2="171" stroke="currentColor" strokeWidth="2.5" />
                <line x1="465" y1="171" x2="465" y2="188" stroke="var(--cobalt)" strokeWidth="2" />
                <text
                  x="490"
                  y="171"
                  fontSize="12"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                  fill={faultId === 'capOpen' ? 'var(--vermilion)' : 'var(--emerald)'}
                >
                  {faultId === 'capOpen' ? 'CBB65: 0.4μF 失容!' : 'CBB65: 35μF/450V'}
                </text>
              </svg>
            )}

            {sceneId === 'latch' && (
              <svg viewBox="0 0 600 185" width="100%" aria-label="二次启保停控制与主触点压降图">
                <line x1="30" y1="20" x2="30" y2="165" stroke="var(--vermilion)" strokeWidth="2.5" />
                <text x="16" y="15" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--vermilion)">
                  L1 220V
                </text>
                <line x1="565" y1="20" x2="565" y2="165" stroke="var(--cobalt)" strokeWidth="2.5" />
                <text x="550" y="15" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--cobalt)">
                  N 0V
                </text>

                <line x1="30" y1="68" x2="105" y2="68" stroke="currentColor" strokeWidth="1.8" />
                <line
                  x1="105"
                  y1="68"
                  x2="155"
                  y2={faultId === 'frTrip' ? '48' : '68'}
                  stroke={faultId === 'frTrip' ? 'var(--vermilion)' : 'var(--emerald)'}
                  strokeWidth="2.4"
                />
                <text x="96" y="44" fontSize="11" fontFamily="var(--font-mono)" fill="currentColor">
                  FR(95-96)
                </text>

                <line x1="155" y1="68" x2="225" y2="68" stroke="currentColor" strokeWidth="1.8" />
                <line x1="225" y1="68" x2="268" y2="68" stroke="var(--emerald)" strokeWidth="2.2" />
                <text x="220" y="44" fontSize="11" fontFamily="var(--font-mono)" fill="currentColor">
                  SB1 停止
                </text>

                <line x1="268" y1="68" x2="315" y2="68" stroke="currentColor" strokeWidth="1.8" />
                <line x1="315" y1="68" x2="365" y2="52" stroke="currentColor" strokeWidth="1.8" />
                <text x="312" y="44" fontSize="11" fontFamily="var(--font-mono)" fill="currentColor">
                  SB2 启动
                </text>
                <line x1="365" y1="68" x2="430" y2="68" stroke="currentColor" strokeWidth="1.8" />

                {/* 13-14 Self Latch */}
                <path d="M290 68 V122 H315" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <line
                  x1="315"
                  y1="122"
                  x2="365"
                  y2={faultId === 'runOk' || faultId === 'pittedMain' ? '122' : '104'}
                  stroke={faultId === 'latchOpen' ? 'var(--vermilion)' : 'var(--cobalt)'}
                  strokeWidth="2.2"
                  strokeDasharray={faultId === 'latchOpen' ? '4 3' : undefined}
                />
                <path d="M365 122 H395 V68" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <text x="302" y="142" fontSize="11" fontFamily="var(--font-mono)" fill="var(--cobalt)">
                  KM(13-14) 自锁支路
                </text>

                <rect
                  x="430"
                  y="48"
                  width="68"
                  height="40"
                  fill={faultId === 'runOk' || faultId === 'pittedMain' ? 'var(--emerald-soft)' : 'var(--sheet)'}
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <text x="442" y="73" fontSize="12.5" fontWeight="700" fontFamily="var(--font-mono)" fill="currentColor">
                  KM线圈
                </text>
                <line x1="498" y1="68" x2="565" y2="68" stroke="currentColor" strokeWidth="1.8" />

                <text x="30" y="168" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--ink-2)">
                  一次主触点 1/L1—2/T1 状态：
                  {faultId === 'pittedMain'
                    ? ' 银触头烧蚀氧化 (带载压降 18.2V!)'
                    : faultId === 'runOk'
                    ? ' 闭合良好 (压降 0.03V)'
                    : ' 释放断开'}
                </text>
              </svg>
            )}

            {sceneId === 'inverter' && (
              <svg viewBox="0 0 640 175" width="100%" aria-label="变频外机交直交五站框图">
                <rect x="14" y="48" width="96" height="76" fill="var(--sheet)" stroke="var(--rule-strong)" />
                <text x="62" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
                  预充电+RY
                </text>
                <text x="62" y="100" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--cobalt)">
                  {faultId === 'prechargeFail' ? 'RY触点未吸!' : 'RY旁路闭合'}
                </text>

                <line x1="110" y1="86" x2="144" y2="86" stroke="currentColor" strokeWidth="2" />
                <rect x="144" y="48" width="98" height="76" fill="var(--sheet)" stroke="var(--rule-strong)" />
                <text x="193" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
                  桥式整流
                </text>
                <text x="193" y="100" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--ink-3)">
                  √2×220≈311V
                </text>

                <line x1="242" y1="86" x2="276" y2="86" stroke="var(--amber)" strokeWidth="2.2" />
                <rect x="276" y="48" width="104" height="76" fill="var(--sheet)" stroke="var(--amber)" strokeWidth="1.6" />
                <text x="328" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
                  Boost PFC
                </text>
                <text x="328" y="100" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--emerald)">
                  升压稳流 PF0.99
                </text>

                <line x1="380" y1="86" x2="414" y2="86" stroke="var(--vermilion)" strokeWidth="2.6" />
                <rect x="414" y="36" width="96" height="100" fill="var(--sheet)" stroke="var(--cobalt)" strokeWidth="1.8" />
                <text x="462" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
                  直流母线 P-N
                </text>
                <text x="462" y="88" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--vermilion)">
                  {faultId === 'invNormal' ? '380V DC' : faultId === 'prechargeFail' ? '138V 塌陷!' : faultId === 'ipmShorted' ? '0V 短路!' : '311V 待机'}
                </text>
                <text x="462" y="116" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-2)">
                  {faultId === 'sensor5vShort' ? '+5V 被压传拉死!' : 'SMPS +15V/+5V'}
                </text>

                <line x1="510" y1="86" x2="538" y2="86" stroke="var(--cobalt)" strokeWidth="2.2" />
                <rect
                  x="538"
                  y="48"
                  width="90"
                  height="76"
                  fill="var(--sheet)"
                  stroke={faultId === 'ipmShorted' ? 'var(--vermilion)' : 'var(--rule-strong)'}
                  strokeWidth="1.8"
                />
                <text x="583" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
                  IPM 六管桥
                </text>
                <text x="583" y="100" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="currentColor">
                  {faultId === 'ipmShorted' ? 'W下桥 0.00V!' : '0.48V×6 对称'}
                </text>
              </svg>
            )}

            {sceneId === 'rcd' && (
              <svg viewBox="0 0 600 180" width="100%" aria-label="TN-S漏电保护器零序磁环对账图">
                <line x1="30" y1="48" x2="430" y2="48" stroke="var(--vermilion)" strokeWidth="2.2" />
                <text x="24" y="38" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--vermilion)">
                  L 相线 (进 10A)
                </text>
                <line x1="30" y1="92" x2="430" y2="92" stroke="var(--cobalt)" strokeWidth="2.2" />
                <text x="24" y="110" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--cobalt)">
                  N 工作零线
                </text>

                {/* PE Line */}
                <path
                  d={faultId === 'peThroughRing' ? 'M 30 144 L 180 110 H 250 L 310 144 H 430' : 'M 30 144 H 430'}
                  fill="none"
                  stroke="var(--emerald)"
                  strokeWidth="2.2"
                  strokeDasharray="6 3"
                />
                <text x="24" y="164" fontSize="11.5" fontFamily="var(--font-mono)" fill="var(--emerald)">
                  {faultId === 'peThroughRing' ? 'PE 违规穿进了零序磁环（致命拒动！）' : 'PE 黄绿保护线（绕开磁环直连外壳）'}
                </text>

                {/* Zero-sequence CT Ring */}
                <ellipse
                  cx="215"
                  cy={faultId === 'peThroughRing' ? '82' : '70'}
                  rx="24"
                  ry={faultId === 'peThroughRing' ? '48' : '38'}
                  fill="none"
                  stroke="var(--amber)"
                  strokeWidth="3"
                />
                <text x="168" y="22" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--amber)">
                  RCD 零序磁环
                </text>

                {faultId === 'nPeMix' && (
                  <line x1="350" y1="92" x2="350" y2="144" stroke="var(--vermilion)" strokeWidth="3" />
                )}

                <rect x="430" y="34" width="136" height="122" fill="var(--sheet)" stroke="var(--rule-strong)" strokeWidth="1.8" />
                <text x="498" y="84" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">
                  空调外机负载
                </text>
                <text x="498" y="108" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink-2)">
                  金属外壳接 PE
                </text>
              </svg>
            )}
          </div>

          {/* 2. Probe Point Selector */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 6 }}>
              第二步：选择表笔搭接测点（配合右侧虚拟仪表档位观察读数）
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {scene.probes.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`bp-btn mono ${p.id === probeId ? 'active' : ''}`}
                  onClick={() => setProbeId(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Virtual Multimeter / Megger / Clamp Rack */}
        <aside className="lab-dmm-pane">
          <div className="dmm-unit-box">
            <div
              className="mono"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 11,
                color: '#FBBF24',
                marginBottom: 8,
              }}
            >
              <span>TRUE-RMS · CAT III 600V</span>
              <span>测点：{activeProbe.label}</span>
            </div>

            <div className="dmm-screen">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                <span className="dmm-digits">{valStr}</span>
                <span className="mono" style={{ fontSize: 13.5, fontWeight: 700 }}>
                  {unitStr}
                </span>
              </div>
            </div>

            <div style={{ fontSize: 11.5, color: '#94A3B8', marginBottom: 6 }}>
              第三步：旋转切换仪表功能档位
            </div>
            <div className="dmm-dial-grid" role="radiogroup" aria-label="虚拟万用表档位">
              {METER_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={meterMode === m.id}
                  className={`dial-key ${meterMode === m.id ? 'active' : ''}`}
                  onClick={() => setMeterMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`bp-callout ${isFaultActive ? 'danger' : 'tip'}`}
            style={{ margin: 0 }}
          >
            <div className="bp-callout-hdr">
              {isFaultActive ? 'FAULT PHENOMENON · 故障现象与机理' : 'NORMAL OPERATION · 正常基准状态'}
            </div>
            <p style={{ fontSize: 13.5, margin: 0 }}>{activeFault.phenomenon}</p>
          </div>
        </aside>
      </div>
    </div>
  );
};
