/* The room. A dark, hazy space with one window. The cover is the window, its five panes are the score,
   and the title stands on the floor as solid letters. Drawn on the graphics chip; if that isn't
   available the page falls back to a plain window and heading.
   Usage: a <section class="room"> holding <script type="application/json"> with a list of items. */
{
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=s=>sec.querySelector(s),sec=document.querySelector('.room'),items=sec&&JSON.parse($('script').textContent),base=sec?.dataset.base||'';
const fmt=n=>n.toFixed(1);
if(sec)Promise.all([document.fonts.load('800 40px Tall'),document.fonts.load('500 17px Arc')]).then(()=>{
let cur=0,open=false,it=items[0];
/* ---- words and buttons ---- */
const say=$('.say'),b=$('.say b'),p=$('.say p'),st=$('.say strong'),go=$('.say .go'),why=$('.say .ask'),spot=$('.spot');
const put=()=>{b.textContent=open?(it.score===5?'Why it\u2019s a 5':'Why it\u2019s not a 5'):it.by;p.textContent=open?it.why:it.line;sec.classList.toggle('told',open);
 if(st){st.textContent=it.score==null?'':fmt(it.score);st.setAttribute('aria-label',it.score+' out of 5')}
 if(go&&it.url)go.href=it.url;if(why){why.hidden=!it.why;why.textContent=open?'Close':it.score===5?'Why a 5?':'Why not a 5?';why.setAttribute('aria-expanded',open)}
 if(spot)spot.hidden=!it.why||it.score===5||open;
 const w=$('.fall');if(w){w.querySelector('img').src=base+'covers/'+it.img+'.jpg';w.querySelector('.big').textContent=it.title}};
const tell=()=>{open=!open;put();dirty=1};why&&(why.onclick=tell);spot&&(spot.onclick=tell);
const pick=k=>{if(k===cur)return;cur=k;it=items[k];open=false;shut=1;put();place();strip.forEach((s,i)=>s.setAttribute('aria-pressed',i===k));dirty=1};
const strip=[...sec.querySelectorAll('.strip button')];strip.forEach((s,k)=>s.onclick=()=>pick(k));
let W,H,G={},wide,dirty=1,shut=0,dpr=1;const WY=.86,ZL=1.55;
/* sizes: the window and the letters give way to the words, never the other way round */
let need=0;const place=()=>{if(!spot||it.score==null)return;const f=Math.floor(it.score),half=it.score%1>0,x=G.x-G.u+(half&&f===4?4:f+(half?1:0))*G.u*.4;const l=half&&f===4?4:f+(half?1:0);const n=Math.max(1,5-l);spot.style.left=G.x-G.u+l*G.u*.4+'px';spot.style.width=n*G.u*.4+'px';spot.style.top=G.top+(half&&f===4?G.u:0)+'px';spot.style.height=(half&&f===4?1:2)*G.u+'px'};
const layout=()=>{W=sec.clientWidth;H=sec.clientHeight;wide=W>=860;const was=open;open=false;need=0;for(const q of items){p.textContent=q.line;need=Math.max(need,say.offsetHeight)}open=was;put();
 const top=wide?.085*H:58,bot=wide?0:need+34+($('.strip')&&!wide?0:0);G.top=top;G.u=wide?H/4.04:Math.min(W/2/1.12,(H-top-bot)/3.32);G.x=W/2;const half=W/2/G.u,asp=W/H;G.z=wide?6.2:6.6;G.fx=half/G.z;G.fy=G.fx/asp;G.y=wide?1.25:1.42;G.at=half*(G.z-ZL)/G.z;G.sh=(WY+2-G.y)/G.z/G.fy-(1-2*top/H);
 sec.style.setProperty('--u',G.u+'px');sec.style.setProperty('--top',top+'px');words.k=null;place();dirty=1};
/* ---- drawing ---- */
const cv=$('canvas'),gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
const words=q=>{const key=q.id+W+'x'+H;if(words.k===key)return;words.k=key;const c=words.c||=Object.assign(document.createElement('canvas'),{width:1024,height:512}),x=c.getContext('2d',{willReadFrequently:true}),F=s=>`800 ${s}px Tall`,s=q.title.toUpperCase().split(' ');x.setTransform(1,0,0,1,0,0);x.font=F(100);const wd=a=>x.measureText(a).width/100,Wd=Math.min(G.at*2*(wide?.8:.94),2.15),mh=wide?.92:.86;let best={};
 const go=(i,l)=>{if(i===s.length){const m=Math.max(...l.map(wd)),em=Math.min(Wd/m,mh/(l.length*.76)),a=em*em*l.map(wd).reduce((p,q)=>p+q,0);if(!best.em||a>best.a)best={a,em,l:[...l]};return}if(l.length<4)go(i+1,[...l,s[i]]);if(l.length){const c=[...l];c[c.length-1]+=' '+s[i];go(i+1,c)}};go(0,[]);
 const tw=Wd/2+.02,th=best.em*.76*best.l.length+.02;words.tw=tw;words.th=th;x.fillStyle='#000';x.fillRect(0,0,1024,512);x.setTransform(1024/(tw*2)*.01,0,0,512/th*.01,512,512);x.fillStyle='#fff';x.font=F(best.em*100);x.textAlign='center';best.l.forEach((q,i)=>x.fillText(q,0,-(best.l.length-1-i)*best.em*76-.6));
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,words.t||=gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)};
let off=false;const plain=()=>{off=true;sec.classList.add('plain')};
if(!gl){layout();plain();addEventListener('resize',layout);return}
const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
const P=gl.createProgram();gl.attachShader(P,mk(gl.VERTEX_SHADER,`in vec2 a;void main(){gl_Position=vec4(a,0,1);}`));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,`uniform sampler2D C,M,Nz;uniform vec2 R;uniform vec3 Cam,D,Tn;uniform vec2 Fv,Sh;uniform float Gp,Vg,Op[5],T,ZL,Dim,Wy,Tw,Th,Lt,Fg;out vec4 o;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
/* how much of the window is open at a point, with edges that soften the further the light has travelled */
float pane(vec2 w,float s){float y=w.y-Wy,x=w.x+1.;float v=smoothstep(-s,s,y)*smoothstep(-s,s,2.-y);if(v<=0.||x<-.2||x>2.2)return 0.;int i=int(clamp(floor(x/.4),0.,4.));float a=float(i)*.4+Gp,b=a+.4-Gp*2.,h=Op[i]*2.;if(Gp<=0.){a=.018;b=1.982;h=Op[0]*2.;}float r=(smoothstep(a-s,a+s,x)-smoothstep(b-s,b+s,x))*smoothstep(-s,s,h-(2.-y)+(h>=1.99?.3:0.)-(h<=.01?.4:0.));return v*clamp(r,0.,1.);}
vec3 cover(vec2 w,float l){vec3 c=textureLod(C,vec2(w.x*.5+.5,1.-(w.y-Wy)*.5),l).rgb;return c*c;}
float word(vec2 p,float l){vec2 q=vec2(p.x/Tw*.5+.5,1.-p.y/Th);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return textureLod(M,q,l).r;}
/* light arriving at a point in the room */
vec3 sun(vec3 p,float soft){vec2 k=D.xy/D.z;vec2 w=p.xy-k*p.z;float s=.004+p.z*.011*soft;float a=pane(w,s);if(a<=0.)return vec3(0);if(p.z>ZL){float d=p.z-ZL;a*=1.-word(p.xy-k*d,log2(1.+d*9.*soft));}
 return cover(w,.6+log2(1.+p.z*(1.+3.*soft)))*a;}
void main(){vec2 f=gl_FragCoord.xy/R*2.-1.;vec3 rd=normalize(vec3((f+Sh)*Fv,-1.)),ro=Cam;float n=fract(sin(dot(gl_FragCoord.xy+fract(T)*37.,vec2(12.9898,78.233)))*43758.5453);
 float tw=(0.-ro.z)/rd.z,tf=rd.y<0.?-ro.y/rd.y:1e9;float t=min(tw,tf);vec3 h=ro+rd*t;vec3 c=vec3(0);vec3 tn=Tn;
 float lt=(ZL-ro.z)/rd.z;vec2 lp=(ro+rd*lt).xy;float hit=0.;vec3 lc=vec3(0);
 /* letters are solid: step back through their depth to find a face or a side */
 if(lp.y<Th+.1){for(int i=0;i<10;i++){float z=ZL+.11-float(i)*.0122;float tt=(z-ro.z)/rd.z;vec3 q=ro+rd*tt;if(q.y<0.)break;float m=word(q.xy,0.);if(m>.5){hit=1.;t=tt;h=q;
   if(i==0){float g=q.y/Th;lc=tn*(.017+.02*exp(-g*5.));}
   else{vec2 e=vec2(.012,0);vec2 g=vec2(word(q.xy-e.xy,1.)-word(q.xy+e.xy,1.),word(q.xy-e.yx,1.)-word(q.xy+e.yx,1.));vec3 nn=normalize(vec3(g,.12));vec2 w=q.xy-D.xy/D.z*q.z;float up=max(dot(nn,normalize(-D)),0.);lc=tn*(.055+.13*max(nn.y,0.))+cover(w,2.5)*pane(w,.05)*(up*5.+.1);}break;}}}
 if(hit>.5)c=lc;
 else if(tw<tf){float a=pane(h.xy,.0035);vec2 w=h.xy;float inw=step(abs(w.x),1.)*step(abs(w.y-Wy-1.),1.);float gr=texture(Nz,w*.35).r;
   vec3 wall=tn*(.004+.012*gr)*(.5+.9*exp(-max(abs(w.x)-1.,0.)*1.6-max(max(Wy-w.y,w.y-Wy-2.),0.)*1.1));
   vec3 sl=cover(w,0.)*.05*(.75+.25*sin((w.y-Wy)*190.));c=mix(wall,sl,inw);c=mix(c,cover(w,0.)*1.12,a);}
 else{float gr=texture(Nz,h.xz*.33).r,g2=texture(Nz,h.xz*1.7+.3).r;vec3 al=vec3(.62)+.3*(gr-.5)+.16*(g2-.5);c=sun(h,1.)*al*2.1+tn*.006*(gr+.3);
   /* wet floor: the window and the letters come back upside down */
   vec3 r=vec3(rd.x,-rd.y,rd.z);float rz=-h.z/r.z;vec3 q=h+r*rz;float b=.02+.05*rz*(.5+gr);float fr=.05+.6*pow(1.-max(-rd.y,0.),5.);float m=pane(q.xy+vec2(0,(g2-.5)*.1),b);float lz=(ZL-h.z)/r.z;if(lz>0.)m*=1.-word((h+r*lz).xy,2.);c+=cover(q.xy,3.2+gr*1.5)*m*fr*(.7+gr);}
 /* haze */
 float zs=min(ro.z,4.6),t0=(zs-ro.z)/rd.z,t1=t;vec3 fog=vec3(0);const int K=34;float dt=(t1-t0)/float(K);if(dt>0.)for(int i=0;i<K;i++){vec3 p=ro+rd*(t0+dt*(float(i)+n));if(p.y<0.)break;float den=.3+1.5*textureLod(Nz,p.xy*.17+vec2(T*.011,-T*.007)+p.z*.13,1.).r;fog+=sun(p,1.6)*den*dt*smoothstep(.15,1.75,p.z)*(p.z>ZL+.12?.42:1.);}
 c+=fog*Fg+tn*.0009*(t1-t0);
 c*=Lt*(.16+.84*smoothstep(-1.02,-.5,f.y-Vg));c=1.-exp(-c*1.5);c=pow(c,vec3(1./2.05));c*=Dim;c+=(ign(gl_FragCoord.xy*1.7+T*13.)-.5)*.022;o=vec4(c,1);}`));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){layout();plain();return}
const u=new Proxy({},{get:(o,k)=>k in o?o[k]:o[k]=gl.getUniformLocation(P,k)});
gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const la=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);gl.uniform1i(u.C,0);gl.uniform1i(u.M,1);gl.uniform1i(u.Nz,2);
/* cloud noise for the haze and the concrete */
{const S=256,oct=(s,seed)=>{let h=seed;const r=()=>(h=Math.imul(h^h>>>15,2246822519)+0x9e3779b9|0,(h>>>0)/2**32),g=Array.from({length:s*s},r);return(x,y)=>{x=x*s/S;y=y*s/S;const i=x|0,j=y|0,f=x-i,q=y-j,a=f*f*(3-2*f),b=q*q*(3-2*q),v=(m,n)=>g[(n%s)*s+m%s];return(v(i,j)*(1-a)+v(i+1,j)*a)*(1-b)+(v(i,j+1)*(1-a)+v(i+1,j+1)*a)*b}};const A=[4,8,16,32,64,128].map((s,i)=>oct(s,i*77+3)),B=[4,8,16,32,64].map((s,i)=>oct(s,i*131+9)),d=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){let a=0,b=0,w=.5;A.forEach(f=>{a+=f(x,y)*w;w*=.56});w=.5;B.forEach(f=>{b+=f(x,y)*w;w*=.5});const k=(y*S+x)*4;d[k]=cl(a/1.1)*255;d[k+1]=b*255;d[k+3]=255}
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,S,S,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}

/* covers load when first needed */
const T={},an=gl.getExtension('EXT_texture_filter_anisotropic'),tex=q=>{if(T[q.img])return T[q.img];const t=T[q.img]=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([12,12,14,255]));const m=new Image();m.onload=()=>{const k=document.createElement('canvas');k.width=k.height=1024;k.getContext('2d').drawImage(m,0,0,1024,1024);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,k);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);t.ready=1;dirty=1};m.src=base+'covers/'+q.img+'.jpg';return t};
/* sharpness: drops a step when frames run late, climbs back when there is room */
const size=s=>{dpr=s;cv.width=Math.round(sec.clientWidth*s);cv.height=Math.round(sec.clientHeight*s);gl.viewport(0,0,cv.width,cv.height);dirty=1};const LV=[.5,.65,.8,1,1.25,1.5,2].filter(v=>v<=Math.max(1,devicePixelRatio)+.01);let lv=0,cap=LV.length-1,sum=0,cnt=0,slow=0;
/* four very slow frames in a row: go straight to the lowest sharpness, and if that is still too slow, to the plain window */
const gov=ms=>{if(ms>150){sum=cnt=0;if(++slow>3){slow=0;if(lv>0){cap=lv=0;size(LV[0])}else plain()}return}slow=0;sum+=ms;if(++cnt<30)return;const v=sum/cnt;sum=cnt=0;if(v>66&&lv===0){plain();return}if(v>21&&lv>0){cap=--lv;size(LV[lv])}else if(v<17.7&&lv<cap)size(LV[++lv])};
/* ---- movement ---- */
let last=0,tm=0,op=[0,0,0,0,0],shown=0,seen=true,drag=0;const REST=[.05,-1.12];let gx=calm?REST[0]:.95,gy=calm?REST[1]:-.8,sx=gx,sy=gy;
const goal=(q,i)=>{const s=open?5:q.score==null?5:q.score;return s>=i+1?1:s>i?.5:0},lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
function frame(now){if(off)return;requestAnimationFrame(frame);const ms=now-last,dt=Math.min(.05,ms/1000);last=now;if(document.hidden||!seen){slow=0;return}
 let q=items[shown];if(shut&&(calm||Math.max(...op)<.03)){shown=cur;shut=0;q=items[shown]}const t0=tex(q),ready=t0.ready&&!shut;let mv=0;
 op=op.map((o,k)=>{const g=ready?goal(q,k):0,nx=calm?g:Math.abs(g-o)<.002?g:o+(g-o)*(1-Math.exp(-dt*(shut?13:6-k*.5)));mv+=Math.abs(nx-o);return nx});
 if(!drag&&!calm){gx+=(REST[0]+Math.sin(tm*.13)*.2-gx)*dt*.9;gy+=(REST[1]+Math.sin(tm*.09+1)*.12-gy)*dt*.9}sx+=(gx-sx)*Math.min(1,dt*7);sy+=(gy-sy)*Math.min(1,dt*7);
 if(calm&&!dirty&&!mv&&!drag)return;dirty=0;if(!calm){tm+=dt;gov(ms)}
 words(q);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t0);
 gl.uniform2f(u.R,cv.width,cv.height);gl.uniform3f(u.Cam,sx*.12,G.y,G.z);gl.uniform2f(u.Fv,G.fx,G.fy);gl.uniform2f(u.Sh,-sx*.12/G.z/G.fx,G.sh);gl.uniform3f(u.D,sx,sy,1);gl.uniform1fv(u.Op,op);gl.uniform1f(u.Gp,q.score==null&&!q.panes?0:.018);gl.uniform1f(u.T,tm);gl.uniform1f(u.ZL,ZL);gl.uniform1f(u.Wy,WY);gl.uniform1f(u.Dim,1);gl.uniform1f(u.Vg,0);gl.uniform1f(u.Lt,1);gl.uniform1f(u.Fg,wide?.62:.7);gl.uniform1f(u.Tw,words.tw);gl.uniform1f(u.Th,words.th);const c=lin(q.colors[1]),l=Math.max(.05,...c);gl.uniform3fv(u.Tn,c.map(v=>v/l*.8+.12));
 gl.drawArrays(gl.TRIANGLES,0,3);if(ready&&!sec.classList.contains('on'))sec.classList.add('on')}
/* drag sideways, or move the mouse, to move the sun */
let px=0;sec.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){px=e.clientX;drag=1}},{passive:true});sec.addEventListener('pointermove',e=>{if(calm)return;if(e.pointerType==='mouse'){drag=1;gx=-(e.clientX/W-.5)*1.5;gy=-.8-cl(e.offsetY/H)*.7;return}if(!drag)return;gx=cl(gx+(e.clientX-px)/W*2.2,-1.1,1.1);px=e.clientX},{passive:true});for(const n of['pointerup','pointercancel','pointerleave'])sec.addEventListener(n,()=>{drag=0});
new IntersectionObserver(e=>{seen=e[0].isIntersecting;last=performance.now()}).observe(sec);cv.addEventListener('webglcontextlost',plain);
new ResizeObserver(()=>{layout();size(dpr)}).observe(sec);layout();lv=Math.max(0,LV.findLastIndex(v=>v<=(wide?1:1.5)));size(LV[lv]);requestAnimationFrame(frame);
setTimeout(()=>items.forEach(tex),1800);
if(location.hash==='#still'){gx=sx=REST[0];gy=sy=REST[1]}
})}
