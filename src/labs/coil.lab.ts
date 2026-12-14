import type { Rig } from './schema';

// Lumped, constant air reservoir. Invert the clean design point (10 L/s, 7 -> 13 C).
const cleanUA = -41.8 * Math.log(1-6/15);
export default {
  id:'coil',title:'盘管过流与温差失真',task:'同一时段，楼控报告低温差。用独立探头和流量记录区分过流、换热退化与偏移。',
  model:'清水 4.18 kJ/(kg·K)，等效恒温气侧。Q = 4.18q(T气−T供)[1−exp(−UA/4.18q)]。以 10 L/s、22 ℃ 气侧、7→13 ℃ 水温反标 UA。教学参数非 MIT 盘管选型曲线。停流时回水温度取供水参考，不作为证据。',
  controls:[['请求流量','L/s',0,20,10],['供水','℃',5,12,7],['空气等效温度','℃',18,30,22]],
  points:[['支路','流量计','L/s',1],['进水','配对探头','℃',2],['出水','配对探头','℃',2],
    ['回水反馈','DDC','℃',2],['实际冷量','独立热量计','kW',1],['楼控冷量','DDC','kW',1]],
  faults:[
    ['正常',[0,1,2],'先算水温升，再乘实测流量和比热。'],
    ['阀控过流',[0,1,2],'流量翻倍，空气侧和换热面积限制了增益；温差降低不等于冷量下降。'],
    ['有效 UA 减半',[0,1,2,4],'相同流量、温差减少且热量下降。再区分气流、旁通与污垢，不能直接判为脏堵。'],
    ['回水通道低报',[2,3],'实际回水高于反馈 1 K。误差会按实际流量放大为热量差。'],
    ['过流并回水低报',[0,2,3,4],'独立流量偏高，反馈比独立回水低 1 K。修正通道后仍需核查阀控。'],
  ],
  canVerify:([q])=>q>0,
  verification:'停流时没有可比较的出水，保持非零请求。',
  solve([request,inlet,air],fault) {
    const flow = request*(fault===1||fault===4?2:1);
    const capacity=4.18*flow;
    const ua=fault===2?cleanUA/2:cleanUA;
    const rise=flow ? (air-inlet)*-Math.expm1(-ua/capacity) : 0;
    const bias=fault>=3?1:0;
    return [flow,inlet,inlet+rise,inlet+rise-bias,capacity*rise,capacity*(rise-bias)];
  },
} satisfies Rig;
