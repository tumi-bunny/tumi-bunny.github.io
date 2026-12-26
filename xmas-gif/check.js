/* 四格圖檢查：找出「只有某幾格不一樣」的地方。只比對畫面，不會認人或動物，所以結果是提醒，不是判決。 */
const S=480,C=4,Q=S/C;
export const POS=['左上','右上','左下','右下'];
const px=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,S,S).data;
/* 每 4×4 個點取平均 */
const cells=c=>{const d=px(c),o=new Float32Array(Q*Q*3);for(let y=0;y<Q;y++)for(let x=0;x<Q;x++){let r=0,g=0,b=0;for(let j=0;j<C;j++)for(let i=0;i<C;i++){const k=((y*C+j)*S+x*C+i)*4;r+=d[k];g+=d[k+1];b+=d[k+2]}const k=(y*Q+x)*3,n=C*C;o[k]=r/n;o[k+1]=g/n;o[k+2]=b/n}return o};
const skin=(a,k)=>{const r=a[k],g=a[k+1],b=a[k+2];return r>190&&g>135&&g<222&&b>95&&b<200&&r-g>18&&r-g<80&&g-b>8&&g-b<60};
const leaf=(a,k)=>a[k+1]>a[k]+6&&a[k+1]>a[k+2]+4;
/* a 的這一小格，在 b 附近一格內找得到差不多的顏色嗎？ */
const far=(a,b,x,y)=>{const k=(y*Q+x)*3;let m=1e9;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=Q||Y>=Q)continue;const n=(Y*Q+X)*3;m=Math.min(m,Math.abs(a[k]-b[n])+Math.abs(a[k+1]-b[n+1])+Math.abs(a[k+2]-b[n+2]))}return m};
export const figure=raw=>{const a=cells(raw[0]),B=[a[0],a[1],a[2]];let l=Q,t=Q,r=0,b=0;for(let y=0;y<Q;y++)for(let x=0;x<Q;x++){const k=(y*Q+x)*3;if(Math.abs(a[k]-B[0])+Math.abs(a[k+1]-B[1])+Math.abs(a[k+2]-B[2])>70){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}}return{l:l*C,t:t*C,r:(r+1)*C,b:(b+1)*C}};
export const inspect=raw=>{const A=raw.map(cells),F=figure(raw),H=F.b-F.t,W=F.r-F.l,D={};
for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const o=D[i+''+j]=new Uint8Array(Q*Q);for(let y=1;y<Q-1;y++)for(let x=1;x<Q-1;x++)o[y*Q+x]=Math.min(far(A[i],A[j],x,y),255)>95||Math.min(far(A[j],A[i],x,y),255)>95?1:0}
const df=(i,j)=>D[i<j?i+''+j:j+''+i],any=new Uint8Array(Q*Q),y0=(F.t+H*.4)/C|0;for(let k=y0*Q;k<Q*Q;k++)for(const n in D)if(D[n][k]){any[k]=1;break}
/* 連成一塊一塊（隔一格也算連著） */
const vis=new Uint8Array(Q*Q),out=[];for(let s=0;s<Q*Q;s++){if(!any[s]||vis[s])continue;const g=[s];vis[s]=1;for(let n=0;n<g.length;n++){const X=g[n]%Q,Y=g[n]/Q|0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const x=X+i,y=Y+j;if(x<0||y<0||x>=Q||y>=Q)continue;const k=y*Q+x;if(any[k]&&!vis[k]){vis[k]=1;g.push(k)}}}
if(g.length<14)continue;let l=Q,t=Q,r=0,b=0;for(const k of g){l=Math.min(l,k%Q);r=Math.max(r,k%Q);t=Math.min(t,k/Q|0);b=Math.max(b,k/Q|0)}
const same=(i,j)=>i===j||g.filter(k=>df(i,j)[k]).length<g.length*.3,grp=[];for(let i=0;i<4;i++){const q=grp.find(q=>same(q[0],i));q?q.push(i):grp.push([i])}grp.sort((a,b)=>b.length-a.length);
const sk=A.map(a=>g.filter(k=>skin(a,k*3)).length);out.push({n:g.length,g,box:[l*C,t*C,(r+1)*C,(b+1)*C],grp,sk})}
const res=[];for(const o of out){const [l,t,r,b]=o.box,main=o.grp[0],odd=[0,1,2,3].filter(i=>!main.includes(i));if(!odd.length)continue;const hi=Math.max(...o.sk),lo=Math.min(...o.sk),lp=A[o.sk.indexOf(lo)];
/* 周圍都是皮膚 → 是臉上的眼睛、嘴巴，本來就會動，不提 */
const set=new Set(o.g);let rs=0,rn=0;for(const k of o.g)for(const v of[k-2,k+2,k-2*Q,k+2*Q])if(!set.has(v)&&v>=0&&v<Q*Q){rn++;if(skin(lp,v*3))rs++}const face=rn&&rs/rn>.3;if(face)continue;const hand=hi>=9&&lo<=hi*.3;if(!hand&&o.n<40)continue;
const has=o.sk.map((v,i)=>v>(hi+lo)/2?i:-1).filter(i=>i>=0);res.push({box:o.box,cells:o.g,grp:o.grp,main,odd,hand,has,score:o.n*(hand?1.6:1)*(o.grp.length>2?.8:1)})}
return{list:res.sort((a,b)=>b.score-a.score).slice(0,4),fig:F}};
/* 兩格之間，這一塊附近差了幾個點 */
export const local=(to,from,[l,t,r,b])=>{const A=px(to),B=px(from),m=16,x0=Math.max(10,l-m),y0=Math.max(10,t-m),x1=Math.min(S-10,r+m),y1=Math.min(S-10,b+m);let best=[0,0],v=1e15;for(let dy=-10;dy<=10;dy++)for(let dx=-10;dx<=10;dx++){let s=(Math.abs(dx)+Math.abs(dy))*20;for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){if(x>=l&&x<r&&y>=t&&y<b)continue;const i=(y*S+x)*4,j=((y+dy)*S+x+dx)*4;s+=Math.min(150,Math.abs(A[i]-B[j])+Math.abs(A[i+1]-B[j+1])+Math.abs(A[i+2]-B[j+2]))}if(s<v){v=s;best=[dx,dy]}}return best};
/* 把 from 的這幾小格蓋到 to 上 */
export const borrow=(to,from,cs,box,off)=>{const [dx,dy]=off||local(to,from,box),src=document.createElement('canvas');src.width=src.height=S;src.getContext('2d').drawImage(from,-dx,-dy);const x=to.getContext('2d'),set=new Set();for(const k of cs)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=k%Q+i,Y=(k/Q|0)+j;if(X>=0&&Y>=0&&X<Q&&Y<Q)set.add(Y*Q+X)}for(const k of set){const X=k%Q*C,Y=(k/Q|0)*C;x.drawImage(src,X,Y,C,C,X,Y,C,C)}};
/* 鎖住不該動的東西：以左上那格當底，其他格只換「真的有動」的那幾塊，樹和禮物就不會抖 */
export const lock=(raw,keep=[],mid=false)=>{const A=raw.map(cells),F=figure(raw),W=F.r-F.l,H=F.b-F.t,top=(F.t+H*.17)/C|0,cp=c=>{const o=document.createElement('canvas');o.width=o.height=S;o.getContext('2d',{willReadFrequently:true}).drawImage(c,0,0);return o};
return raw.map((c,n)=>{if(!n)return cp(c);const m=new Uint8Array(Q*Q);for(let y=top;y<Q-1;y++)for(let x=1;x<Q-1;x++)if(Math.max(far(A[0],A[n],x,y),far(A[n],A[0],x,y))>64)m[y*Q+x]=1;
/* 兩格都是樹葉的綠：只是被星星照亮，不算有動 */
for(let k=top*Q;k<Q*Q;k++)if(m[k]&&leaf(A[0],k*3)&&leaf(A[n],k*3))m[k]=0;
/* 兩旁地上的禮物一律用左上那格的，只有手（膚色）例外 */
for(let y=(F.b-H*.3)/C|0;y<Q;y++)for(let x=0;x<Q;x++){const X=x*C;if(X>F.l+W*.29&&X<F.r-W*.29)continue;const k=y*Q+x;if(!skin(A[0],k*3)&&!skin(A[n],k*3))m[k]=0}
/* 中間有動物或小孩：有動就整塊一起換，不然毛色太接近會只換到一半、變花 */
const blk=new Set();if(mid){const b=[];let c=0;for(let y=(F.b-H*.32)/C|0;y<Q-1;y++)for(let x=(F.l+W*.28)/C|0;x*C<F.r-W*.28;x++){const k=y*Q+x;b.push(k);c+=m[k]}if(c>=6)for(const k of b){m[k]=1;blk.add(k)}}
const o=cp(raw[0]),vis=new Uint8Array(Q*Q);for(let s=0;s<Q*Q;s++){if(!m[s]||vis[s])continue;const g=[s];vis[s]=1;for(let i=0;i<g.length;i++){const X=g[i]%Q,Y=g[i]/Q|0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const x=X+a,y=Y+b;if(x<0||y<0||x>=Q||y>=Q)continue;const k=y*Q+x;if(m[k]&&!vis[k]){vis[k]=1;g.push(k)}}}
if(g.length<4)continue;let l=Q,t=Q,r=0,b=0;for(const k of g){l=Math.min(l,k%Q);r=Math.max(r,k%Q);t=Math.min(t,k/Q|0);b=Math.max(b,k/Q|0)}
/* 兩旁地上的禮物、樹上的燈：沒有膚色的一小塊就不換 */
const cx=(l+r+1)/2*C,sk=Math.max(...[0,n].map(i=>g.filter(k=>skin(A[i],k*3)).length)),side=cx<F.l+W*.3||cx>F.r-W*.3;if(side&&t*C>F.b-H*.32&&sk<4)continue;
if(sk<3&&g.length<26&&(b+1)*C<F.t+H*.42)continue;
const green=g.filter(k=>[0,n].some(i=>{const v=A[i],j=k*3;return v[j+1]>v[j]+8&&v[j+1]>v[j+2]})).length;if(sk<3&&g.length<40&&green>g.length*.45)continue;
borrow(o,c,g,[l*C,t*C,(r+1)*C,(b+1)*C],g.some(k=>blk.has(k))?[0,0]:null)}
/* 自己修過的地方照修的 */
if(keep[n]?.size){const x=o.getContext('2d');for(const k of keep[n])x.drawImage(c,k%Q*C,(k/Q|0)*C,C,C,k%Q*C,(k/Q|0)*C,C,C)}return o})};
/* 再對齊一次：只看不會動的地方（樹的上半部、兩旁的禮物） */
export const align=raw=>{const F=figure(raw),W=F.r-F.l,H=F.b-F.t,A=px(raw[0]),pts=[];for(let y=F.t+H*.13|0;y<F.b;y+=3)for(let x=F.l|0;x<F.r;x+=3){const top=y<F.t+H*.3,gift=y>F.b-H*.2&&(x<F.l+W*.22||x>F.r-W*.22);if((top||gift)&&x>14&&x<S-14&&y<S-14)pts.push([x,y,(y*S+x)*4])}
return raw.map((c,n)=>{if(!n)return c;const B=px(c);let v=1e15,b=[0,0];for(let dy=-13;dy<=13;dy++)for(let dx=-13;dx<=13;dx++){let t=(Math.abs(dx)+Math.abs(dy))*30;for(const [x,y,i] of pts){const j=((y+dy)*S+x+dx)*4;t+=Math.min(120,Math.abs(A[i]-B[j])+Math.abs(A[i+1]-B[j+1])+Math.abs(A[i+2]-B[j+2]))}if(t<v){v=t;b=[dx,dy]}}if(!b[0]&&!b[1])return c;
const o=document.createElement('canvas');o.width=o.height=S;const x=o.getContext('2d',{willReadFrequently:true});x.fillStyle=`rgb(${[...B.slice(0,3)]})`;x.fillRect(0,0,S,S);x.drawImage(c,-b[0],-b[1]);return o})};
