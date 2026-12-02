import fs from'node:fs';
const V={e:'#VALUE!'},D={e:'#DIV/0!'},R={e:'#REF!'},N={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'};
const isE=v=>v&&typeof v=='object'&&typeof v.e=='string',fin=x=>Number.isFinite(x)?x:U;
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function tk(s){const o=[];let a=0;while(a<s.length){if(!s.slice(a).trim())break;TR.lastIndex=a;const m=TR.exec(s);a=TR.lastIndex;let k=1;while(m[k]==null)k++;const v=m[k];o.push([['n','s','r','w','o'][k-1],k==1?+v:k==2?v.slice(1,-1).replaceAll('""','"'):k==3?v.replaceAll('$',''):k==4?v.toUpperCase():v]);}return o;}
const cc=s=>({c:s.charCodeAt(0)-64,r:+s.slice(1)});
function ps(s){const t=tk(s);let i=0;
const O=v=>t[i]?.[0]=='o'&&t[i][1]==v;
const bn=(n,o)=>()=>{let a=n();while(t[i]?.[0]=='o'&&o.includes(t[i][1])){a={k:'b',op:t[i++][1],a,b:n()};}return a;};
const pr=()=>{const x=t[i++];
if(x[0]=='n'||x[0]=='s')return{k:'l',v:x[1]};
if(x[0]=='r'){const p=x[1].split(':');if(p.length==1)return{k:'f',...cc(p[0])};const a=cc(p[0]),b=cc(p[1]);return{k:'g',c1:Math.min(a.c,b.c),r1:Math.min(a.r,b.r),c2:Math.max(a.c,b.c),r2:Math.max(a.r,b.r)};}
if(x[0]=='w'){if(O('(')){i++;const a=[];if(!O(')')){a.push(cp());while(O(',')){i++;a.push(cp());}}i++;return{k:'c',n:x[1],a};}if(x[1]=='TRUE'||x[1]=='FALSE')return{k:'l',v:x[1]=='TRUE'};return{k:'d'};}
if(x[1]=='('){const e=cp();i++;return e;}throw Error();};
const un=()=>{let a=O('-')||O('+')?{k:'u',op:t[i++][1],a:un()}:pr();while(O('%')){i++;a={k:'p',a};}return a;};
const cp=bn(bn(bn(bn(bn(un,'^'),'*/'),'+-'),'&'),'=<><><=>=');
const r=cp();return r;}
function cf(s){return s[0]=="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);}
function sh(cs){const at=new Map();
for(const c of cs){const s=c.content,f=s[0]=='=';at.set(c.r*32+c.c,{...c,f,ast:f?ps(s.slice(1)):null,val:f?void 0:cf(s)});}
const fs=[...at.values()].filter(x=>x.f),dp=new Map();
for(const f of fs){const o=new Set();for(const t of tk(f.content.slice(1))){if(t[0]!='r')continue;const p=t[1].split(':'),a=cc(p[0]),b=cc(p[1]||p[0]);for(let r=Math.min(a.r,b.r);r<=Math.max(a.r,b.r);r++)for(let c=Math.min(a.c,b.c);c<=Math.max(a.c,b.c);c++){const g=at.get(r*32+c);if(g&&g.f)o.add(g);}}dp.set(f,o);}
const ci=new Set(fs.filter(f=>{const s=new Set([f]),q=[f];while(q.length){const v=q.pop();for(const w of dp.get(v)){if(w==f)return true;if(!s.has(w)){s.add(w);q.push(w);}}}return false;}));
const vl=(c,r)=>{const x=at.get(r*32+c);if(!x)return null;if(!x.f)return x.val;if(ci.has(x))return C;x.val??=rs(ev(x.ast));return x.val;};
const rs=v=>v==null?0:v;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const tN=v=>typeof v=='number'?v:v==null?0:isE(v)?v:typeof v=='boolean'?(v?1:0):(m=>m?m[2]=='%'?+m[1]/100:+m[1]:V)(NT.exec(v));
const tT=v=>typeof v=='string'?v:v==null?'':isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):v.toPrecision(15)*1+'';
const tB=v=>typeof v=='boolean'?v:isE(v)?v:v==null?false:typeof v=='number'?v!=0:(u=>u=='TRUE'?true:u=='FALSE'?false:V)(v.toUpperCase());
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const bl=(v,t)=>v==null?(typeof t=='number'?0:typeof t=='string'?'':false):v;
const od=(a,b)=>{a=bl(a,b);b=bl(b,a);const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
const rc=n=>n.k=='g'?n:n.k=='f'?{c1:n.c,r1:n.r,c2:n.c,r2:n.r}:null;
const cO=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(vl(c,r));return o;};
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||v==null||isE(x)||isE(v)||rk(x)!=rk(v))continue;const o=od(x,v);if(t==0?o==0:t==1?o<=0:o>=0){if(t==0)return k;f=k;}else if(t)break;}return f;};
const wh=v=>isE(v)?v:Math.trunc(v),cn=(a,l,h=l+1)=>a.length>=l&&a.length<=h,gn=a=>wh(tN(ev(a)));
const EP=Date.UTC(1899,11,30);
const dt=(y,m,d)=>{const s=(Date.UTC(y,m-1,d)-EP)/864e5;return s>=61&&s<=2958465?s:U;};
function pt(a,k){if(!cn(a,1,1))return V;let n=tN(ev(a[0]));if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];}
function sd(a,l){if(!cn(a,1))return V;const t=tT(ev(a[0]));if(isE(t))return t;const n=a.length==2?gn(a[1]):1;if(isE(n))return n;if(n<0)return V;return l?t.slice(0,n):n?t.slice(-n):'';}
const ag=(a,f)=>{const o=[];for(const x of a){const q=rc(x);if(!q){const v=tN(ev(x));if(isE(v))return v;o.push(v);continue;}for(const v of cO(q)){if(isE(v))return v;if(typeof v=='number')o.push(v);}}return f(o);};
const F={
SUM:a=>ag(a,x=>fin(x.reduce((p,v)=>p+v,0))),
AVERAGE:a=>ag(a,x=>x.length?fin(x.reduce((p,v)=>p+v,0)/x.length):D),
MIN:a=>ag(a,x=>x.length?Math.min(...x):0),
MAX:a=>ag(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of cO(q))if(typeof v=='number')n++;continue;}const v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&NT.test(v)))n++;}return n;},
IF:a=>{if(!cn(a,2))return V;const c=tB(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length==3?ev(a[2]):false;},
VLOOKUP:a=>{if(!cn(a,3))return V;const v=ev(a[0]);if(isE(v))return v;if(v==null)return A;const q=rc(a[1]);if(!q)return V;const c=gn(a[2]);if(isE(c))return c;const p=a.length==4?tB(ev(a[3])):true;if(isE(p))return p;if(c<1)return V;if(c>q.c2-q.c1+1)return R;const k=lk(v,cO({c1:q.c1,r1:q.r1,c2:q.c1,r2:q.r2}),p?1:0);return k<0?A:vl(q.c1+c-1,q.r1+k);},
INDEX:a=>{const q=cn(a,2)&&rc(a[0]);if(!q)return V;let r=gn(a[1]);if(isE(r))return r;let c=1;if(a.length==3){c=gn(a[2]);if(isE(c))return c;}else if(q.r1==q.r2&&q.c2>q.c1){c=r;r=1;}if(r<1||c<1)return V;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return R;return vl(q.c1+c-1,q.r1+r-1);},
MATCH:a=>{if(!cn(a,2))return V;const v=ev(a[0]);if(isE(v))return v;if(v==null)return A;const q=rc(a[1]);if(!q)return V;let t=1;if(a.length==3){t=gn(a[2]);if(isE(t))return t;t=Math.sign(t);}if(q.r1!=q.r2&&q.c1!=q.c2)return A;const k=lk(v,cO(q),t);return k<0?A:k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?cO(q):[ev(x)]){const t=tT(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
LEN:a=>{if(!cn(a,1,1))return V;const t=tT(ev(a[0]));return isE(t)?t:t.length;},
DATE:a=>{if(!cn(a,3,3))return V;const p=a.map(gn);for(const n of p)if(isE(n))return n;if(p[0]<1900||p[0]>9999)return U;return dt(p[0],p[1],p[2]);},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)};
function ev(n){const k=n.k;
if(k=='l')return n.v;
if(k=='f')return vl(n.c,n.r);
if(k=='g')return V;
if(k=='d')return N;
if(k=='u'){const v=ev(n.a);if(n.op=='+')return v;const x=tN(v);return isE(x)?x:-x;}
if(k=='p'){const x=tN(ev(n.a));return isE(x)?x:x/100;}
if(k=='c'){const f=F[n.n];return f?f(n.a):N;}
return b2(n.op,ev(n.a),ev(n.b));}
function b2(o,a,b){if(o=='&'){const s=tT(a),t=tT(b);return isE(s)?s:isE(t)?t:s+t;}
if('<=>'.includes(o[0])){if(isE(a))return a;if(isE(b))return b;const r=od(a,b);return o=='='?r==0:o=='<>'?r!=0:o=='<'?r<0:o=='>'?r>0:o=='<='?r<=0:r>=0;}
const x=tN(a);if(isE(x))return x;const y=tN(b);if(isE(y))return y;
if(o=='/')return y==0?D:fin(x/y);
if(o=='^'){if(x==0&&y==0)return U;if(x==0&&y<0)return D;const p=Math.pow(x,y);return Number.isNaN(p)?U:fin(p);}
return fin(o=='+'?x+y:o=='-'?x-y:x*y);}
return vl;}
const pw=t=>t.split('\n').filter(l=>l).map(l=>{const b=l.indexOf('\t'),m=/^([A-Z])([1-9]\d{0,2})$/.exec(l.slice(0,b));if(!m)throw Error();return{ref:m[0],c:m[1].charCodeAt(0)-64,r:+m[2],content:l.slice(b+1)};});
const fm=v=>isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+(v||0);
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of fs.readdirSync(I)){const cs=pw(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')),vl=sh(cs);fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',cs.filter(x=>x.content[0]=='=').map(x=>x.ref+'\t'+fm(vl(x.c,x.r))+'\n').join(''));}
