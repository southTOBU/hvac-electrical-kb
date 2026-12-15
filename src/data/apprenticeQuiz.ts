export type ApprenticeQuiz = {
  id: string;
  sectionId: string;
  stem: string;
  options: string[];
  correctIndex: number;
  explanations: string[];
  field: string;
  safety: boolean;
};

// Pair the two languages at option level to keep the reason attached to the choice.
// Author order is stable for both editions and independent of the exam engine.
type Pair = [zh: string, en: string];
type Choice = [text: Pair, reason: Pair];
type Task = [section: string, highRisk: boolean, key: 0 | 1 | 2, stem: Pair,
  choices: [Choice, Choice, Choice], field: Pair];
const tasks: Task[] = [
  ["mind.five-senses-30s", true, 1,
    ["机房泄漏警报响起，门外没有异味。学徒先做什么？", "A leak alarm sounds. There is no smell outside the plant room. What comes first?"], [
      [["按气味判断报警真假", "Judge the alarm by smell"],
       ["有些气体难以嗅辨，气味也量不出浓度。", "Some gases give little warning. Smell cannot measure concentration."]],
      [["留在安全区，警示旁人并按预案通报", "Stay clear, warn others and follow the emergency plan"],
       ["把现场交给获授权的应急人员，避免让旁人暴露。", "Keeping people away limits exposure while the authorised response team takes over."]],
      [["等压缩机停机才通报", "Wait for compressor shutdown before reporting"],
       ["停机状态不能说明空气适合呼吸，等待还会延误通报。", "A stopped compressor tells you nothing about breathable air. Waiting delays the warning."]]
    ], ["从安全处报告地点、报警类型和人员情况。", "Report the location, alarm type and people at risk from a safe place."]],
  ["mind.three-realms-cut", false, 2,
    ["末端不冷，冷水供温正常，盘管风量刚降到原来一半。先核对什么？", "A room is warm. Chilled water supply temperature is normal but coil airflow has just halved. What would you check first?"], [
      [["机组冷媒总量", "Total plant refrigerant charge"],
       ["单个末端风量下降已有更直接的线索，供温也未偏离。", "One terminal lost airflow while plant supply temperature held steady."]],
      [["主机导叶角度", "Chiller guide vane angle"],
       ["主机调节容量，导叶角度不能解释局部风量骤降。", "Plant capacity control cannot explain a sudden local airflow loss on its own."]],
      [["过滤器压差与风机趋势", "Filter differential pressure and fan trends"],
       ["阻塞或风机出力不足都会减少盘管通过的空气。", "A restriction or reduced fan output could cut air movement across the coil."]]
    ], ["比较同一风机指令下的历史风量与压差。", "Compare airflow and differential pressure at the same fan command."]],
  ["mind.half-split-search", true, 0,
    ["仿真图上串联触点依次为 A、B、C、D，只有一处开路。B 后对公共端为 24 V，D 后为 0 V。下个读数选哪里？", "A simulated series chain A, B, C, D has one open contact. After B the reading to common is 24 V, after D it is 0 V. Which point next?"], [
      [["C 后", "After C"],
       ["此处有电压则查 D，电压为零则查 C。", "Voltage here points to D. A zero reading points to C."]],
      [["A 后", "After A"],
       ["B 后已有电压，A 已允许信号通过。", "Voltage after B proves that A passed the signal in this model."]],
      [["D 后", "After D"],
       ["重复末端数据无法区分 C 和 D。", "Repeating the end reading cannot distinguish C from D."]]
    ], ["在纸上标出已知边界，保持同一个参考点。", "Mark the known boundaries on paper and keep a common reference."]],
  ["mind.cross-verify", false, 1,
    ["楼控显示出水温度突升，现场表、流量和负荷同期平稳。什么最能核实这条异常？", "The BMS shows a sudden rise in leaving water temperature. Local display, flow and load remain steady. What checks the discrepancy best?"], [
      [["打开同一点位的另一张趋势图", "Open another trend of the same tag"],
       ["两张图可能共用一个坏信号。", "Both charts can share one faulty signal."]],
      [["比对同位置、同时刻的独立校准温度记录", "Compare an independent calibrated reading at the same place and time"],
       ["匹配位置和时间能减少分层、延时等干扰。", "Matching place and time reduces the effects of stratification and lag."]],
      [["比较上个月的平均供温", "Compare last month’s mean supply temperature"],
       ["长期均值会掩盖短时突变。", "A long average can hide a brief excursion."]]
    ], ["核对点名、单位、更新时间和信号来源。", "Check the tag, units, timestamp and signal source."]],
  ["mind.murderer-vs-victim", true, 2,
    ["两只替换接触器都在吸合时反复抖动，触点随后烧蚀。哪项最值得追溯？", "Two replacement contactors both chattered on pickup and later showed burnt contacts. What history matters most?"], [
      [["接触器主触点的累计通电时长", "Accumulated main contact service hours"],
       ["新件随吸合立即抖动，累计时长解释不了重复出现的初始异常。", "Chatter begins on pickup even on fresh replacements. Hours alone cannot explain the repeated onset."]],
      [["接触器稳定吸合后的线圈电压", "Steady coil voltage after pickup"],
       ["稳定段正常仍可能漏掉最初的瞬时压降。", "Normal steady voltage can hide a brief pickup sag."]],
      [["吸合瞬间的线圈端电压与控制指令", "Coil terminal voltage and control demand at pickup"],
       ["供电跌落或控制信号中断会让接触器反复开合，造成电弧损伤。", "Voltage sag or interrupted demand can cause repeated switching and arc damage."]]
    ], ["把首次异常放在时间线上，分清原因与后果。", "Place the first abnormal event on a timeline to separate cause from damage."]],
  ["mind.cost-irreversible-gate", true, 0,
    ["刚换过过滤器的机组出现低压报警。哪条记录能以最低干预成本缩小范围？", "A low-pressure trip follows an air filter change. Which record narrows the search with the least disturbance?"], [
      [["换前换后的风量和过滤器压差", "Airflow and filter pressure drop before and after"],
       ["同一负荷下，风量变化可提示蒸发器热负荷发生了变化。", "At comparable demand a shift in airflow can explain a change in evaporator load."]],
      [["膨胀阀调整后的新过热度", "Superheat after valve adjustment"],
       ["改变原设定会丢掉故障发生时的基线。", "An adjustment destroys the original baseline."]],
      [["追加冷媒后的吸气压力", "Suction pressure after adding refrigerant"],
       ["低压还可能由换热不足引起，单一报警并未证明缺冷媒。", "Low heat input can also lower suction pressure. The alarm alone cannot establish a shortage."]]
    ], ["保留首发记录，先找不改变设备状态的证据。", "Preserve the first event and look for evidence that leaves the plant unchanged."]],
  ["ref.txv-eev", false, 2,
    ["在热力膨胀阀示意图上，外平衡管把哪个压力送到膜片下侧？", "On a thermostatic expansion valve diagram, what pressure does the external equaliser carry to the underside of the diaphragm?"], [
      [["感温包压力", "Bulb pressure"],
       ["感温包的压力作用在膜片另一侧，促使阀开启。", "The bulb acts on the opposite side to open the valve."]],
      [["储液器出口压力", "Receiver outlet pressure"],
       ["该处在高压侧，不能代表蒸发器出口。", "This high-side reading cannot represent the evaporator outlet."]],
      [["蒸发器出口附近的压力", "Pressure near the evaporator outlet"],
       ["它让阀感受到经过分配器与盘管压降后的压力。", "This accounts for pressure drop through the distributor and coil."]]
    ], ["在图上把感温包和外平衡取压位置一起圈出。", "Circle the bulb and equalising connection on the drawing."]],
  ["ref.refrigerants-co2", true, 0,
    ["R744 高压侧已进入跨临界循环的超临界区。为什么图上写气体冷却器？", "The high side of an R744 cycle operates above the critical point. Why is the heat exchanger called a gas cooler?"], [
      [["该区放热没有气液冷凝界面", "Heat rejection there has no vapour–liquid phase boundary"],
       ["在超临界区，常规的冷凝饱和温度不适用。", "There is no conventional condensing saturation temperature in this region."]],
      [["低压侧只能流过气体", "Only gas can circulate on the low side"],
       ["低压侧仍可存在蒸发过程。", "Evaporation can still occur on the low side."]],
      [["设备只在冬季放热", "Heat is rejected only in winter"],
       ["名称取决于热力状态，与季节无直接对应。", "The name describes a thermodynamic process, independent of the season."]]
    ], ["在压力焓图上先找临界点和运行轨迹。", "Find the critical point and the operating path on a pressure–enthalpy chart."]],
  ["ref.oil-return", false, 1,
    ["系统长期低负荷运行后油位下降，提升负荷时油位逐渐恢复。立管中什么变化能解释这点？", "Oil level falls at sustained low load and recovers as load rises. What change in the suction riser could explain this?"], [
      [["低负荷使立管气速升高", "Lower load raises gas speed in the riser"],
       ["相近密度和固定管径下，质量流量下降通常使气速下降。", "At similar density and fixed pipe size, lower mass flow generally reduces velocity."]],
      [["低负荷时气速不足以携油上升", "Gas velocity at low load may fail to lift oil"],
       ["较高流量能带回先前滞留的油，仍需查其他回油路径。", "Higher flow can return retained oil. Other return paths still need review."]],
      [["油位下降就能证实对外漏油", "A falling level proves external oil loss"],
       ["提高负荷后油位恢复，提示油可能只是暂时滞留在系统内。", "Recovery with load suggests oil may simply be held up elsewhere in the circuit."]]
    ], ["将油位、运行台数和负荷趋势对齐。", "Align oil level, compressor count and load trends."]],
  ["ref.non-condensables", true, 2,
    ["刚停机时，压力换算出的饱和温度高于室温。仅凭这点能否确认系统中混入空气？", "Just after shutdown, pressure implies a saturation temperature above room temperature. Does this confirm air in the circuit?"], [
      [["能，室温就是冷媒温度", "Yes, room temperature equals refrigerant temperature"],
       ["热交换器还有余热，室温无法代表内部冷媒温度。", "Heat remains in the exchanger. Room air may be cooler than the refrigerant."]],
      [["能，任何正温差都说明有空气", "Yes, any positive difference proves air is present"],
       ["压力基准、温度测点和仪表偏差都可能造成差异。", "Pressure reference, sensor location and uncertainty can all create a difference."]],
      [["不能，要先核实平衡状态与温压依据", "No, establish equilibrium and the pressure–temperature basis first"],
       ["需确认冷媒种类、相态和实际温度，异常偏差也只提供线索。", "Check fluid identity, phase and actual temperature. A residual discrepancy is a clue."]]
    ], ["用同一时刻的稳定记录复核，禁止向大气排放冷媒。", "Use stable, simultaneous data. Never vent refrigerant to atmosphere."]],
  ["craft.copper-flare-swage", false, 1,
    ["扩口照片中，锥形密封面有一道从内缘延伸到外缘的划痕。主要隐患是什么？", "A photo shows a scratch across the flare seat from the inner to the outer edge. What is the main concern?"], [
      [["螺母螺纹决定全部密封性能", "Only the nut threads determine tightness"],
       ["螺母提供压紧力，实际密封依赖锥面接触。", "The nut supplies compression. The mating faces form the seal."]],
      [["划痕可能横穿密封带形成泄漏通道", "The scratch could form a leak path across the sealing band"],
       ["即使扭矩符合规定，锥面也可能没有连续贴合。", "Even correct torque may leave a break in face contact."]],
      [["只要拧紧力矩合格就能忽略划痕", "The specified torque makes the scratch harmless"],
       ["正确力矩控制夹紧力，却不能证明受损锥面已封住。", "Torque controls clamping force but cannot prove a damaged face has sealed."]]
    ], ["检查照片中的同心度、裂纹和接触带。", "Inspect the photo for concentricity, cracks and the contact band."]],
  ["craft.nitrogen-brazing", true, 0,
    ["焊接样管内壁出现松散黑色氧化皮。工艺记录里哪项最相关？", "A brazed sample has loose black scale inside the tube. Which process record matters most?"], [
      [["管内保护气体是否有效排除氧气", "Whether the shielding gas displaced oxygen inside the tube"],
       ["受热铜管内有氧气会生成氧化物，碎屑可能堵塞节流件。", "Oxygen reacts with hot copper. Loose oxide can obstruct metering devices."]],
      [["完工后抽真空的终压", "Final evacuation pressure after assembly"],
       ["抽真空不能清除受热时已形成的氧化皮。", "Evacuation cannot remove scale that formed during heating."]],
      [["管外打磨后的表面光洁度", "External finish after surface cleaning"],
       ["外壁清洁无法说明加热时管内是否有氧。", "A clean outside cannot establish internal oxygen levels during heating."]]
    ], ["只做样件复盘。动火和气瓶作业须按现场许可执行。", "Review the sample only. Hot work and gas cylinders require site controls."]],
  ["craft.pressure-test", true, 2,
    ["密闭定容的干燥氮气试验记录中，夜间温度和压力都下降。先怎样复核？", "A sealed, fixed-volume dry nitrogen test shows lower temperature and pressure overnight. How should the record be checked first?"], [
      [["用表压除以摄氏温度", "Divide gauge pressure by degrees Celsius"],
       ["两者的零点都不符合气体定律的计算基准。", "Neither zero point matches the gas law."]],
      [["把压降全算作泄漏", "Treat the whole drop as leakage"],
       ["即使气体质量不变，冷却也会降压。", "Cooling alone lowers pressure at constant mass."]],
      [["用绝对压力和开尔文温度做补偿", "Correct using absolute pressure and kelvin"],
       ["理想气体近似下，定量定容时绝对压力与绝对温度成正比。", "For a fixed mass and volume, ideal gas pressure scales with absolute temperature."]]
    ], ["核对气体温度、稳定时间、仪表分辨率和批准的试验标准。", "Check gas temperature, settling time, instrument resolution and approved test criteria."]],
  ["craft.recovery-charging", true, 1,
    ["回收瓶标有皮重和水容积。能否仅凭水容积直接确定任意冷媒的允许净重？", "A recovery cylinder shows tare and water capacity. Does water capacity alone give the permitted net mass for every refrigerant?"], [
      [["能，水容积数值就是允许公斤数", "Yes, water capacity directly gives kilograms allowed"],
       ["不同冷媒的液体密度不同，体积和质量不能直接互换。", "Liquid density varies by refrigerant. Volume alone cannot give mass."]],
      [["不能，须核对瓶体、冷媒和适用充装限值", "No, check cylinder rating, refrigerant and applicable fill limits"],
       ["允许质量要给液体热膨胀留出空间，并考虑已有内容物。", "Allow for liquid expansion and any existing contents when checking the mass limit."]],
      [["能，只要压力表低于量程上限", "Yes, if the gauge is below full scale"],
       ["压力受温度影响，不能用来判断剩余安全容积。", "Pressure varies with temperature and cannot establish remaining safe volume."]]
    ], ["把空瓶皮重、当前总重、允许净重分别记下。", "Record tare, current gross mass and permitted net contents separately."]],
  ["chiller.screw-capacity-oil", true, 0,
    ["滑阀加载指令持续增加，负荷却没上升。哪组同步数据最能检验加载链？", "A slide valve receives a rising load command with no gain in output. Which trend checks the loading chain?"], [
      [["实际阀位反馈与驱动油压差", "Actual slide position and actuating oil differential"],
       ["指令、执行力和实际位移可分别核对。", "These distinguish command, hydraulic authority and travel."]],
      [["油加热器累计时长", "Oil heater running hours"],
       ["累计时长无法说明这一刻阀芯是否移动。", "Lifetime hours cannot show present motion."]],
      [["冷却塔当天最高转速", "Peak tower speed for the day"],
       ["塔速与机组工况有关，不能单独证明滑阀动作。", "Tower speed affects operating conditions but does not prove travel."]]
    ], ["先看该机型是否提供真实位置反馈，再区分指令与估算值。", "Check whether this model reports actual position. Label requests and estimates separately."]],
  ["chiller.centrifugal-maglev", true, 2,
    ["离心机低负荷运行时冷凝压力升高，流量和电流开始周期波动。哪种解释值得优先复核？", "At low load, condensing pressure rises and centrifugal compressor flow and current start oscillating. Which concern deserves review?"], [
      [["磁轴承已经损坏", "Magnetic bearings have failed"],
       ["这些趋势不能识别轴承类型，更不能确认轴承损坏。", "The trends cannot identify the bearing type or prove failure."]],
      [["导叶已完全关闭", "The guide vanes are fully closed"],
       ["需要实际位置反馈，波动本身推不出开度。", "Oscillation does not establish vane position. Feedback is needed."]],
      [["低流量和高压升使工况接近喘振区", "Low flow and high lift may bring operation near surge"],
       ["应将同步压力、流量和导叶记录与厂家运行图对照。", "Compare simultaneous pressures, flow and vane position with the maker’s operating map."]]
    ], ["记录首发异常并通报，保持原厂保护有效。", "Report the first abnormal event and keep manufacturer protections in service."]],
  ["chiller.air-modular-freeze", true, 1,
    ["冬季板换机组显示水泵运行，流量证明却消失。为什么仍有冻结风险？", "A plate exchanger unit shows pump run in winter but flow proof is lost. Why does freezing remain possible?"], [
      [["泵运行反馈等于板换流量", "Pump run feedback establishes exchanger flow"],
       ["旁通、闭阀或堵塞都可能使水流绕开板换。", "A bypass, closed valve or restriction can starve the exchanger."]],
      [["板换内可能缺少流动水带来的热量", "Moving water may no longer supply heat to the plates"],
       ["局部静水可能先降到冻结点，主管温度还来不及反映。", "Stagnant pockets can reach freezing before a main sensor detects the change."]],
      [["室外温度高于冰点就能排除冻结", "Outdoor air above freezing rules out ice"],
       ["制冷剂侧仍可把板面温度降至冰点以下。", "The refrigerant can cool plates below freezing."]]
    ], ["记录流量、压差和防冻保护状态，交由值班人员处理。", "Record flow, differential pressure and freeze protection status for the operator."]],
  ["chiller.oem-alarms", true, 1,
    ["同一短报警码在两版冷机手册中含义不同。复盘时先锁定什么？", "Two chiller manuals assign different meanings to the same short code. What should you establish first?"], [
      [["较新手册的发布日期", "Publication date of the newer manual"],
       ["较新版本可能对应另一代控制器。", "A newer issue may cover a different controller."]],
      [["机型、控制器版本、首发代码和完整文字", "Model, controller version, first code and full message"],
       ["这些字段用于选择适用点表，并区分首因和后续联锁。", "These identify the applicable table and separate the first event from later interlocks."]],
      [["机房内相邻机组的品牌", "Brand of the adjacent chiller"],
       ["同品牌的控制器和固件也可能不同。", "Even one brand may use several controllers and firmware versions."]]
    ], ["保留首发截图、时间与工况，避免复位冲掉现场记录。", "Preserve the first screenshot, timestamp and conditions before any reset decision."]],
  ["chiller.vrf-diagnostics", true, 0,
    ["同一多联机系统中，只有同一分歧管下游的室内机不冷。先看什么资料？", "Only indoor units downstream of one VRF branch fail to cool. What records should you inspect first?"], [
      [["支路拓扑与该组温度、阀位记录", "Branch layout, temperatures and valve histories for that group"],
       ["沿共同路径寻找异常，可把局部限制与总系统问题分开。", "A shared path helps distinguish a local restriction from a system-wide fault."]],
      [["全楼平均温度", "Building mean temperature"],
       ["其他正常区域会掩盖故障支路。", "Healthy zones can hide the affected branch."]],
      [["另一套独立室外机的电流", "Current of a separate outdoor unit"],
       ["独立回路没有共用这段冷媒路径。", "That separate circuit does not share the branch."]]
    ], ["在配管图上分别标记正常与异常末端。", "Mark healthy and affected terminals separately on the piping plan."]],
  ["chiller.seasonal-pm", true, 2,
    ["换季保养后要判断冷凝器换热是否改善。哪组前后记录最有价值？", "After seasonal maintenance, which records best show whether condenser heat transfer improved?"], [
      [["保养前后的名义设计温差", "Design temperature difference before and after"],
       ["设计参数通常不随保养而变化，须比较实测值。", "Design figures rarely change after servicing. Compare actual readings."]],
      [["两次不同负荷下的总电流", "Total current at unrelated loads"],
       ["负荷本身就会改变电流，无法隔离保养效果。", "Load alone changes current and confounds the comparison."]],
      [["相近负荷、进水温与流量下的冷凝趋近温差", "Condenser approach at similar load, entering water temperature and flow"],
       ["条件相近时，饱和冷凝温度与冷却水出水温度之差更有可比性。", "With comparable conditions, the gap between condensing saturation and leaving water temperatures is informative."]]
    ], ["在工单中列出测点、单位、日期和运行条件。", "List sensor tags, units, date and operating conditions on the service sheet."]],
  ["coldchain.coolroom-freezer", false, 2,
    ["相同冷凝压力下，冷冻库蒸发压力比保鲜库低。压缩比怎样变化？", "At equal condensing pressure, a freezer has lower evaporating pressure than a chiller room. What happens to compression ratio?"], [
      [["降低", "It falls"],
       ["吸气绝对压力是分母，减小分母会增大比值。", "A smaller suction absolute pressure reduces the denominator and raises the ratio."]],
      [["不变", "It stays fixed"],
       ["排气压力相同只固定了分子。", "Equal discharge pressure fixes only the numerator."]],
      [["升高", "It rises"],
       ["忽略管路压降时，冷凝绝对压力除以蒸发绝对压力得到更大的值。", "Neglecting line losses, absolute condensing pressure divided by absolute evaporating pressure increases."]]
    ], ["先统一绝对压力，再对照压缩机允许工况。", "Use absolute pressures before checking the compressor envelope."]],
  ["coldchain.parallel-racks", true, 0,
    ["并联机组中仅一台压缩机反复报低油位，共用储油器液位正常。先比较哪一项？", "Only one compressor on a rack repeatedly reports low oil. The shared reservoir level is normal. What comparison comes first?"], [
      [["各支路供油压差和油位调节器记录", "Oil supply differential and level regulator records by branch"],
       ["单支路异常可与其他正常支路做同期对照。", "Healthy branches provide a simultaneous comparison for the affected one."]],
      [["全店当天总耗电量", "Total store energy that day"],
       ["总量掩盖了各机供油差异。", "A site total obscures branch differences."]],
      [["冷藏柜设定温度清单", "Display case temperature setpoints"],
       ["设定温度不能说明某台压缩机是否获得供油。", "Setpoints cannot establish oil delivery to one machine."]]
    ], ["把机号、运行状态和油位报警放在同一行。", "Pair compressor identity, running state and oil alarm in the same log entry."]],
  ["coldchain.pumpdown-cycle", true, 1,
    ["自动抽空系统已达温、液管阀收到关闭指令，压缩机低压停机后吸气压力又反复回升。优先核实什么？", "A pump-down system satisfies demand and commands its liquid valve closed. Suction pressure repeatedly rebounds after low-pressure cutout. What needs checking?"], [
      [["压缩机额定功率", "Compressor rated power"],
       ["额定功率解释不了停机时低压侧压力回升的路径。", "A nameplate cannot identify the off-cycle pressure path."]],
      [["阀是否关严及其他可能的串漏路径", "Actual valve sealing and other possible leak paths"],
       ["指令无法证明密封，还要考虑气体迁移和其他阀件泄漏。", "A command cannot prove a tight seat. Migration and other leak paths can also cause rebound."]],
      [["停机瞬间的低压开关断开记录", "The low-pressure cutout event alone"],
       ["停机记录说明控制已动作，不能解释停机后的压力回升。", "Cutout confirms a control action but gives no cause for the subsequent pressure rise."]]
    ], ["把温控需求、阀指令、压力和启停时刻排在一起。", "Align demand, valve command, pressure and compressor starts and stops."]],
  ["coldchain.defrost-sequence", true, 0,
    ["化霜加热结束后，控制器先留时间滴水，盘管冷下来才开风机。为什么分开？", "After defrost heating ends, the controller allows drainage and waits for the coil to cool before starting fans. Why separate these stages?"], [
      [["让融水排出，减少暖湿空气吹进库内", "Drain meltwater and reduce warm, humid air entering the room"],
       ["滴水阶段减少水滴，风机延时限制余热和湿气扩散。", "Drain time clears liquid. Fan delay limits heat and moisture transfer."]],
      [["延长风机运行时间", "Extend fan running time"],
       ["延时期间风机实际停转。", "The fan is held off during the delay."]],
      [["让加热器保持通电", "Keep defrost heaters energised"],
       ["题中加热已经终止，延时属于后续阶段。", "The heating phase has already ended."]]
    ], ["将加热结束、滴水结束和风机重启分别标时。", "Mark heater stop, drain completion and fan restart separately."]],
  ["coldchain.display-cases-ctrl", false, 2,
    ["风幕柜补货后前排商品升温，回风格栅被商品挡住。最直接的机制是什么？", "The front row of a display case warms after restocking. Products cover the return grille. What is the direct effect?"], [
      [["系统冷媒立刻减少", "The refrigerant charge drops immediately"],
       ["格栅被遮挡没有提供泄漏证据。", "A blocked grille gives no evidence of refrigerant loss."]],
      [["蒸发温度必然立刻降低", "Evaporating temperature must immediately fall"],
       ["制冷回路的响应还取决于调节方式，格栅遮挡首先影响空气路径。", "Circuit response depends on control mode. The blocked grille first disrupts airflow."]],
      [["风幕回路受阻，更多暖湿空气进入", "The air curtain is disrupted and admits more warm, moist air"],
       ["回风不足会削弱送回风形成的屏障。", "Reduced return flow weakens the barrier across the opening."]]
    ], ["在照片上勾出送风口、回风格栅和限高线。", "Trace the discharge, return grille and load line on a photograph."]],
  ["coldchain.field-interview-playbook", false, 1,
    ["向师傅交接冷库高温报警时，哪句话最利于下一步核验？", "Which handover best supports the next check of a cold room high temperature alarm?"], [
      [["“冷媒肯定没了。”", "“It has definitely lost its charge.”"],
       ["仅有高温报警，缺少冷媒量证据。", "A high temperature alarm gives no direct evidence of charge."]],
      [["“卸货后报警，门开记录延长，货温待查。”", "“Alarm after delivery. Door open longer. Product temperature unconfirmed.”"],
       ["交接包括时间关系、可核对的记录和待确认的风险。", "The report separates timing, logged evidence and outstanding risk."]],
      [["“压缩机响过，货物肯定安全。”", "“I heard the compressor. The stock is safe.”"],
       ["运转声音无法证明货温在允许范围内。", "Compressor noise cannot establish a safe product temperature."]]
    ], ["按现场食品安全计划报告异常，保留温度记录。", "Follow the site food safety plan and retain temperature records."]],
  ["fund.potential", false, 0,
    ["图纸中 A 对公共端为 24 V，B 对同一公共端为 18 V。A 相对 B 的电压是多少？", "A is at 24 V and B at 18 V relative to the same common. What is A relative to B?"], [
      [["6 V", "6 V"],
       ["按测量方向取差，24 − 18 = 6 V。", "Subtract in the stated direction. 24 − 18 = 6 V."]],
      [["42 V", "42 V"],
       ["相加会重复计算共有的电位。", "Adding counts the shared potential twice."]],
      [["−6 V", "−6 V"],
       ["这个符号对应 B 相对 A。", "That sign describes B relative to A."]]
    ], ["在草图上标明参考点和电压方向。", "Mark the reference and voltage direction on the sketch."]],
  ["fund.ac", false, 2,
    ["纯正弦波有效值为 230 V，正峰值约为多少？", "A sine wave has an RMS voltage of 230 V. What is its approximate positive peak?"], [
      [["163 V", "163 V"],
       ["这是把有效值又除以根号二。", "This divides RMS by the square root of two."]],
      [["230 V", "230 V"],
       ["这是题中给定的有效值。", "This is the stated RMS value."]],
      [["325 V", "325 V"],
       ["正弦波峰值为有效值乘根号二。", "For a sine wave multiply RMS by the square root of two."]]
    ], ["波形失真时要重新核对峰值系数。", "Recheck crest factor for distorted waveforms."]],
  ["fund.power-factor", false, 1,
    ["电机输入有功功率 8 kW，视在功率 10 kVA。总功率因数是多少？", "Motor input is 8 kW at 10 kVA. What is the true power factor?"], [
      [["1.25", "1.25"],
       ["把视在功率放在分子会得到倒数。", "Using apparent power as the numerator gives the reciprocal."]],
      [["0.8", "0.8"],
       ["有功功率除以视在功率，即 8 ÷ 10。", "Divide real power by apparent power, or 8 ÷ 10."]],
      [["0.2", "0.2"],
       ["从单位值中减去功率因数没有求出输入功率比。", "Subtracting the power factor from unity gives the wrong ratio."]]
    ], ["电机效率还需要轴输出功率。", "Motor efficiency also requires shaft output power."]],
  ["motor.starting", false, 2,
    ["同一电机在相同线电压下由三角形直接启动改为星形启动。忽略饱和，启动转矩约为原来的多少？", "A motor starts in star instead of direct delta at the same line voltage. Ignoring saturation, what fraction of starting torque remains?"], [
      [["约 1", "About 1"],
       ["线电压未变，但每相绕组电压变小。", "Line voltage is unchanged but winding voltage falls."]],
      [["约 0.58", "About 0.58"],
       ["这是绕组电压比，转矩还要按平方计算。", "This is the winding voltage ratio. Torque depends on its square."]],
      [["约 0.33", "About 0.33"],
       ["相电压降至原来的根号三分之一，平方后约为三分之一。", "Phase voltage falls by the square root of three, leaving about one third of the torque."]]
    ], ["将启动转矩与负载需要的起动转矩作比较。", "Compare available starting torque with the load’s breakaway demand."]],
  ["motor.soft-starter-bypass", true, 0,
    ["外置旁路接触器闭合后，软启动器读 0 A，进线表仍读 95 A。什么图纸信息能解释？", "After an external bypass closes, the soft starter shows 0 A while the feeder meter reads 95 A. Which drawing detail could explain this?"], [
      [["内部电流传感器只覆盖晶闸管支路", "The internal sensor covers the thyristor branch alone"],
       ["旁路承载运行电流时，进线仍有电流，原支路读数可接近零。", "The bypass can carry running current while the original branch reads near zero."]],
      [["两只表测的是同一根进线", "Both meters monitor the same feeder conductor"],
       ["若测量位置和时间都相同，旁路无法解释差异。", "A bypass alone cannot explain unequal readings at the same place and time."]],
      [["电机已经停止耗电", "The motor has stopped drawing current"],
       ["独立进线仍有明显负荷，需要解释这条电流路径。", "Substantial feeder current still needs a path."]]
    ], ["分别圈出旁路前后的互感器位置。", "Mark each current transformer relative to the bypass."]],
  ["comp.csr", true, 1,
    ["离线双绕组模型显示 AB 为 2 Ω，AC 为 5 Ω，BC 为 7 Ω。哪个点是公共端？", "An isolated two-winding model gives AB 2 Ω, AC 5 Ω and BC 7 Ω. Which is the common terminal?"], [
      [["B", "B"],
       ["经 B 的两段相加为 9 Ω，和 AC 不符。", "The paths through B sum to 9 Ω, inconsistent with AC."]],
      [["A", "A"],
       ["经 A 的两段相加为 7 Ω，符合 BC 串联读数。", "The paths through A total 7 Ω, matching series reading BC."]],
      [["C", "C"],
       ["经 C 的两段相加为 12 Ω，和 AB 不符。", "The paths through C sum to 12 Ω, inconsistent with AB."]]
    ], ["实物接线依据铭牌和厂家图纸，算例仅供辨图。", "Use the maker’s diagram for actual terminal identity. This exercise is for reading diagrams."]],
  ["comp.capacitors", true, 0,
    ["标注为短时启动的电容，与连续运行电容具有相同微法值。能否仅按容量互换？", "A short-duty start capacitor has the same capacitance as a continuous run capacitor. Is that enough to substitute it?"], [
      [["不能，工作制和额定条件也要符合", "No, duty and ratings must also match"],
       ["短时设计可能不能持续承受交流电流产生的热量。", "A short-duty design may overheat under continuous AC current."]],
      [["能，容量相同就有相同散热能力", "Yes, equal capacitance gives equal cooling"],
       ["容量没有说明介质损耗和热设计。", "Capacitance gives no measure of dielectric loss or thermal design."]],
      [["能，只要外壳尺寸相同", "Yes, if the cases match"],
       ["机械尺寸不能代表电气工作制。", "Physical size cannot establish electrical duty."]]
    ], ["读铭牌上的启动或运行标识、电压和允许工作时间。", "Read start or run duty, voltage and time rating on the label."]],
  ["comp.overload", false, 2,
    ["停机时壳温很高，冷却后原先开路的公共端恢复导通。哪种解释最吻合？", "A hot compressor shows an open common path that regains continuity after cooling. Which explanation fits best?"], [
      [["永远断开的绕组", "A permanently open winding"],
       ["永久断线与冷却后恢复不符。", "A permanent break would persist after cooling."]],
      [["冷媒量已证实不足", "Refrigerant shortage is confirmed"],
       ["导通变化无法单独判断冷媒量。", "Changed continuity cannot establish the charge."]],
      [["内部热保护器动作后复位", "An internal thermal protector reset"],
       ["热保护器可能随温度降低重新闭合，过热原因仍须查清。", "A thermal protector may reclose as it cools. The original heat source remains unknown."]]
    ], ["自动复位可能造成意外再启动，保持安全隔离。", "Automatic reset can allow an unexpected restart. Maintain safe isolation."]],
  ["ctrl.contactor", true, 1,
    ["自锁电路里，启动按钮松开后由什么维持线圈电流？", "In a holding circuit, what maintains coil current when the start button is released?"], [
      [["线圈两端的浪涌吸收器", "Surge suppressor across the coil"],
       ["吸收器限制瞬态电压，不提供持续电源。", "A suppressor limits transients but supplies no sustained power."]],
      [["与启动按钮并联的本机常开辅助触点", "Its normally open auxiliary contact across the start button"],
       ["吸合使辅助触点闭合，松手后仍有供电路径。", "Pickup closes the contact, maintaining a path after release."]],
      [["接触器主触点的额定电流", "The current rating of the main contacts"],
       ["额定电流说明承载能力，与自锁路径无关。", "The rating describes load capacity, not the holding path."]]
    ], ["沿图纸追踪停止按钮怎样切断自锁。", "Trace how the stop button interrupts the holding circuit."]],
  ["ctrl.thermal-relay", false, 2,
    ["图上热继电器的 95–96 常闭触点串联在线圈回路。过载动作时会怎样？", "An overload relay’s normally closed 95–96 contact is in series with the contactor coil. What happens on a trip?"], [
      [["直接熔断主回路", "It melts the power circuit open"],
       ["辅助触点控制线圈，熔断器承担另一项保护功能。", "This contact controls the coil. Fusing is a separate function."]],
      [["让电机进入降速运行", "It selects lower motor speed"],
       ["图中没有调速路径。", "The drawing contains no speed control path."]],
      [["触点断开，线圈失电", "The contact opens and the coil drops out"],
       ["按图纸，线圈回路断开使接触器释放。", "Breaking the coil circuit releases the contactor in this diagram."]]
    ], ["保护跳闸不代表设备已安全隔离。", "A protective trip does not prove safe isolation."]],
  ["ctrl.relay", false, 0,
    ["控制器只有一个输出，图纸要求两路独立干接点同时改变状态。选哪种元件？", "A controller has one output. Two separate dry contacts must change state together. Which device fits?"], [
      [["具有两组独立触点的中间继电器", "An interposing relay with two isolated contact sets"],
       ["同一线圈可带动两组触点，各自保持独立回路。", "One coil operates both sets while their circuits remain separate."]],
      [["共用一个公共端的转换触点", "One changeover contact sharing a common"],
       ["共用端会把两个回路关联起来。", "The shared common couples the circuits."]],
      [["单独的时间延迟设置", "A time delay setting alone"],
       ["改变时间不会增加物理触点。", "Timing alone cannot add physical contacts."]]
    ], ["核对线圈负载、触点额定值及绝缘等级。", "Check coil burden, contact ratings and insulation requirements."]],
  ["ctrl.solenoid-valve", false, 1,
    ["先导式电磁阀有吸合记录，但上下游压力几乎相等，主阀未打开。先核对哪个参数？", "A pilot solenoid operates but its main valve stays shut at nearly equal inlet and outlet pressures. Which specification matters first?"], [
      [["最高环境湿度", "Maximum ambient humidity"],
       ["环境等级无法判断推动主阀的压差是否足够。", "Humidity rating cannot establish opening force."]],
      [["最小工作压差", "Minimum operating differential pressure"],
       ["部分先导阀需要流体压差来推动主阀。", "Some pilot valves rely on fluid differential to shift the main element."]],
      [["允许的最高静压", "Maximum rated static pressure"],
       ["耐压上限不能说明驱动先导阀所需的最小压差。", "Pressure containment does not specify the minimum differential for actuation."]]
    ], ["先辨认直动式还是先导式，再查该型号数据。", "Identify direct or pilot operation before checking model data."]],
  ["ctrl.reversing-valve", true, 0,
    ["热泵给出换向指令后，四通阀先导线圈有响应。为什么还要看各管温度？", "A heat pump pilot coil responds to a reversing command. Why review port temperatures too?"], [
      [["先导动作不能证明主滑块已经换向", "Pilot response alone cannot confirm main slide travel"],
       ["主滑块还依赖压差，管温变化有助于判断真实流向。", "The slide also needs a pressure difference. Temperature changes help infer flow."]],
      [["管温能直接给出线圈电阻", "Pipe temperatures directly give coil resistance"],
       ["电阻属于线圈电气参数。", "Resistance is an electrical property of the coil."]],
      [["所有热泵通电都代表制热", "An energised valve always means heating"],
       ["不同厂家采用的通电模式可能不同。", "Energised mode varies by manufacturer."]]
    ], ["按原厂图识别排气、吸气与室内外换热器连接。", "Identify discharge, suction and both coils from the maker’s drawing."]],
  ["prot.rcd", true, 2,
    ["单相回路火线流出 5.00 A，零线返回 4.98 A。假设同相正弦且测量准确，剩余电流是多少？", "A single-phase circuit sends 5.00 A out and returns 4.98 A. Assume aligned sine waves and accurate readings. What is the residual current?"], [
      [["9.98 A", "9.98 A"],
       ["去程和回程在互感器内方向相反。", "Outgoing and returning currents oppose in the core."]],
      [["2 mA", "2 mA"],
       ["把安培换算成毫安时少乘了一个十。", "The conversion to milliamperes is short by a factor of ten."]],
      [["20 mA", "20 mA"],
       ["差值为 0.02 A，换算为 20 mA。", "The difference is 0.02 A, equivalent to 20 mA."]]
    ], ["仅凭这个算例不能判定现场装置合规或人体安全。", "This example cannot establish installation compliance or personal safety."]],
  ["inv.architecture", true, 1,
    ["变频器方框图中，整流器与逆变桥之间是什么？", "In a drive block diagram, what connects the rectifier and inverter bridge?"], [
      [["压缩机机械轴", "The compressor shaft"],
       ["机械轴在电机侧传递转矩。", "The motor shaft transfers mechanical torque."]],
      [["直流母线", "The DC link"],
       ["它把整流后的能量传给逆变桥，电容还能储能。", "It supplies rectified energy to the inverter. Its capacitors can retain charge."]],
      [["楼控通信总线", "The BMS network"],
       ["通信总线承载指令和状态数据。", "The network carries commands and status."]]
    ], ["控制屏熄灭不能证明母线无电。", "A dark display cannot prove the DC link is de-energised."]],
  ["inv.ipm", true, 0,
    ["外机报 IPM 保护。仅凭代码能确定什么？", "An outdoor unit reports IPM protection. What can the code alone establish?"], [
      [["控制系统记录了一次模块保护事件", "The controls logged a module protection event"],
       ["散热、负载、供电和器件异常都可能触发保护。", "Cooling, load, supply or component issues can trigger protection."]],
      [["模块内部器件已经短路", "A semiconductor has shorted"],
       ["代码没有给出器件级故障证据。", "The code lacks device-level evidence."]],
      [["故障一定来自压缩机卡死", "The compressor is definitely seized"],
       ["机械卡滞只是可能原因之一。", "A mechanical seizure is only one possibility."]]
    ], ["对齐首次报警与散热温度、电流和负载记录。", "Align the first alarm with cooling temperature, current and load."]],
  ["inv.eev", false, 2,
    ["控制器显示电子膨胀阀步数增加，过热度没有明显变化。步数一定表示阀针实际位置吗？", "Displayed electronic expansion valve steps rise but superheat hardly changes. Do steps always prove needle position?"], [
      [["是，所有步进阀都有编码器", "Yes, every stepper has an encoder"],
       ["许多阀只统计发出的步进脉冲。", "Many valves only count commanded pulses."]],
      [["是，过热度不变证明位置正确", "Yes, steady superheat proves the position"],
       ["负荷变化和测量延时也会影响过热度。", "Load variation and measurement lag also affect superheat."]],
      [["不一定，先分清指令与位置反馈", "No, distinguish requested steps from position feedback"],
       ["开环驱动可能发生失步，指令数与位移会不同。", "An open-loop drive can lose steps and diverge from requested travel."]]
    ], ["按机型核对阀位字段定义及稳定后的温压趋势。", "Check the model’s position field definition and settled temperature and pressure trends."]],
  ["sens.ntc", false, 1,
    ["两只 NTC 在 25 °C 都是 10 kΩ，装在低温库却给出不同读数。还要查什么？", "Two NTC probes both read 10 kΩ at 25 °C yet disagree in a freezer. What else matters?"], [
      [["只核对探头外壳材料", "Probe housing material alone"],
       ["外壳可影响响应速度，不能确定热敏电阻的稳态温阻关系。", "Housing affects response speed but cannot establish the steady resistance curve."]],
      [["温阻曲线、B 值及控制器配置", "Resistance curve, B value and controller configuration"],
       ["单点相同的热敏电阻在其他温度下可能不同。", "Thermistors matching at one temperature can diverge elsewhere."]],
      [["只比较显示屏小数位", "Display decimals alone"],
       ["分辨率相同也可能存在不同换算曲线。", "Matching resolution can hide different conversion curves."]]
    ], ["优先比较实际使用温区内的阻值表。", "Compare resistance tables over the actual operating range."]],
  ["sens.rs485", false, 2,
    ["一条长 RS-485 主干增加多条长支线后通信间歇中断，站号各不相同。先复查哪项设计？", "A long RS-485 trunk becomes intermittent after several long stubs are added. Addresses are unique. Which design detail comes first?"], [
      [["寄存器的温度单位", "Temperature units in registers"],
       ["单位会改变读数解释，不会直接造成信号反射。", "Units affect interpretation but cannot cause reflections."]],
      [["用户登录权限", "User access privileges"],
       ["权限不能解释新增支线产生的电气变化。", "Access rights cannot explain the added electrical paths."]],
      [["拓扑、支线长度和端接位置", "Topology, stub lengths and termination points"],
       ["较长支线会引入反射，端接须符合总线设计。", "Long stubs can introduce reflections. Termination must suit the bus design."]]
    ], ["标出实际两端，按设备说明核对端接。", "Mark physical ends and verify termination against equipment instructions."]],
  ["sens.modbus", false, 0,
    ["Modbus 通信稳定，但读取的数值总是对应点表的下一行。先查哪个约定？", "Modbus replies are stable but the value consistently matches the next register in the list. What convention should you check?"], [
      [["文档编号和报文地址的起始偏移", "Offset between documented numbering and protocol addresses"],
       ["有的文档从一编号，实际地址从零开始。", "Some documents count from one while protocol addresses start at zero."]],
      [["压力单位换算", "Pressure unit conversion"],
       ["缩放会改变数值大小，不能解释整行平移。", "Scaling changes magnitude without shifting the register list."]],
      [["通信口奇偶校验模式", "Serial port parity"],
       ["校验不符通常导致报文错误，难以解释稳定的相邻寄存器读数。", "A parity mismatch normally produces frame errors rather than a consistent adjacent value."]]
    ], ["选取已知只读点，对照功能码、地址和原始值。", "Compare function code, address and raw data for a known read-only point."]],
  ["sens.unit-comm", true, 1,
    ["分体机端子标有 L、N、S。能否凭 S 字母断定它是安全隔离的弱电通信口？", "A split unit has L, N and S terminals. Does S alone identify a safely isolated signal connection?"], [
      [["能，信号线都与电源隔离", "Yes, signal lines are always isolated"],
       ["部分通信回路以市电为参考。", "Some communication circuits are mains referenced."]],
      [["不能，须核实厂家电路和隔离边界", "No, verify the maker’s circuit and isolation boundary"],
       ["端子名称只提示功能，无法给出电压等级和保护分隔。", "A label suggests function but cannot establish voltage class or protective separation."]],
      [["能，只要机器已经遥控关机", "Yes, once the remote says off"],
       ["控制关机后端子仍可能带电。", "A remote stop can leave terminals energised."]]
    ], ["仅在原理图上辨认参考端，未知电位按有电处理。", "Identify references on drawings only. Treat unknown potentials as live."]],
  ["draw.typical-circuits", true, 2,
    ["正反转控制图中，正转线圈串有反转接触器的常闭辅助触点。它的作用是什么？", "A forward coil circuit includes a normally closed auxiliary contact of the reverse contactor. What does it do?"], [
      [["延长启动时间", "Delay starting"],
       ["图中没有计时元件。", "No timing element is shown."]],
      [["增加电机转矩", "Increase motor torque"],
       ["辅助触点不改变绕组供电电压。", "An auxiliary contact cannot increase winding voltage."]],
      [["反转吸合时阻断正转指令", "Block forward pickup while reverse is engaged"],
       ["反转动作使常闭触点断开，形成电气互锁。", "Reverse pickup opens the contact and creates an electrical interlock."]]
    ], ["在图上找出反方向对应触点及机械互锁。", "Locate the reciprocal contact and the mechanical interlock on the drawing."]],
  ["draw.vfd-pump-clone-law", true, 0,
    ["两台泵使用同一控制模板。B 泵在本地手动模式，楼控速度给定变化而实速不变。先核实什么？", "Two pumps use the same control template. Pump B is in local manual mode. Its speed ignores the BMS reference. What should you verify first?"], [
      [["手自动选择与变频器当前给定源", "Mode selection and active drive reference source"],
       ["本地给定可能优先于远程输入，需要按该柜图纸确认。", "A local reference may override remote input. Check this panel’s drawing."]],
      [["A 泵的远程给定缩放系数", "Remote reference scaling on pump A"],
       ["模板相同也不能证明 B 泵正在使用远程输入。", "Shared templates do not establish that B is following its remote input."]],
      [["直接认定模拟输出损坏", "Assume the analogue output has failed"],
       ["在本地模式下，远程输入正常也可能不起作用。", "Even a healthy remote signal can be ignored in local mode."]]
    ], ["比较两柜端子编号和各自运行许可，不能只看外观。", "Compare terminal numbers and permissives for each cabinet."]],
  ["meter.clamp", false, 1,
    ["仿真钳表同时包围去线和回线，两者各流过 8 A 且方向相反。没有其他路径时读数约多少？", "A simulated clamp encloses supply and return, each carrying 8 A in opposite directions. With no other path, what will it read?"], [
      [["16 A", "16 A"],
       ["电流产生的磁场方向相反，不能直接相加。", "The magnetic fields oppose instead of adding."]],
      [["0 A", "0 A"],
       ["钳口内电流的代数和为零，负载仍有电流。", "Currents sum to zero inside the clamp even while the load draws current."]],
      [["8 A", "8 A"],
       ["单独包围其中一根才对应支路电流。", "That is the current in one conductor alone."]]
    ], ["先区分目标是支路电流还是剩余电流。", "Distinguish load current from residual current before interpreting readings."]],
  ["meter.megger", true, 2,
    ["电机绝缘测试计划中，电缆另一端仍接变频器。学徒审核图纸时应标注什么？", "A motor insulation test plan still shows the cable connected to a drive. What should an apprentice flag?"], [
      [["控制屏熄灭便能测试", "A dark display permits the test"],
       ["显示状态不证明隔离或储能已消除。", "A display cannot verify isolation or stored energy."]],
      [["所有电子板都能承受测试电压", "All electronic boards withstand the test voltage"],
       ["测试电压可能损伤功率器件和控制板。", "Test voltage can damage power devices and controls."]],
      [["暂停并由合资格人员确认测试边界", "Pause for a qualified person to confirm test boundaries"],
       ["须核对电子设备、适用测试电压及测试后储能风险。", "Review connected electronics, permitted test voltage and retained charge."]]
    ], ["在图纸上分开标记变频器、电缆和电机。", "Mark the drive, cable and motor separately on the plan."]],
  ["ts.method", true, 0,
    ["水泵昨天正常，今早检修后无法启动。哪种记录最能缩小故障范围？", "A pump ran yesterday but will not start after maintenance this morning. Which record narrows the search most?"], [
      [["检修变更、首发报警和联锁状态时间线", "Maintenance changes, first alarm and permissive timeline"],
       ["把最后正常时刻与第一处状态变化连起来，便于提出可验证的假设。", "Linking the last healthy state to the first change creates a testable hypothesis."]],
      [["仅抄最后一个报警码", "Only the last alarm code"],
       ["末尾报警可能是停机后的连锁反应。", "The last alarm may be a consequence of shutdown."]],
      [["只记录电机型号", "Only the motor model"],
       ["型号可用于查手册，但无法定位今天改变的环节。", "A model helps locate a manual but cannot identify today’s change."]]
    ], ["先查现场安全和授权，再按证据缩小范围。", "Confirm safety and authority before narrowing the fault."]],
  ["safe.capacitor-discharge", true, 2,
    ["理想泄放模型在 5 个时间常数后预测 3.64 V。能否据此确认现场直流母线安全？", "An ideal discharge model predicts 3.64 V after 5 time constants. Does this establish a safe DC link in the field?"], [
      [["能，时间到就没有储能", "Yes, elapsed time removes all energy"],
       ["指数衰减仍有余量，实际泄放支路也可能失效。", "Exponential decay leaves a remainder and the discharge path could fail."]],
      [["能，只要显示屏也熄灭", "Yes, if the screen is also dark"],
       ["控制电源可以先失效，主母线仍有储能。", "Control power can fail while the main link retains charge."]],
      [["不能，保持隔离并由合资格人员验证", "No, maintain isolation pending qualified verification"],
       ["模型依赖完整回路，无法排除反送电或电压回升。", "The model assumes an intact circuit and cannot rule out backfeed or rebound."]]
    ], ["把模型预测与授权人员的验证记录分开。", "Keep model predictions separate from authorised test records."]],
  ["safe.earthing-systems", true, 1,
    ["新西兰 MEN 系统图中，为什么不能凭一张总配电图就认定每个下游箱都应有中性线与保护地连接？", "In a New Zealand MEN system, why can a main board drawing alone never justify a neutral–earth link in every downstream board?"], [
      [["因为所有接地系统都完全相同", "All earthing systems are identical"],
       ["不同供电系统的中性线和保护导体配置有差异。", "Neutral and protective conductor arrangements vary by supply system."]],
      [["额外连接可能让工作电流流入保护路径", "An extra link can put load current on protective paths"],
       ["连接点须根据供电和接地设计核定，随意重复可能形成并联回流。", "Bonding points depend on supply design. Unplanned links can create parallel return paths."]],
      [["因为漏电保护器能代替保护地", "An RCD replaces protective earthing"],
       ["剩余电流保护与保护导体承担不同作用。", "Residual current protection and protective conductors have different functions."]]
    ], ["仅在图上追踪回路，交由合资格人员核实实际接地设计。", "Trace the drawing only. Leave verification of actual earthing to qualified personnel."]],
  ["bas.chiller", true, 2,
    ["水冷机组已收到启动请求，两台水泵都有运行反馈，蒸发器水流许可仍未成立。为何主机保持待机？", "A water-cooled chiller has a start request and both pumps report run. Evaporator flow permission is absent. Why remain on standby?"], [
      [["主机已达到满负荷", "The chiller is already fully loaded"],
       ["待机状态和满负荷运行含义不同。", "Standby and full load are different states."]],
      [["泵反馈已经证明所有流路正常", "Pump feedback establishes all water paths"],
       ["泵可以在流路受阻时仍有运行反馈。", "A pump can report run despite a restricted path."]],
      [["蒸发器所需水流尚未证实", "Required evaporator flow remains unproven"],
       ["水流许可保护换热器，泵反馈本身不足以满足该条件。", "The permissive protects the exchanger. Pump status alone cannot establish it."]]
    ], ["核对水路、流量证明与许可逻辑，保持联锁有效。", "Review water paths, flow proof and permissives with interlocks intact."]],
  ["bas.pumps-towers", true, 1,
    ["同一台离心泵在相似工况下转速降到原来的 80%。按理想相似定律，轴功率约剩多少？", "At a similar operating point the same centrifugal pump slows to 80% of original speed. Roughly how much shaft power remains under ideal affinity laws?"], [
      [["64%", "64%"],
       ["这是扬程的平方关系。", "This follows the square law for head."]],
      [["51.2%", "51.2%"],
       ["轴功率近似与转速的三次方成正比，0.8³ = 0.512。", "Power varies approximately with the cube of speed, so 0.8³ = 0.512."]],
      [["80%", "80%"],
       ["这是流量的一次关系。", "This is the first-power relationship for flow."]]
    ], ["实际电耗还受静扬程、控制方式和效率影响。", "Actual electrical use also depends on static head, control and efficiency."]],
  ["bas.chiller-plant-webctrl", true, 0,
    ["某站 WebCTRL 规定同一停机信号后 300 s 停泵，360 s 关阀。两项均按时执行，间隔是多少？", "One WebCTRL site specifies pump stop 300 s and valve closure 360 s after the same stop signal. What is the gap if both commands occur on time?"], [
      [["60 s", "60 s"],
       ["两个计时器起点相同，360 − 300 = 60 s。", "Both timers share a start, so 360 − 300 = 60 s."]],
      [["360 s", "360 s"],
       ["这是关阀相对原始停机信号的延迟。", "This is the delay from the original stop signal to valve closure."]],
      [["660 s", "660 s"],
       ["相加等于假设关阀计时器从停泵后才开始。", "Adding assumes the valve timer starts after pump stop."]]
    ], ["示例只适用于该逻辑。区分指令发出与现场反馈到达。", "This applies only to the stated sequence. Distinguish command time from proof of action."]],
];

const byId = new Map(tasks.map(row => [row[0], row]));
export const apprenticeQuizIds = [...byId.keys()];

export function quizFor(sectionId: string, zh: boolean): ApprenticeQuiz | undefined {
  const row = byId.get(sectionId);
  if (!row) return undefined;
  const [, safety, correctIndex, stem, choices, field] = row;
  const lang = zh ? 0 : 1;
  return {
    id: 'lesson-' + sectionId,
    sectionId, safety, correctIndex,
    stem: stem[lang],
    options: choices.map(([label]) => label[lang]),
    explanations: choices.map(([, reason]) => reason[lang]),
    field: field[lang],
  };
}
