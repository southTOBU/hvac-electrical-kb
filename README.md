# FIELD MASTER · 从实拍冷机学暖通与制冷

**[下载完整工作台 ZIP](https://github.com/southTOBU/hvac-electrical-kb/archive/refs/heads/main.zip)** · 内含 116 节双语课程、现场舱、两台机组的三维教学模型、9 张控制器照片及 75 条记录。

Windows 解压整个目录，安装 Python 3.11 或更高版本后双击 **[Start-Portable.cmd](Start-Portable.cmd)**。也可在项目目录运行 `python -I -B scripts/serve-ready.py`。浏览器会打开 [5198 便携版](http://127.0.0.1:5198/#/library)。保持服务窗口开启，按 Ctrl+C 结束。此入口使用随包提供的前端，无需安装 npm 依赖。三维显示建议使用支持 WebGL 2 的浏览器。学习进度按浏览器和端口分别存储。

## 已部署的工作站

在这台工作站双击 [Start-Field-Master.cmd](Start-Field-Master.cmd) 打开[知识书架](http://127.0.0.1:5188/#/library)。首次使用默认新西兰英语。需要中文时选 **ZH**，练英文术语时选 **EN + ZH**。学习进度、课末错题和模拟成绩保存在当前浏览器的本站数据中。请固定使用同一浏览器及 127.0.0.1 的 5188 端口。

打开[前置图谱](http://127.0.0.1:5188/#/library/map/fund.ohm)可以从一节课追到先修和后续课程。点「全库」按 6 卷、19 章查阅。要练习判断故障，可以直接进[现场舱综合工单](http://127.0.0.1:5188/#/field)，在剖面、控制回路、热像、冷媒与声振五层中采集证据。详见[图谱与仪表操作](docs/field-release.md#四从全库定位到现场判断)。

## 第一课　从 39.3 °C 找回水管

打开[离心机 02 号照片](http://127.0.0.1:5188/#/field/models/centrifugal/p02-01)。先遮住答案，试着说清屏幕描述哪一路水、流向哪里，以及还有什么无法确定。

| 步骤 | 观察与操作 | 自己核对 |
|---|---|---|
| 1　看屏幕 | 在原照上点“冷水进水温度”，再点下一行 | 39.3 和 37.8 °C 同属第 02 屏。第 09 屏显示停机，拍摄时刻未能与第 02 屏对应 |
| 2　找方向 | 在[黑筒下口 ECW](http://127.0.0.1:5188/#/field/models/centrifugal/ECW)转动机组，放大管签，再看 LCW | “进”以蒸发器为参照。末端回水从下口进入，供水从上口离开。能认接管，探头孔位仍待核实 |
| 3　先算再看 | 打开[冷冻水计算](http://127.0.0.1:5188/#/field/fluid/p02-01)，再打开[冷却水计算](http://127.0.0.1:5188/#/field/fluid/p02-03) | 蒸发器进减出为 +1.50 K。冷凝器出减进为 −3.80 K。保留负号，回查同一时刻的运行状态、流向、流量及测温通道。缺流量不能推出 kW |
| 4　理解做功 | 对照[离心剖面](http://127.0.0.1:5188/#/field/models/centrifugal/principle)和[双螺杆剖面](http://127.0.0.1:5188/#/field/models/screw/rotors)，逐段切换 | 离心机叶轮给蒸气做功，扩压器减速回收静压。螺杆的封闭气腔逐渐缩小。这里的内部轮廓用于教学 |
| 5　口述交接 | 回看[第 09 屏](http://127.0.0.1:5188/#/field/models/centrifugal/p09-15)，试着说出一个已知、一个未知和一个下一步 | 停机画面只说明当时的控制状态。柜内可能另有电源或储能。初学者保持柜门关闭，由获授权人员按现场程序确认隔离 |

[九节实拍课](http://127.0.0.1:5188/field-study/teaching.html#lesson/1/p03-04)可单独学习。课后走[五站路线](http://127.0.0.1:5188/#/roadmap)，从识险、仪表到测量和交接。全库 116 节，主线 81 节，另外 35 节供按需查阅。59 节有正式独立题覆盖，其他 57 节增加双语课末题。答错回到学习路线，重做正确后移出复习队列。正式卷成绩独立保存。36 宗工单均为综合教学情景。

## 机房实拍与学习资料

[离心 CH-B1-02](http://127.0.0.1:5188/#/field/models/centrifugal/coverage) 和 [螺杆 CH-B1-04](http://127.0.0.1:5188/#/field/models/screw/coverage) 各有 16 项模型与覆盖数据。用实拍高斯辨外观，用网格找部位，切换补面检查哪些边缘来自推断。需要校对时在[标注页](http://127.0.0.1:5188/field-study/mesh.html#centrifugal/shell)叠加同一机位的原片、拾取表面并导出记录。原厂剖面使用[结构图册](http://127.0.0.1:5188/field-study/atlas.html#centrifugal)中的同类参考图。

现场编号与厂家型号分开保存。两台机头顶部均缺少俯拍，两机均未标定尺寸，部分管口和反光部位保留毛边。实拍网格有开放边界。内部构件和探头孔位尚无可验证的实拍三维定位。离心机 75 条记录含重复量、状态、计算值和计时器，螺杆机没有套用这批数据。

- [本次交付与验证](docs/field-release.md)记录构建、测试范围、教学局限和分阶段扩展计划。
- [学习路径与错题](docs/roadmap.md)说明先修顺序和进度规则。[双语审计](docs/apprentice-audit.md)和[数字复核](docs/number-review.md)记录已改的内容及待核依据。
- [模型与测点接入](docs/field-integration.md)说明版本、图层、坐标与证据要求。[原有实验台指南](docs/delivery.md)保留其他工具的操作示例和历史版本信息。

## 维护与重建

使用 Node.js 24.11 可从源码重建。仓库内 `public/field-study` 已含完整教学附件，常规构建无需原片或 E 盘母库。在 Windows 项目目录运行以下命令。

```powershell
npm.cmd ci
npm.cmd run build
.\Start-Field-Master.cmd
$env:KB_URL='http://127.0.0.1:5188'
npm.cmd test
npm.cmd run test:ui
node scripts/check-study.mjs
node scripts/check-study-http.mjs
```

便携版将已验证的 `dist/index.html` 与 `dist/assets` 存放在 `ready/`，与源码共用 `public/` 的模型、照片和图册。发布新前端时需同步更新这两项。三维教学包包含实拍及增强高斯查看器、GLB 网格和独立补面。采集视频、训练缓存、编辑用 PLY/OBJ 母版及个人学习记录留在本机。

只有更新实拍资产才需要重建母库、Python 3.11、NumPy 和 OpenCV。按[模型与测点接入规范](docs/field-integration.md)运行导入器，再用 `python -B scripts/check-study-release.py <母库路径>` 校验重建成品、教学包与构建结果。
