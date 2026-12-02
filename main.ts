import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const[V,D,R,NA,NB,NU,CC]=['#VALUE!','#DIV/0!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(s=>({e:s}));
const er=v=>v&&v.e;
const iN=v=>typeof v==='number',iS=v=>typeof v==='string',iB=v=>typeof v==='boolean';
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
const ts=[];let m,i=0;TR.lastIndex=0;
while(TR.lastIndex<src.length&&(m=TR.exec(src)))ts.push(m);
const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5},ns=[];
const ex=p=>{
let a;const t=ts[i];
if('+-'.includes(t[5])){i++;a=['n',t[5],ex(6)];}
else if(t[5]==='('){i++;a=ex(0);i++;}
else if(t[1]){i++;a=['l',+t[1]];}
else if(t[2]){i++;a=['l',t[2].slice(1,-1).replaceAll('""','"')];}
else if(t[3]){i++;const z=t[3].replaceAll('$','').split(':').map(at),u=z[0],w=z[1]||u;a=['g',[Math.min(u[0],w[0]),Math.min(u[1],w[1]),Math.max(u[0],w[0]),Math.max(u[1],w[1])],z[1]===undefined];ns.push(a);}
else if(t[4]){i++;const w=t[4].toUpperCase(),ar=[];if(ts[i]&&ts[i][5]==='('){for(i++;ts[i][5]!==')';ts[i][5]===','&&i++)ar.push(ex(0));i++;a=['f',w,ar];}else a=w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['m',w];}
while(ts[i]&&ts[i][5]==='%'){i++;a=['p',a];}
while(ts[i]&&P[ts[i][5]]>=p){const o=ts[i++][5];a=['b',o,a,ex(P[o]+1)];}
return a;
};
const t=ex(0);return t.ns=ns,t;
}
const days=(y,m,d)=>new Date(0).setUTCFullYear(y,m-1,d)/864e5+25569;
const civil=s=>new Date((s-25569)*864e5).toISOString().slice(0,10).split('-').map(Number);
function workbook(text){
const cells=[],order=[];
for(const[,ref,s]of text.matchAll(/([A-Z]\d+)\t([^\n]*)/g)){
const[c,r]=at(ref),x={c,r,ref};
if(s[0]==='='){x.ast=parse(s.slice(1));order.push(x);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells[r*32+c]=x;
}
const forms=cells.filter(x=>x.ast);
for(const f of forms){
const out=new Set();
for(const n of f.ast.ns){
const q=n[1];
if(n[2]){const g=cells[q[1]*32+q[0]];if(g&&g.ast)out.add(g);}
else for(const g of forms)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])out.add(g);
}
f.dp=out;
}
const reach=(s,t)=>{
const q=new Set([s]);
for(const x of q)for(const w of x.dp)if(w===t)return true;else q.add(w);
return false;
};
for(const f of forms)if(reach(f,f))f.cc=1;
const get=(c,r)=>{
const x=cells[r*32+c];
if(!x)return null;
if(!x.ast)return x.v;
if(x.cc)return CC;
if(x.v===undefined&&(x.v=ev(x.ast))===null)x.v=0;
return x.v;
};
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toNum=v=>{
if(iN(v)||er(v))return v;
if(v===null)return 0;
if(iB(v))return v?1:0;
const m=NR.exec(v);
return m===null?V:m[2]==='%'?Number(m[1])/100:Number(m[1]);
};
const toText=v=>{
if(iS(v)||er(v))return v;
if(v===null)return'';
if(iB(v))return v?'TRUE':'FALSE';
return v===0?'0':''+Number(v.toPrecision(15));
};
const toBool=v=>{
if(iB(v)||er(v))return v;
if(v===null)return false;
if(iN(v))return v!==0;
const u=v.toUpperCase();
return u==='TRUE'?true:u==='FALSE'?false:V;
};
const rank=v=>iN(v)?0:iS(v)?1:2;
const ord=(a,b)=>{
if(a===null)a=iN(b)?0:iS(b)?'':false;
if(b===null)b=iN(a)?0:iS(a)?'':false;
const ka=iN(a)?[0,a]:iS(a)?[1,a.toLowerCase()]:[2,+a],kb=iN(b)?[0,b]:iS(b)?[1,b.toLowerCase()]:[2,+b];
return ka[0]-kb[0]||(ka[1]<kb[1]?-1:ka[1]>kb[1]|0);
};
const rectOf=n=>n[0]==='g'?n[1]:null;
const cellsOf=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const numbers=a=>{
const o=[];
for(const x of a){
const q=rectOf(x);
if(q===null){const v=toNum(ev(x));if(er(v))return v;o.push(v);}
else for(const v of cellsOf(q)){if(er(v))return v;if(iN(v))o.push(v);}
}
return o;
};
const lookup=(v,l,t)=>{
for(var k=0,f=-1;k<l.length;k++){
const x=l[k];
if(x===null||er(x)||rank(x)!==rank(v))continue;
const o=ord(x,v);
if(t===0){if(o===0)return k;}
else if(t===1?o<=0:o>=0)f=k;
else break;
}
return f;
};
const whole=v=>er(v)?v:Math.trunc(v);
const cnt=(a,lo,hi)=>a.length>=lo&&a.length<=hi;
const fin=x=>Number.isFinite(x)?x:NU;
const A=(a,f)=>{const x=numbers(a);return er(x)?x:f(x);};
const Z=(a,i)=>whole(toNum(ev(a[i])));
const CM={'=':o=>o===0,'<>':o=>o!==0,'<':o=>o<0,'>':o=>o>0,'<=':o=>o<=0,'>=':o=>o>=0};
const side=(a,left)=>{
if(!cnt(a,1,2))return V;
const t=toText(ev(a[0]));
if(er(t))return t;
const n=a.length===2?Z(a,1):1;
if(er(n))return n;
if(n<0)return V;
return left?t.slice(0,n):n===0?'':t.slice(-n);
};
const part=(a,k)=>{
if(!cnt(a,1,1))return V;
let n=toNum(ev(a[0]));
if(er(n))return n;
if((n=Math.floor(n))<61||n>2958465)return NU;
return civil(n)[k];
};
const F={
SUM:a=>A(a,x=>fin(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>A(a,x=>x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):D),
MIN:a=>A(a,x=>x.length?Math.min(...x):0),
MAX:a=>A(a,x=>x.length?Math.max(...x):0),
COUNT:a=>a.reduce((n,x)=>{const q=rectOf(x);if(q!==null)return n+cellsOf(q).filter(iN).length;const v=ev(x);return n+(iN(v)||iB(v)||(iS(v)&&!er(toNum(v)))?1:0);},0),
IF:a=>{if(!cnt(a,2,3))return V;const c=toBool(ev(a[0]));return er(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{
if(!cnt(a,3,4))return V;
const v=ev(a[0]);
if(er(v))return v;
if(v===null)return NB;
const q=rectOf(a[1]);
if(q===null)return V;
const col=Z(a,2);
if(er(col))return col;
const ap=a.length<4||toBool(ev(a[3]));
if(er(ap))return ap;
if(col<1)return V;
if(col>q[2]-q[0]+1)return R;
const k=lookup(v,cellsOf([q[0],q[1],q[0],q[3]]),ap?1:0);
if(k<0)return NB;
return get(q[0]+col-1,q[1]+k);
},
INDEX:a=>{
if(!cnt(a,2,3))return V;
const q=rectOf(a[0]);
if(q===null)return V;
let row=Z(a,1),col=1;
if(er(row))return row;
if(a.length===3){col=Z(a,2);if(er(col))return col;}
else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1;}
if(row<1||col<1)return V;
if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return R;
return get(q[0]+col-1,q[1]+row-1);
},
MATCH:a=>{
if(!cnt(a,2,3))return V;
const v=ev(a[0]);
if(er(v))return v;
if(v===null)return NB;
const q=rectOf(a[1]);
if(q===null)return V;
let t=a.length===3?Z(a,2):1;
if(er(t))return t;
if(q[1]!==q[3]&&q[0]!==q[2])return NB;
const k=lookup(v,cellsOf(q),Math.sign(t));
return k<0?NB:k+1;
},
CONCAT:a=>{let s='';for(const x of a){const q=rectOf(x);for(const v of q!==null?cellsOf(q):[ev(x)]){const t=toText(v);if(er(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,true),
RIGHT:a=>side(a,false),
LEN:a=>{if(!cnt(a,1,1))return V;const t=toText(ev(a[0]));return er(t)?t:t.length;},
DATE:a=>{
if(!cnt(a,3,3))return V;
const y=Z(a,0),m=Z(a,1),d=Z(a,2);
if(er(y))return y;
if(er(m))return m;
if(er(d))return d;
if(y<1900||y>9999)return NU;
const mo=y*12+(m-1),yy=Math.floor(mo/12),s=days(yy,mo-yy*12+1,1)+d-1;
if(s!==s||s<61||s>2958465)return NU;
return s;
},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1][0],n[1][1]):V;
if(k==='m')return NA;
if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=toNum(v);return er(x)?x:-x||0;}
if(k==='p'){const x=toNum(ev(n[1]));return er(x)?x:x/100;}
if(k==='f')return(F[n[1]]||(_=>NA))(n[2]);
return binary(n[1],ev(n[2]),ev(n[3]));
}
function binary(op,a,b){
const c=CM[op];
if(c){if(er(a))return a;if(er(b))return b;return c(ord(a,b));}
if(op==='&'){const s=toText(a);if(er(s))return s;const t=toText(b);return er(t)?t:s+t;}
const x=toNum(a);if(er(x))return x;
const y=toNum(b);if(er(y))return y;
if(op==='+')return fin(x+y);
if(op==='-')return fin(x-y);
if(op==='*')return fin(x*y);
if(op==='/')return y===0?D:fin(x/y);
if(x===0&&y===0)return NU;
if(x===0&&y<0)return D;
const p=Math.pow(x,y);
return p!==p?NU:fin(p);
}
const fmt=v=>er(v)?v.e:iB(v)?(v?'TRUE':'FALSE'):iS(v)?JSON.stringify(v):''+(v===0?0:v);
return order.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
readdirSync(I).map(id=>{
mkdirSync(`${O}/${id}`,{recursive:true});
writeFileSync(`${O}/${id}/values.txt`,workbook(readFileSync(`${I}/${id}/workbook.txt`,'utf8')));
});
