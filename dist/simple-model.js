export const initial={r:.25,A:2,B:.5,C:1,H:0,d:.5};
export function impact(p,d){return p.r*p.C*(p.A*(1-Math.exp(-3*d))-p.H*d*d)-(1-p.r)*p.B*d;}
export function optimum(p){let lo=0,hi=1;const slope=d=>p.r*p.C*(3*p.A*Math.exp(-3*d)-2*p.H*d)-(1-p.r)*p.B;if(slope(0)<=0)return 0;if(slope(1)>=0)return 1;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(slope(m)>0)lo=m;else hi=m;}return(lo+hi)/2;}
