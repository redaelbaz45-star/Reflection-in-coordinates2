(() => {
const canvas=document.getElementById('board'),ctx=canvas.getContext('2d');
const W=canvas.width,H=canvas.height,origin={x:W/2,y:H/2};let scale=35;
let currentShape={type:'point',data:null},obliqueLine=null,showReflection=false;
const px=()=>document.getElementById('px'),py=()=>document.getElementById('py'),
sx1=()=>document.getElementById('sx1'),sy1=()=>document.getElementById('sy1'),
sx2=()=>document.getElementById('sx2'),sy2=()=>document.getElementById('sy2'),
polyCount=()=>document.getElementById('polyCount'),polyPointsDiv=()=>document.getElementById('polyPoints'),
lineEqInput=()=>document.getElementById('lineEq'),objectType=()=>document.getElementById('objectType');
function toPix(p){return{x:origin.x+p.x*scale,y:origin.y-p.y*scale}}
function drawAxes(){
 ctx.clearRect(0,0,W,H);ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);
 ctx.strokeStyle="#4b5563";ctx.beginPath();ctx.moveTo(0,origin.y);ctx.lineTo(W,origin.y);ctx.stroke();
 ctx.beginPath();ctx.moveTo(origin.x,0);ctx.lineTo(origin.x,H);ctx.stroke();
 ctx.strokeStyle="#081018";for(let i=-W/scale;i<=W/scale;i++){let x=origin.x+i*scale;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
 for(let j=-H/scale;j<=H/scale;j++){let y=origin.y+j*scale;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
 ctx.fillStyle="#cbd5e1";ctx.font="11px Tahoma";ctx.textAlign="center";for(let x=-10;x<=10;x++){let p=toPix({x,y:0});ctx.fillText(x,p.x,origin.y+4);}
 ctx.textAlign="right";ctx.textBaseline="middle";for(let y=-8;y<=8;y++){let p=toPix({x:0,y});if(y!==0)ctx.fillText(y,origin.x-6,p.y);}
 ctx.fillStyle="#6ee7b7";ctx.beginPath();ctx.arc(origin.x,origin.y,4,0,Math.PI*2);ctx.fill();
}
function drawLine(a,b,c,col="#fb923c"){let p1=toPix({x:-100,y:(a*100-c)/b}),p2=toPix({x:100,y:(-a*100-c)/b});
ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();}
function reflect(pt,line){let{a,b,c}=line;let d=(a*pt.x+b*pt.y+c)/(a*a+b*b);return{x:pt.x-2*a*d,y:pt.y-2*b*d}}
function parseLine(str){if(!str)return null;str=str.replace(/\s+/g,'').toLowerCase();const re=/^y=([+-]?\d*\.?\d*)x([+-]\d*\.?\d*)?$/;let m=str.match(re);
if(m){let slope=parseFloat(m[1]);if(isNaN(slope))slope=(m[1]==='-'?-1:1);let b=(m[2]?parseFloat(m[2]):0);return{a:slope,b:-1,c:b}}
let p=str.split('=');if(p.length===2&&p[1]==='0'){let left=p[0].replace(/-/g,'+-').split('+').filter(Boolean);let A=0,B=0,C=0;
for(let t of left){if(t.includes('x'))A+=parseFloat(t.replace('x','')||1);else if(t.includes('y'))B+=parseFloat(t.replace('y','')||1);else C+=parseFloat(t);}
return{a:A,b:B,c:C}}return null;}
function drawPoint(p,col="#6ee7b7"){let px=toPix(p);ctx.fillStyle=col;ctx.beginPath();ctx.arc(px.x,px.y,4,0,2*Math.PI);ctx.fill();}
function drawSegment(p1,p2,col="#6ee7b7"){ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(toPix(p1).x,toPix(p1).y);ctx.lineTo(toPix(p2).x,toPix(p2).y);ctx.stroke();}
function drawPolygon(pts,col="#6ee7b7"){ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(toPix(pts[0]).x,toPix(pts[0]).y);
for(let i=1;i<pts.length;i++)ctx.lineTo(toPix(pts[i]).x,toPix(pts[i]).y);ctx.closePath();ctx.stroke();}
function readInputs(){let t=objectType().value;currentShape.type=t;
if(t==='point'){currentShape.data={x:parseFloat(px().value)||0,y:parseFloat(py().value)||0}}
if(t==='segment'){currentShape.data={p1:{x:+sx1().value||0,y:+sy1().value||0},p2:{x:+sx2().value||1,y:+sy2().value||0}}}
if(t==='polygon'){let cnt=Math.max(3,Math.min(12,parseInt(polyCount().value)||3)),pts=[];
for(let i=0;i<cnt;i++){pts.push({x:+document.getElementById('poly_x_'+i).value||0,y:+document.getElementById('poly_y_'+i).value||0})}
currentShape.data=pts;}
obliqueLine=parseLine(lineEqInput().value);}
function render(){drawAxes();drawLine(1,-1,0,"#60a5fa");drawLine(1,1,0,"#7c3aed");
if(obliqueLine)drawLine(obliqueLine.a,obliqueLine.b,obliqueLine.c,"#fb923c");
if(currentShape.type==='point')drawPoint(currentShape.data);
if(currentShape.type==='segment'){drawSegment(currentShape.data.p1,currentShape.data.p2);drawPoint(currentShape.data.p1);drawPoint(currentShape.data.p2);}
if(currentShape.type==='polygon'){drawPolygon(currentShape.data);currentShape.data.forEach(p=>drawPoint(p));}
if(showReflection&&obliqueLine){if(currentShape.type==='point')drawPoint(reflect(currentShape.data,obliqueLine),"#fca5a5");
if(currentShape.type==='segment'){let r1=reflect(currentShape.data.p1,obliqueLine),r2=reflect(currentShape.data.p2,obliqueLine);
drawSegment(r1,r2,"#fca5a5");drawPoint(r1,"#fca5a5");drawPoint(r2,"#fca5a5");}
if(currentShape.type==='polygon'){let r=currentShape.data.map(p=>reflect(p,obliqueLine));drawPolygon(r,"#fca5a5");r.forEach(p=>drawPoint(p,"#fca5a5"));}}
}
function buildPolyInputs(){let cnt=Math.max(3,Math.min(12,parseInt(polyCount().value)||3)),div=polyPointsDiv();div.innerHTML='';
for(let i=0;i<cnt;i++){let el=document.createElement('div');el.innerHTML=`<label>نقطة ${i+1}: </label><input type="number" id="poly_x_${i}" placeholder="x${i+1}" />
<input type="number" id="poly_y_${i}" placeholder="y${i+1}" />`;div.appendChild(el);}
if(cnt===3){document.getElementById('poly_x_0').value=-1;document.getElementById('poly_y_0').value=-1;
document.getElementById('poly_x_1').value=1;document.getElementById('poly_y_1').value=-1;
document.getElementById('poly_x_2').value=0;document.getElementById('poly_y_2').value=1;}
}
document.getElementById('makePolyInputs').onclick=e=>{e.preventDefault();buildPolyInputs();}
document.getElementById('drawBtn').onclick=e=>{e.preventDefault();showReflection=false;readInputs();render();}
document.getElementById('showReflectBtn').onclick=e=>{e.preventDefault();readInputs();showReflection=true;render();}
document.getElementById('clearBtn').onclick=e=>{e.preventDefault();ctx.clearRect(0,0,W,H);drawAxes();drawLine(1,-1,0,"#60a5fa");drawLine(1,1,0,"#7c3aed");
showReflection=false;document.querySelectorAll('input').forEach(i=>i.value='');obliqueLine=null;}
objectType().addEventListener('change',()=>{let t=objectType().value;
document.getElementById('pointInputs').classList.toggle('hidden',t!=='point');
document.getElementById('segmentInputs').classList.toggle('hidden',t!=='segment');
document.getElementById('polygonInputs').classList.toggle('hidden',t!=='polygon');});
buildPolyInputs();drawAxes();render();
})();