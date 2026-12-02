import{mkdirSync as a,readdirSync as b,readFileSync as c,writeFileSync as d}from'node:fs';
const{MAKEFUN_INPUT_DIR:IN='/input',MAKEFUN_OUTPUT_DIR:OUT='/output'}=process.env;
const[QV,QD,QR,QN,QB,QU,QC]=['#VALUE!','#DIV/0!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(s=>({e:s}));
const eQ=v=>v&&v.e;
const nQ=v=>typeof v==='number',sQ=v=>typeof v==='string',bQ=v=>typeof v==='boolean';
const RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const xy=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function pf(src){
const ts=[];let m,i=0;RX.lastIndex=0;
while(RX.lastIndex<src.length&&(m=RX.exec(src)))ts.push(m);
const pr={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5},rf=[];
const xp=p=>{
let a;const nd=ts[i];
if('+-'.includes(nd[5])){i++;a=['n',nd[5],xp(6)];}
else if(nd[5]==='('){i++;a=xp(0);i++;}
else if(nd[1]){i++;a=['l',+nd[1]];}
else if(nd[2]){i++;a=['l',nd[2].slice(1,-1).replaceAll('""','"')];}
else if(nd[3]){i++;const z=nd[3].replaceAll('$','').split(':').map(xy),u=z[0],w=z[1]||u;a=['g',[Math.min(u[0],w[0]),Math.min(u[1],w[1]),Math.max(u[0],w[0]),Math.max(u[1],w[1])],z[1]===undefined];rf.push(a);}
else if(nd[4]){i++;const w=nd[4].toUpperCase(),ar=[];if(ts[i]&&ts[i][5]==='('){for(i++;ts[i][5]!==')';ts[i][5]===','&&i++)ar.push(xp(0));i++;a=['f',w,ar];}else a=w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['m',w];}
while(ts[i]&&ts[i][5]==='%'){i++;a=['p',a];}
while(ts[i]&&pr[ts[i][5]]>=p){const o=ts[i++][5];a=['b',o,a,xp(pr[o]+1)];}
return a;
};
const t=xp(0);return t.rf=rf,t;
}
const dy=(y,m,d)=>new Date(0).setUTCFullYear(y,m-1,d)/864e5+25569;
const cv=s=>new Date((s-25569)*864e5).toISOString().slice(0,10).split('-').map(Number);
function wb(text){
const gd=[],od=[];
for(const[,ref,s]of text.matchAll(/([A-Z]\d+)\t([^\n]*)/g)){
const[c,r]=xy(ref),x={c,r,ref};
if(s[0]==='='){x.ast=pf(s.slice(1));od.push(x);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
gd[r*32+c]=x;
}
const fm=gd.filter(x=>x.ast);
for(const f of fm){
const out=new Set();
for(const n of f.ast.rf){
const q=n[1];
if(n[2]){const g=gd[q[1]*32+q[0]];if(g&&g.ast)out.add(g);}
else for(const g of fm)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])out.add(g);
}
f.dp=out;
}
const rc=(s,t)=>{
const q=new Set([s]);
for(const x of q)for(const w of x.dp)if(w===t)return true;else q.add(w);
return false;
};
for(const f of fm)if(rc(f,f))f.cc=1;
const gv=(c,r)=>{
const x=gd[r*32+c];
if(!x)return null;
if(!x.ast)return x.v;
if(x.cc)return QC;
if(x.v===undefined&&(x.v=ev(x.ast))===null)x.v=0;
return x.v;
};
const NP=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const tn=v=>{
if(nQ(v)||eQ(v))return v;
if(v===null)return 0;
if(bQ(v))return v?1:0;
const m=NP.exec(v);
return m===null?QV:m[2]==='%'?Number(m[1])/100:Number(m[1]);
};
const tt=v=>{
if(sQ(v)||eQ(v))return v;
if(v===null)return'';
if(bQ(v))return v?'TRUE':'FALSE';
return v===0?'0':''+Number(v.toPrecision(15));
};
const tb=v=>{
if(bQ(v)||eQ(v))return v;
if(v===null)return false;
if(nQ(v))return v!==0;
const u=v.toUpperCase();
return u==='TRUE'?true:u==='FALSE'?false:QV;
};
const rk=v=>nQ(v)?0:sQ(v)?1:2;
const cp=(a,b)=>{
if(a===null)a=nQ(b)?0:sQ(b)?'':false;
if(b===null)b=nQ(a)?0:sQ(a)?'':false;
const ka=nQ(a)?[0,a]:sQ(a)?[1,a.toLowerCase()]:[2,+a],kb=nQ(b)?[0,b]:sQ(b)?[1,b.toLowerCase()]:[2,+b];
return ka[0]-kb[0]||(ka[1]<kb[1]?-1:ka[1]>kb[1]|0);
};
const rt=n=>n[0]==='g'?n[1]:null;
const co=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(gv(c,r));return o;};
const nb=a=>{
const o=[];
for(const x of a){
const q=rt(x);
if(q===null){const v=tn(ev(x));if(eQ(v))return v;o.push(v);}
else for(const v of co(q)){if(eQ(v))return v;if(nQ(v))o.push(v);}
}
return o;
};
const lk=(v,l,t)=>{
for(var k=0,f=-1;k<l.length;k++){
const x=l[k];
if(x===null||eQ(x)||rk(x)!==rk(v))continue;
const o=cp(x,v);
if(t===0){if(o===0)return k;}
else if(t===1?o<=0:o>=0)f=k;
else break;
}
return f;
};
const wh=v=>eQ(v)?v:Math.trunc(v);
const ct=(a,lo,hi)=>a.length>=lo&&a.length<=hi;
const fn=x=>Number.isFinite(x)?x:QU;
const ag=(a,f)=>{const x=nb(a);return eQ(x)?x:f(x);};
const zi=(a,i)=>wh(tn(ev(a[i])));
const cm={'=':o=>o===0,'<>':o=>o!==0,'<':o=>o<0,'>':o=>o>0,'<=':o=>o<=0,'>=':o=>o>=0};
const sd=(a,left)=>{
if(!ct(a,1,2))return QV;
const t=tt(ev(a[0]));
if(eQ(t))return t;
const n=a.length===2?zi(a,1):1;
if(eQ(n))return n;
if(n<0)return QV;
return left?t.slice(0,n):n===0?'':t.slice(-n);
};
const pt=(a,k)=>{
if(!ct(a,1,1))return QV;
let n=tn(ev(a[0]));
if(eQ(n))return n;
if((n=Math.floor(n))<61||n>2958465)return QU;
return cv(n)[k];
};
const fnc={
SUM:a=>ag(a,x=>fn(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>ag(a,x=>x.length?fn(x.reduce((s,v)=>s+v,0)/x.length):QD),
MIN:a=>ag(a,x=>x.length?Math.min(...x):0),
MAX:a=>ag(a,x=>x.length?Math.max(...x):0),
COUNT:a=>a.reduce((n,x)=>{const q=rt(x);if(q!==null)return n+co(q).filter(nQ).length;const v=ev(x);return n+(nQ(v)||bQ(v)||(sQ(v)&&!eQ(tn(v)))?1:0);},0),
IF:a=>{if(!ct(a,2,3))return QV;const c=tb(ev(a[0]));return eQ(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{
if(!ct(a,3,4))return QV;
const v=ev(a[0]);
if(eQ(v))return v;
if(v===null)return QB;
const q=rt(a[1]);
if(q===null)return QV;
const col=zi(a,2);
if(eQ(col))return col;
const ap=a.length<4||tb(ev(a[3]));
if(eQ(ap))return ap;
if(col<1)return QV;
if(col>q[2]-q[0]+1)return QR;
const k=lk(v,co([q[0],q[1],q[0],q[3]]),ap?1:0);
if(k<0)return QB;
return gv(q[0]+col-1,q[1]+k);
},
INDEX:a=>{
if(!ct(a,2,3))return QV;
const q=rt(a[0]);
if(q===null)return QV;
let row=zi(a,1),col=1;
if(eQ(row))return row;
if(a.length===3){col=zi(a,2);if(eQ(col))return col;}
else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1;}
if(row<1||col<1)return QV;
if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return QR;
return gv(q[0]+col-1,q[1]+row-1);
},
MATCH:a=>{
if(!ct(a,2,3))return QV;
const v=ev(a[0]);
if(eQ(v))return v;
if(v===null)return QB;
const q=rt(a[1]);
if(q===null)return QV;
let t=a.length===3?zi(a,2):1;
if(eQ(t))return t;
if(q[1]!==q[3]&&q[0]!==q[2])return QB;
const k=lk(v,co(q),Math.sign(t));
return k<0?QB:k+1;
},
CONCAT:a=>{let s='';for(const x of a){const q=rt(x);for(const v of q!==null?co(q):[ev(x)]){const t=tt(v);if(eQ(t))return t;s+=t;}}return s;},
LEFT:a=>sd(a,true),
RIGHT:a=>sd(a,false),
LEN:a=>{if(!ct(a,1,1))return QV;const t=tt(ev(a[0]));return eQ(t)?t:t.length;},
DATE:a=>{
if(!ct(a,3,3))return QV;
const y=zi(a,0),m=zi(a,1),d=zi(a,2);
if(eQ(y))return y;
if(eQ(m))return m;
if(eQ(d))return d;
if(y<1900||y>9999)return QU;
const mo=y*12+(m-1),yy=Math.floor(mo/12),s=dy(yy,mo-yy*12+1,1)+d-1;
if(s!==s||s<61||s>2958465)return QU;
return s;
},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2),
};
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?gv(n[1][0],n[1][1]):QV;
if(k==='m')return QN;
if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=tn(v);return eQ(x)?x:-x||0;}
if(k==='p'){const x=tn(ev(n[1]));return eQ(x)?x:x/100;}
if(k==='f')return(fnc[n[1]]||(_=>QN))(n[2]);
return bn(n[1],ev(n[2]),ev(n[3]));
}
function bn(op,a,b){
const c=cm[op];
if(c){if(eQ(a))return a;if(eQ(b))return b;return c(cp(a,b));}
if(op==='&'){const s=tt(a);if(eQ(s))return s;const t=tt(b);return eQ(t)?t:s+t;}
const x=tn(a);if(eQ(x))return x;
const y=tn(b);if(eQ(y))return y;
if(op==='+')return fn(x+y);
if(op==='-')return fn(x-y);
if(op==='*')return fn(x*y);
if(op==='/')return y===0?QD:fn(x/y);
if(x===0&&y===0)return QU;
if(x===0&&y<0)return QD;
const p=Math.pow(x,y);
return p!==p?QU:fn(p);
}
const fv=v=>eQ(v)?v.e:bQ(v)?(v?'TRUE':'FALSE'):sQ(v)?JSON.stringify(v):''+(v===0?0:v);
return od.map(x=>x.ref+'\t'+fv(gv(x.c,x.r))+'\n').join('');
}
b(IN).map(id=>{
a(`${OUT}/${id}`,{recursive:true});
d(`${OUT}/${id}/values.txt`,wb(c(`${IN}/${id}/workbook.txt`,'utf8')));
});
