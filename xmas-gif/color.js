/* 從證件照抓髮色和瞳色：先去掉背景和皮膚，頭頂最多的顏色當髮色；再找左右成對、顏色特別的小塊當瞳色 */
const lab=(r,g,b)=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,R=f(r),G=f(g),B=f(b),h=t=>t>.008856?Math.cbrt(t):7.787*t+.1379,x=h((.4124*R+.3576*G+.1805*B)/.9505),y=h(.2126*R+.7152*G+.0722*B),z=h((.0193*R+.1192*G+.9505*B)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''),med=(I,d)=>[0,1,2].map(k=>{const v=I.map(i=>d[i*4+k]).sort((a,b)=>a-b);return v[v.length>>1]});
export const hexLab=h=>lab(...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
export function pickColors(src){const W=244,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(src,0,0,W,W);const d=x.getImageData(0,0,W,W).data,n=W*W,L=new Array(n);for(let i=0;i<n;i++)L[i]=lab(d[i*4],d[i*4+1],d[i*4+2]);
/* 背景：從上方和兩側邊緣往內，顏色慢慢變化的都算 */
const bg=new Uint8Array(n),q=[],B=lab(...med([...Array(W*6).keys()].filter(i=>i%W<40||i%W>W-41),d));const add=(i,p)=>{if(!bg[i]&&dist(L[i],B)<14&&(p<0||dist(L[i],L[p])<4)){bg[i]=1;q.push(i)}};for(let i=0;i<W;i++){add(i,-1);if(i<W*.5){add(i*W,-1);add(i*W+W-1,-1)}}while(q.length){const i=q.pop(),X=i%W;if(X)add(i-1,i);if(X<W-1)add(i+1,i);if(i>=W)add(i-W,i);if(i<n-W)add(i+W,i)}
const skin=i=>{const [l,a,b]=L[i],h=Math.atan2(b,a);return l>52&&a>3&&b>1&&h>.12&&h<1.35&&Math.hypot(a,b)>8&&Math.hypot(a,b)<42};
/* 臉的皮膚中間值 */
const F=[];for(let y=W*.3|0;y<W*.75;y++)for(let X=W*.3|0;X<W*.7;X++){const i=y*W+X;if(!bg[i]&&skin(i))F.push(i)}const S=F.length>200?lab(...med(F,d)):[80,10,12];
/* 髮色：每一欄從頭頂往下找到的第一段頭髮 */
let top=W;for(let y=0;y<W&&top===W;y++){let k=0;for(let X=W*.25|0;X<W*.75;X++)k+=!bg[y*W+X];if(k>W*.1)top=y}
const H=[];for(let y=top+4;y<Math.min(W,top+W*.42);y++)for(let X=W*.2|0;X<W*.8;X++){const i=y*W+X;if(!bg[i]&&dist(L[i],S)>13&&!(skin(i)&&y>top+W*.2))H.push(i)}
const bins={};for(const i of H){const k=L[i].map((v,j)=>Math.round(v/(j?9:16))).join();(bins[k]??=[]).push(i)}
const near=(a,b)=>{const p=a.split(',').map(Number),r=b.split(',').map(Number);return p.every((v,j)=>Math.abs(v-r[j])<=1)};let best=[],K=Object.keys(bins);for(const k of K){const g=K.filter(o=>near(k,o)).flatMap(o=>bins[o]);if(g.length>best.length)best=g}
const hair=best.length>120?(b=>med(b.sort((p,r)=>L[p][0]-L[r][0]).slice(b.length*.4|0),d))(best):null,HL=hair?lab(...hair):S;
/* 瞳色：用兩倍大的圖，找周圍是皮膚、左右成對、偏藍綠紫或很鮮豔的小塊 */
const V=W*2,c2=document.createElement('canvas');c2.width=c2.height=V;const x2=c2.getContext('2d',{willReadFrequently:true});x2.imageSmoothingQuality='high';x2.drawImage(src,0,0,V,V);const e=x2.getImageData(0,0,V,V).data,y0=Math.max(top+W*.1,W*.2)*2|0,y1=Math.min(W*.72,top+W*.62)*2|0,X0=V*.16|0,X1=V*.84|0,M=new Uint8Array(V*V),A=new Float32Array(V*V),Bb=new Float32Array(V*V);
for(let y=y0;y<y1;y++)for(let X=X0;X<X1;X++){const i=y*V+X,[l,a,b]=lab(e[i*4],e[i*4+1],e[i*4+2]);A[i]=a;Bb[i]=b;if(l<12||l>85||bg[(y>>1)*W+(X>>1)])continue;const ch=Math.hypot(a,b),o=Math.hypot(a-S[1],b-S[2]),z=Math.hypot(a-HL[1],b-HL[2]);
if(o>13&&(z>7||ch>24&&z>5)&&(b<S[2]-15&&b<-3&&ch>4||a<S[1]-8&&a<0&&ch>5||ch>27&&o>17))M[i]=1}
const seen=new Uint8Array(V*V),C=[];for(let i=y0*V;i<y1*V;i++){if(!M[i]||seen[i])continue;const g=[i];seen[i]=1;for(let k=0;k<g.length;k++)for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const j=g[k]+v*V+u;if(M[j]&&!seen[j]){seen[j]=1;g.push(j)}}if(g.length<14||g.length>1100)continue;const xs=g.map(j=>j%V),ys=g.map(j=>j/V|0),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys),w=r-l+1,h=b-t+1;if(w>46||h>40||w/h>3.2||h/w>2.4)continue;
const cx=(l+r)/2,cy=(t+b)/2;let k=0,sk=0;for(let v=-34;v<=34;v+=3)for(let u=-34;u<=34;u+=3){const R=Math.hypot(u,v);if(R<18||R>34)continue;const X=(cx+u)/2|0,Y=(cy+v)/2|0;if(X<0||Y<0||X>=W||Y>=W)continue;k++;const q=L[Y*W+X];sk+=skin(Y*W+X)||dist(q,S)<20}
if(sk/k<.2)continue;const vv=g.map(j=>Math.hypot(A[j]-S[1],Bb[j]-S[2]));C.push({g,n:g.length,x:cx,y:cy,ch:vv.reduce((a,b)=>a+b)/vv.length,sk:sk/k})}
let P=null,ps=0;for(const a of C)for(const b of C){const dx=b.x-a.x,dy=Math.abs(b.y-a.y),r=Math.min(a.n,b.n)/Math.max(a.n,b.n);if(dx<V*.08||dx>V*.36||dy>dx*.34||r<.16)continue;const s=Math.min(Math.sqrt(a.n),16)*Math.min(Math.sqrt(b.n),16)*(a.ch+b.ch)/20*(1-dy/dx)*Math.sqrt(r)*(a.sk+b.sk);if(s>ps){ps=s;P=[a,b]}}
/* 取比較鮮豔的那一半，免得被反光和眼線弄灰 */
const vivid=c=>med([...c.g].sort((p,r)=>Math.hypot(A[r],Bb[r])-Math.hypot(A[p],Bb[p])).slice(0,Math.max(6,c.n*.6|0)),e);const eyes=[];if(P&&ps>28){const [a,b]=P.map(vivid),la=lab(...a),lb=lab(...b);if(Math.hypot(la[1]-lb[1],la[2]-lb[2])>30)eyes.push(hex(a),hex(b));else eyes.push(hex(a.map((v,k)=>(v+b[k])/2)))}
return{hair:hair?hex(hair):null,eyes}}

/* 照片裡的瞳色通常偏灰，調鮮豔一點再拿來用 */
export const lively=h=>{let [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,s=M===m?0:(M-m)/(1-Math.abs(2*l-1)),k=M===m?0:M===r?((g-b)/(M-m)+6)%6:M===g?(b-r)/(M-m)+2:(r-g)/(M-m)+4;s=Math.min(.8,s*1.35);l=Math.min(.66,Math.max(.38,l));const c=(1-Math.abs(2*l-1))*s,f=n=>{const q=(n+k*2)%12;return l-c/2*Math.max(-1,Math.min(q-3,9-q,1))};return hex([f(0),f(8),f(4)].map(v=>v*255))};
