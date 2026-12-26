/* 拍立得 GIF 引擎：把 2×2 四格圖去背、對齊，畫進夜景拍立得。所有處理都在瀏覽器裡，不上傳任何東西。 */
export const S=480,BT=3,N=24,MS=140;const BEAT=[0,0,1,2,2,2,3,3],POSE=BEAT.flatMap(p=>Array(BT).fill(p));
/* 畫面設定，app.js 直接改這裡 */
export const opt={ca:'#23523f',cb:'#a02c38',ink:'',night:true,snow:true,lamp:true,stick:['','',''],name:'',big:'',date:'',fName:0,fBig:0,fDate:0};
const cp=()=>[opt.ca,opt.cb];
/* 手寫字體：[名稱, 英文字型, 英文大小, 中文字型, 中文大小, 描邊粗細] */
export const FONTS=[['細鋼筆','Pen',1,'Luoyan',1,1],['日常原子筆','Caveat',1.16,'Iansui',.9,.5],['優雅花體','Sacramento',1.22,'Luoyan',1.06,1],['圓圓童趣','PatrickHand',1,'Huninn',.86,.2],['麥克筆','CoveredGrace',1.12,'MarkerTC',.88,.2],['舊信紙','HomemadeApple',.76,'Iansui',.9,.6],['隨手塗寫','ReenieBeanie',1.36,'Luoyan',1.08,1],['像素字','Pixelify',.9,'Cubic',.86,0]];
const mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c};
const cut=(im,i,dx=0,dy=0)=>{const w=im.width/2,h=im.height/2,s=Math.min(w,h)*.94,c=mk(),q=s/S,x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,i%2*w+(w-s)/2+dx*q,(i>>1)*h+(h-s)/2+dy*q,s,s,0,0,S,S);return c};
/* 四格常有幾個像素的位移：拿背景比多的外圈找出位移再修正 */
const gray=c=>{const d=c.getContext('2d').getImageData(0,0,S,S).data,o=new Int16Array(S*S);for(let i=0;i<o.length;i++)o[i]=(d[i*4]*3+d[i*4+1]*6+d[i*4+2])/10;return o};
const shift=(A,B)=>{const M=14,cost=(dx,dy,st)=>{let t=0;for(let y=M;y<S-M;y+=st)for(let x=M;x<S-M;x+=st){if(y>250||y<20)continue;t+=Math.min(60,Math.abs(A[y*S+x]-B[(y+dy)*S+x+dx]))}return t};let b=[0,0],m=cost(0,0,3)*.98;for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){const v=cost(x,y,3);if(v<m){m=v;b=[x,y]}}return b};
const FL=Array.from({length:36},(_,i)=>({x:(i*137+31)%S,y:(i*83)%240,r:[4,6,6,10][i%4],p:i}));
const U=4,Q=S/U,ST={};
const grid=f=>{const c=document.createElement('canvas');c.width=c.height=Q;const x=c.getContext('2d'),d=(X,Y,w,h,col)=>{x.fillStyle=col;x.fillRect(X,Y,w,h)};f(d,x);const o=mk(),y=o.getContext('2d');y.imageSmoothingEnabled=false;y.drawImage(c,0,0,S,S);return o};
const SKY=['#8dbbe0','#9cc5e5','#acd0ea','#bddaef','#cde4f3','#dceef8'],mound=x=>79-Math.round(3*Math.cos((x-54)/19)+1.5*Math.sin(x/7));
const NIGHT=['#161d47','#1b2453','#222d61','#2c3a72','#3a4a85','#4d5f99','#6577ab'];
/* 夜空：漸層、星星、月亮，遠處的松樹和亮著燈的小屋；mx,my 是月亮的位置 */
const nland=(d,x,y,Y0,Y1,up,mx,my)=>{const m=mound(x)-up;if(y>=m){d(x,y,1,1,y===m?'#e6eefb':y>m+6?'#9fb1d8':'#c6d4ef');return}
let c=NIGHT[Math.min(6,(y-Y0)*7/(Y1-Y0)|0)];
const q=(x-mx)**2+(y-my)**2,q2=(x-mx-3)**2+(y-my+2)**2;if(q<=30&&q2>24)c='#ffeeb0';else if(q<=70&&q>30&&y<my+8)c=mixN(c);
const hill=m-6-Math.round(3*Math.sin(x/9)+2*Math.cos(x/5));if(y>=hill)c='#33457c';
const k=((x+3)%11)-5,top=m-9-((x*7/11|0)%3)*2-((x+3)/11|0)%4;if(y>=top&&Math.abs(k)<=((y-top)%4+1+(y-top)/4)*.8)c=y-top<2?'#c6d4ef':'#1f3357';
for(const hx of [21,92]){const X=x-hx,Y=y-(m-7);if(X>=0&&X<8&&Y>=0){c='#5b3b3a';if((X===2||X===3||X===5||X===6)&&(Y===2||Y===3))c='#ffd66b'}if(Y<0&&Y>=-4&&Math.abs(X-3.5)<=4.5+Y+.5)c=Y<=-3||Math.abs(X-3.5)>3.4+Y?'#e6eefb':'#b7c6e8'}d(x,y,1,1,c)};
const mixN=c=>'#'+[1,3,5].map(i=>Math.min(255,parseInt(c.slice(i,i+2),16)+22).toString(16).padStart(2,'0')).join('');
const isN=()=>opt.night;
const land=(d,x,y,Y0,Y1,up=0,mx=88,my=20)=>{if(isN())return nland(d,x,y,Y0,Y1,up,mx,my);const m=mound(x)-up;d(x,y,1,1,y>=m?(y===m?'#ffffff':y>m+7?'#d3e3f0':(x*5+y*9)%17===0?'#dbe9f4':'#f6fafd'):SKY[Math.min(5,(y-Y0)*6/(Y1-Y0)|0)])};
const SPOT=[[58,58,76,-.1],[43,300,76,-.12],[430,312,76,.08]],SZ={santa:1.3,tree:1.25,snowpair:1.3,hat:1.25,star:1.2,deer:1.3,sled:1.25,penguin:1.25,gbhouse:1.25,mistle:1.25,poinsettia:1.2,bauble:1.2,milk:1.25,candle:1.25,pinecone:1.2,letter:1.25,skates:1.25,nutcracker:1.35};
const tape=x=>{const [a,b]=cp();for(let j=0;j<9;j++)for(let i=0;i<36;i++){if((i===0||i===35)&&j%2)continue;const k=(i+j)%16;x.fillStyle=(k<5?a:k<8?'#fffaf0':k<13?b:'#fffaf0')+'ee';x.fillRect((42+i)*U,(1+j)*U,U,U)}};
const lum=c=>[1,3,5].reduce((t,i,k)=>{const v=parseInt(c.slice(i,i+2),16)/255;return t+[.2126,.7152,.0722][k]*(v<=.03928?v/12.92:((v+.055)/1.055)**2.4)},0),inkc=(c,m)=>{let o=c;for(let t=0;t<=1&&1.05/(lum(o)+.05)<m;t+=.04)o=mixc(c,'#1c1210',t);return o};
const back=()=>grid(d=>{d(14,8,96,110,'#0000002e');d(11,4,98,112,'#8f7a68');d(12,5,96,110,'#fffdf8');d(12,113,96,2,'#e9dfd0');d(106,5,2,110,'#efe6d8');d(17,10,86,71,'#b9a795');for(let y=11;y<80;y++)for(let x=18;x<102;x++)land(d,x,y,11,74,5)});
const flat=c=>{const x=c.getContext('2d'),im=x.getImageData(0,0,S,S),d=im.data,q=[],seen=new Uint8Array(S*S),at=i=>[d[i*4],d[i*4+1],d[i*4+2]],cs=[at(S*4+4),at(S*5-5),at(S*(S-5)+4),at(S*(S-4)-5)],B=[0,1,2].map(j=>cs.reduce((t,v)=>t+v[j],0)/4|0);if(cs.some(v=>v.some((n,j)=>Math.abs(n-B[j])>16)))return null;
const ok=i=>Math.abs(d[i*4]-B[0])+Math.abs(d[i*4+1]-B[1])+Math.abs(d[i*4+2]-B[2])<36;const dark=i=>{const k=[0,1,2].map(j=>d[i*4+j]/Math.max(1,B[j])),a=(k[0]+k[1]+k[2])/3;return a>.62&&a<1&&Math.max(...k)-Math.min(...k)<.13?a:0};const glow=i=>{const a=d[i*4]-B[0],e=d[i*4+1]-B[1],h=d[i*4+2]-B[2];return a>4&&a<75&&e>-6&&e<55&&h<14&&h>-60?a/75:0};const add=i=>{if(!seen[i]&&(ok(i)||dark(i)||glow(i))){seen[i]=1;q.push(i)}};for(let i=0;i<S;i++){add(i);add(S*(S-1)+i);add(i*S);add(i*S+S-1)}while(q.length){const i=q.pop(),X=i%S;{const a=ok(i)?0:dark(i),w=ok(i)||a?0:glow(i);if(w){d[i*4]=255;d[i*4+1]=214;d[i*4+2]=96;d[i*4+3]=w*150}else{d[i*4]=70;d[i*4+1]=60;d[i*4+2]=80;d[i*4+3]=a?(1-a)*200:0}}if(X)add(i-1);if(X<S-1)add(i+1);if(i>=S)add(i-S);if(i<S*(S-1))add(i+S)}
/* 被手腳或樹圍起來的小塊背景 */
const near=i=>!seen[i]&&Math.abs(d[i*4]-B[0])+Math.abs(d[i*4+1]-B[1])+Math.abs(d[i*4+2]-B[2])<26,vis=new Uint8Array(S*S);for(let i=S;i<S*S-S;i++)if(!vis[i]&&near(i)){const g=[i];vis[i]=1;for(let n=0;n<g.length;n++)for(const j of [g[n]-1,g[n]+1,g[n]-S,g[n]+S])if(j>=0&&j<S*S&&!vis[j]&&near(j)){vis[j]=1;g.push(j)}if(g.length>45||g.length>10&&i>S*S*.74)for(const j of g){seen[j]=1;d[j*4+3]=0}}
for(let p=0;p<2;p++){const e=[];for(let i=S+1;i<S*S-S-1;i++)if(!seen[i]&&(seen[i-1]||seen[i+1]||seen[i-S]||seen[i+S]))e.push(i);for(const i of e){const v=Math.hypot(d[i*4]-B[0],d[i*4+1]-B[1],d[i*4+2]-B[2]),a=Math.min(1,v/110);if(a<1){for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,(d[i*4+j]-(1-a)*B[j])/Math.max(.25,a)));d[i*4+3]=a*255;if(!p)seen[i]=1}}}
x.putImageData(im,0,0);let l=S,t=S,R=0,b=0;for(let y=0;y<S;y++){let n=0,a=S,z=0;for(let X=0;X<S;X++)if(!seen[y*S+X]){n++;a=Math.min(a,X);z=X}if(n>4){t=Math.min(t,y);b=y;l=Math.min(l,a);R=Math.max(R,z)}}return{B,c,box:[l,t,R+1,b+1]}};
const mixc=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const steady=v=>{const px=c=>c.getContext('2d').getImageData(0,0,S,S).data,A=px(v[0].c),op=(x,y)=>A[(y*S+x)*4+3]>200,T=v[0].box[1],H=v[0].box[3]-T;let Y=0,run=0;
for(let y=T+(H*.2|0);y<T+H*.75;y++){let n=0,w=0,g=9;for(let x=0;x<S;x++){if(op(x,y)){w++;g=0}else{g++;if(g===3){if(w>12)n++;w=0}}}if(w>12)n++;run=n>1?run+1:0;if(run>5){Y=y-10;break}}
if(!Y)return;const h=Math.round(H*.125);for(const f of v.slice(1)){const D=px(f.c);let m=1e12,b=[0,0];for(let dy=-12;dy<=12;dy++)for(let dx=-5;dx<=5;dx++){let t=0;for(let y=T;y<T+h;y+=2)for(let x=S*.35|0;x<S*.65;x+=2)if(op(x,y)){const i=(y*S+x)*4,j=((y+dy)*S+x+dx)*4;t+=Math.abs(A[i]-(D[j]??0))+Math.abs(A[i+1]-(D[j+1]??0))+Math.abs(A[i+2]-(D[j+2]??0))+Math.abs(A[i+3]-(D[j+3]??0))}if(t<m){m=t;b=[dx,dy]}}
const o=mk(),x=o.getContext('2d');x.drawImage(f.c,0,Y,S,S-Y,0,Y,S,S-Y);const q=T+h;x.save();x.beginPath();x.rect(0,0,S,q);x.clip();x.drawImage(f.c,-b[0],-b[1]);x.restore();x.drawImage(v[0].c,0,0,S,Y,0,0,S,Y);f.c=o}};
/* 樹上的燈：找出被綠葉包圍的黃色小點，做成黃燈和彩燈兩種，跟著拍子交替 */
const LC=[[255,72,84],[70,172,255],[255,120,205],[255,150,50],[178,128,255],[90,235,215]],YL=[255,214,64];
const lamps=v=>{const get=c=>c.getContext('2d').getImageData(0,0,S,S),A=get(v[0].c).data,T=v[0].box[1]+(v[0].box[3]-v[0].box[1])*.14|0,ye=(d,i)=>d[i*4+3]>200&&d[i*4]>175&&d[i*4+1]>135&&d[i*4+2]<185&&d[i*4]-d[i*4+2]>55&&d[i*4+1]-d[i*4+2]>25,gr=i=>A[i*4+3]>200&&A[i*4+1]>A[i*4]+12&&A[i*4+1]>A[i*4+2]+5,vis=new Uint8Array(S*S),L=[];
for(let i=T*S;i<S*(S-2);i++){if(vis[i]||!ye(A,i))continue;const g=[i];vis[i]=1;for(let n=0;n<g.length&&g.length<400;n++)for(const j of [g[n]-1,g[n]+1,g[n]-S,g[n]+S])if(!vis[j]&&ye(A,j)){vis[j]=1;g.push(j)}if(g.length<4||g.length>330)continue;
let x0=S,x1=0,y0=S,y1=0;for(const j of g){x0=Math.min(x0,j%S);x1=Math.max(x1,j%S);y0=Math.min(y0,j/S|0);y1=Math.max(y1,j/S|0)}if(x1-x0>20||y1-y0>20)continue;let a=0,b=0;for(let y=y0-4;y<=y1+4;y++)for(let x=x0-4;x<=x1+4;x++)if(x<x0-1||x>x1+1||y<y0-1||y>y1+1){b++;if(gr(y*S+x))a++}if(a/b>.68)L.push({g,x:(x0+x1)/2,y:(y0+y1)/2,r:Math.max(x1-x0,y1-y0)/2+1})}
L.forEach((l,i)=>l.k=LC[i%LC.length]);
for(const f of v){const D=get(f.c).data;f.v=[0,1].map(m=>{const im=get(f.c),d=im.data;for(const l of L){const hit=l.g.filter(j=>ye(D,j));if(hit.length<l.g.length*.6)continue;const C=m?l.k:YL,R=l.r+7;for(let y=Math.max(0,l.y-R|0);y<=l.y+R&&y<S;y++)for(let x=Math.max(0,l.x-R|0);x<=l.x+R&&x<S;x++){const q=Math.hypot(x-l.x,y-l.y),i=y*S+x;if(q>R||!(D[i*4+3]>200&&D[i*4+1]>D[i*4]+5))continue;const w=q<l.r+3?.6:.25;for(let j=0;j<3;j++)d[i*4+j]+=(C[j]-d[i*4+j])*w}
let hi=0;for(const j of hit)hi=Math.max(hi,D[j*4]+D[j*4+1]+D[j*4+2]);for(const j of hit){const u=(D[j*4]+D[j*4+1]+D[j*4+2])/hi,w=Math.max(0,u-.9)*6;for(let n=0;n<3;n++)d[j*4+n]=Math.min(255,C[n]*Math.min(1,u+.28)*(1-w)+255*w)}}
const o=mk();o.getContext('2d').putImageData(im,0,0);return o})}return L.length};
const pad=im=>{const w=im.width>>1,h=im.height>>1,c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,w*2,h*2).data,e=Math.ceil(w*.008),m=Math.ceil(w*.04),B=[...d.slice((e*w*2+e)*4,(e*w*2+e)*4+3)];let n=0;for(let k=0;k<4;k++)for(let y=e;y<h-e;y++)for(let X=e;X<w-e;X++){if(X>=m&&X<w-m&&y>=m&&y<h-m){X=w-m-1;continue}const i=((y+(k>>1)*h)*w*2+X+k%2*w)*4;if(Math.abs(d[i]-B[0])+Math.abs(d[i+1]-B[1])+Math.abs(d[i+2]-B[2])>90)n++}
if(n<w*.02)return im;const p=Math.round(w*.05),o=document.createElement('canvas'),W=w+p*2,H=h+p*2;o.width=W*2;o.height=H*2;const y=o.getContext('2d');y.fillStyle=`rgb(${B})`;y.fillRect(0,0,W*2,H*2);for(let k=0;k<4;k++)y.drawImage(c,k%2*w+e,(k>>1)*h+e,w-e*2,h-e*2,k%2*W+p+e,(k>>1)*H+p+e,w-e*2,h-e*2);return o};
/* 對齊好的四格 → 去背、點燈；修圖之後也用這個重做 */
export const build=(out,locked)=>{let inf=out.map(c=>{const n=mk();n.getContext('2d',{willReadFrequently:true}).drawImage(c,0,0);return flat(n)});if(inf.includes(null))inf=null;else{if(!locked)steady(inf);lamps(inf)}return{raw:out,info:inf}};
/* AI 有時候沒有從正中間切成四格：找出真正的切線，重新排成一樣大的四格 */
const resplit=im=>{const W=im.width,H=im.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,W,H).data,e=(H*.01|0)*W+(W*.01|0),B=[d[e*4],d[e*4+1],d[e*4+2]],fg=(X,Y)=>{const i=(Y*W+X)*4;return Math.abs(d[i]-B[0])+Math.abs(d[i+1]-B[1])+Math.abs(d[i+2]-B[2])>90};
const line=(L,M,f)=>{const cnt=p=>{let n=0;for(let q=0;q<M;q+=3)if(f(p,q))n++;return n},ok=M/3*.012;let mid=L>>1,bad=0;for(let p=mid-2;p<=mid+2;p++)bad=Math.max(bad,cnt(p));if(bad<=ok)return mid;let best=null,a=-1;for(let p=L*.43|0;p<=L*.57+1;p++){const clean=p<=L*.57&&cnt(p)<=ok;if(clean&&a<0)a=p;if(!clean&&a>=0){const g=[a,p-1];if(!best||g[1]-g[0]>best[1]-best[0])best=g;a=-1}}return best?Math.round((best[0]+best[1])/2):mid};
const sy=line(H,W,(p,q)=>fg(q,p)),sx=line(W,H,(p,q)=>fg(p,q));if(sy===H>>1&&sx===W>>1)return im;
const R=[[0,0,sx,sy],[sx,0,W-sx,sy],[0,sy,sx,H-sy],[sx,sy,W-sx,H-sy]],bx=R.map(([l,t,w,h])=>{let a=w,b=0,g=0,u=-1,m=Math.round(Math.min(w,h)*.012);for(let Y=m;Y<h-m;Y++){let n=0;for(let X=m;X<w-m;X++)if(fg(l+X,t+Y)){n++;if(X<a)a=X;if(X>b)b=X}if(n>w*.03)g=Y;if(u<0){let k=0;for(let X=m;X<w-m;X++){const i=((t+Y)*W+l+X)*4;if(d[i]-d[i+2]>70)k++}if(k>w*.012)u=Y}}return[a,b,g,u]});
const Z=Math.round(Math.max(sx,W-sx,sy,H-sy)*1.06),o=document.createElement('canvas');o.width=o.height=Z*2;const y=o.getContext('2d');y.fillStyle=`rgb(${B})`;y.fillRect(0,0,Z*2,Z*2);R.forEach(([l,t,w,h],i)=>{const [a,b,g,u]=bx[i],X=i%2*Z,Y=(i>>1)*Z,k=4,q=Math.max(.94,Math.min(1.06,(bx[0][2]-bx[0][3])/Math.max(1,g-u)));y.save();y.beginPath();y.rect(X,Y,Z,Z);y.clip();y.drawImage(c,l+k,t+k,w-k*2,h-k*2,X+Z/2-(a+b)/2*q+k*q,Y+Z*.955-g*q+k*q,(w-k*2)*q,(h-k*2)*q);y.restore()});return o};
const parse=async im=>{im=pad(resplit(im));const a=cut(im,0),ga=gray(a),out=[a];for(let i=1;i<4;i++){const [dx,dy]=shift(ga,gray(cut(im,i)));out.push(cut(im,i,dx,dy))}return build(out)};
export const inkOf=()=>opt.ink||inkc(lum(opt.ca)<=lum(opt.cb)?opt.ca:opt.cb,5);
const HAN=/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/,runs=t=>{const o=[];for(const c of t){const h=c===' '&&o.length?o[o.length-1].h:HAN.test(c);if(o.length&&o[o.length-1].h===h)o[o.length-1].t+=c;else o.push({h,t:c})}return o};
const fam=(f,h,z)=>h?`${Math.round(z*f[4])}px ${f[3]},"PingFang TC","Microsoft JhengHei",cursive`:`${Math.round(z*f[2])}px ${f[1]},${f[3]},cursive`;
export const loadFonts=()=>Promise.all([[opt.fName,opt.name],[opt.fBig,opt.big],[opt.fDate,opt.date]].flatMap(([i,t])=>runs(t).map(r=>document.fonts.load(fam(FONTS[i],r.h,40),r.t).catch(()=>{}))));
/* 手寫字：太長就自動縮小 */
const script=(x,t,y,z,w,c,f,right,left)=>{const R=runs(t),W=()=>R.reduce((n,r)=>{x.font=fam(f,r.h,z);return n+(r.w=x.measureText(r.t).width)},0);let n=W();while(n>w&&z>10){z--;n=W()}x.textAlign='left';x.fillStyle=x.strokeStyle=c;x.lineJoin='round';let X=left??(right?right-n:240-n/2);for(const r of R){x.font=fam(f,r.h,z);x.lineWidth=(z>30?1:.7)*(r.h?1.3:1)*f[5];if(f[5])x.strokeText(r.t,X,y);x.fillText(r.t,X,y);X+=r.w}};
export const STICK={bell:'鈴鐺',flake:'雪花',cane:'拐杖糖',ginger:'薑餅人',rabbit:'薑餅兔',snowman:'雪人',snowpair:'雪人情侶',sock:'聖誕襪',cocoa:'熱可可',gift:'禮物',globe:'水晶球',mitten:'手套',wreath:'花圈',santa:'聖誕老人',tree:'聖誕樹',star:'星星',deer:'馴鹿',sled:'雪橇',penguin:'企鵝',gbhouse:'薑餅屋',mistle:'槲寄生',poinsettia:'聖誕紅',bauble:'彩球',candle:'蠟燭',pinecone:'松果',letter:'信',nutcracker:'胡桃鉗'};
export const loadStickers=()=>Promise.all(Object.keys(STICK).map(async k=>{const i=new Image();i.src='st/'+k+'.webp';await i.decode();ST[k]=i}).map(p=>p.catch(()=>{})));
export const shuffle=()=>{const n=Object.keys(STICK),o=[];while(o.length<3)o.push(n.splice(Math.random()*n.length|0,1)[0]);opt.stick=o};
let papC,papK,bakC,bakK;
/* 背景：兩個代表色調淡做成格紋 */
const paper=()=>{const k=opt.ca+opt.cb;if(k!==papK){papK=k;papC=mk();const x=papC.getContext('2d'),[a,b]=cp(),K='#fff8ee',v=mixc(K,a,.42),h=mixc(K,b,.5),vh=mixc(v,h,.5);x.fillStyle=K;x.fillRect(0,0,S,S);for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const V=(i+5)%20<10,H=(j+5)%20<10;if(!V&&!H)continue;x.fillStyle=V&&H?mixc(vh,a,.18):V?v:h;x.fillRect(i*U,j*U,U,U)}}return papC};
const backC=()=>{if(bakK!==opt.night){bakK=opt.night;bakC=back()}return bakC};
const STARS=[[24,28],[34,17],[80,30],[96,34],[28,40],[74,15]],AREA=[240,77*U,316,268];
let raw=[],info=null,fr=[];
export const useSheet=z=>{raw=z.raw;info=z.info;fr=[0,1].flatMap(m=>raw.map((c,i)=>{const o=mk(),x=o.getContext('2d');x.imageSmoothingQuality='high';if(info){const b=info.map(v=>v.box),l=Math.min(...b.map(v=>v[0])),t=Math.min(...b.map(v=>v[1])),w=Math.max(...b.map(v=>v[2]))-l,h=Math.max(...b.map(v=>v[3]))-t,k=Math.min(AREA[2]/w,AREA[3]/h);x.drawImage(info[i].v?info[i].v[m]:info[i].c,(S-w*k)/2-l*k,AREA[1]-h*k-t*k,S*k,S*k)}else x.drawImage(c,65,20,350,350);return o}))};
export const draw=(x,n)=>{x.textBaseline='alphabetic';x.drawImage(paper(),0,0);x.drawImage(backC(),0,0);const b=(n/BT|0)%2;x.save();x.beginPath();x.rect(18*U,11*U,84*U,69*U);x.clip();
if(opt.night){x.globalCompositeOperation='lighter';for(const [R,al] of [[190,.05],[150,.06],[112,.08],[76,.1]]){x.fillStyle=b?`rgba(230,110,190,${al*.75})`:`rgba(255,150,70,${al})`;x.beginPath();x.arc(240,184,R,0,7);x.fill()}x.globalCompositeOperation='source-over';x.fillStyle='#fff6cf';STARS.forEach(([X,Y],i)=>{if(i%2===b){x.fillRect(X*U,Y*U-U,U,U*3);x.fillRect(X*U-U,Y*U,U*3,U)}})}
const fall=k=>{if(!opt.snow)return;x.fillStyle='#ffffff';for(const f of FL)for(const o of [0,240]){if(!k(f))continue;x.fillRect(f.x+(((n/BT|0)+f.p)%2?4:-4)*[0,1,.5][n%BT],(f.y+(n/BT|0)*30+[14,24,30][n%BT])%240+o,f.r,f.r)}};
fall(f=>f.p%5);if(fr.length)x.drawImage(fr[POSE[n]+(opt.lamp?b*4:0)],0,0);fall(f=>!(f.p%5));x.restore();
tape(x);SPOT.forEach(([X,Y,w,t],i)=>{const k=opt.stick[i],m=ST[k];if(!m)return;w*=SZ[k]||1;const r=Math.sqrt(m.width/m.height);let dw=w*.92*r,dh=w*.92/r;const q=Math.max(dw,dh)/(w*1.45);if(q>1){dw/=q;dh/=q}x.save();x.translate(X,Y);x.rotate(t+(b?.1:-.1)*(i%2?-1:1));x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(m,-dw/2,-dh/2,dw,dh);x.restore()});
const A=inkOf(),pen=(cx,cy,r,f)=>{x.save();x.translate(cx,cy);x.rotate(r);x.translate(-cx,-cy);f();x.restore()};
script(x,opt.name.trim(),350,30,280,A,FONTS[opt.fName],0,78);pen(240,400,-.022,()=>script(x,opt.big.trim(),402,48,308,A,FONTS[opt.fBig]));pen(330,440,-.015,()=>script(x,opt.date.trim(),441,19,190,A,FONTS[opt.fDate],414))};
export const loadImg=async u=>{const i=new Image();i.src=u;await i.decode();return i};
export {parse};
/* 做成 GIF：整段動畫共用一組顏色 */
export const makeGif=async tick=>{const {GIFEncoder,quantize,applyPalette}=await import('./gifenc.js');await loadFonts();const c=mk(),x=c.getContext('2d',{willReadFrequently:true}),D=[];for(let n=0;n<N;n++){draw(x,n);D.push(x.getImageData(0,0,S,S).data)}
const ex=[...LC,YL].flatMap(c=>[1,.8].map(k=>c.map(v=>v*k))),smp=new Uint8ClampedArray((S*S+ex.length*700)*4);ex.forEach((c,i)=>{for(let j=0;j<700;j++)smp.set([...c,255],(S*S+i*700+j)*4)});for(let i=0;i<S*S;i++){const s=D[[0,3,6,9,12,15,18,21][i%8]];smp.set(s.subarray(i*4,i*4+4),i*4)}
const pal=quantize(smp,256),G=GIFEncoder();for(let n=0;n<N;n++){G.writeFrame(applyPalette(D[n],pal),S,S,{palette:n?undefined:pal,delay:MS,repeat:0});tick?.((n+1)/N);await new Promise(r=>setTimeout(r))}G.finish();return new Blob([G.bytes()],{type:'image/gif'})};
