'use strict';
const byId=id=>document.getElementById(id);
const controls=['rotation','delay','resonance','frequency','noise','polarity','shot'];
const shots=Array.from({length:8},(_,i)=>i*Math.PI/4);
const curveColors=['#126681','#ad4d2e','#247a63','#774897'];
for(const [i,angle] of shots.entries())byId('shot').add(new Option(Math.round(angle*180/Math.PI)+'°',i));
const dot=(a,b)=>a.reduce((sum,value,i)=>sum+value*(b[i]??0),0);
const wave=(ms,hz)=>{
    const a=(Math.PI*hz*ms/1000)**2;
    return (1-2*a)*Math.exp(-a);
};
function experiment(){
    const [rotation,lag,resonance,frequency,noise]=controls.slice(0,5).map(id=>byId(id).valueAsNumber);
    for(const [id,value,unit] of [['rotation',rotation,'°'],['delay',lag,' ms'],['resonance',resonance,' Hz'],['frequency',frequency,' Hz'],['noise',noise,'%']]){
        byId(id+'-value').textContent=value+unit;
    }
    const reversed=byId('polarity').checked?-1:1;
    const time=Array.from({length:161},(_,i)=>i-80);
    const angleError=rotation*Math.PI/180;
    const r=frequency/resonance;
    const contact=Math.hypot(1,.58*r)/Math.hypot(1-r*r,.58*r);
    let state=731;
    const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
    const perturb=()=>Math.sqrt(12)*(random()-.5)*noise/100;
    const gathers=shots.map(angle=>{
        const signal=time.map(t=>wave(t,frequency));
        const x=Math.cos(angle+angleError),y=Math.sin(angle+angleError);
        return [
            signal.map(value=>value+perturb()),
            time.map(t=>reversed*contact*wave(t-lag,frequency)+perturb()),
            signal.map(value=>.65*x*value+perturb()),
            signal.map(value=>.65*y*value+perturb())
        ];
    });
    let cross=0, inline=0;
    for(const [i,[p,,x,y]] of gathers.entries()){
        const a=shots[i], px=dot(p,x),py=dot(p,y);
        inline+=px*Math.cos(a)+py*Math.sin(a);
        cross+=py*Math.cos(a)-px*Math.sin(a);
    }
    const heading=Math.atan2(cross,inline)*180/Math.PI;
    let best={lag:0,r:0,gain:0};
    for(let trial=-16;trial<=16;trial++){
        let pz=0,pp=0,zz=0;
        for(const [p,z] of gathers)for(let k=16;k<time.length-16;k++){
            pz+=p[k]*z[k+trial];
            pp+=p[k]**2;
            zz+=z[k+trial]**2;
        }
        const r=pz/Math.sqrt(pp*zz);
        if(Math.abs(r)>Math.abs(best.r))best={lag:trial,r,gain:pz/pp};
    }
    const table=byId('diagnostics');
    table.replaceChildren();
    for(const [label,value,flag] of [
        ['Horizontal orientation error',heading.toFixed(1)+'°',Math.abs(heading)>5?'Review':'Within 5°'],
        ['Z lag relative to pressure',best.lag+' ms',Math.abs(best.lag)>1?'Review':'Within 1 ms'],
        ['Lag-corrected P–Z correlation',best.r.toFixed(3),best.r<0?'Polarity reversal':'Positive polarity'],
        ['Absolute Z/P gain',Math.abs(best.gain).toFixed(2),Math.abs(Math.abs(best.gain)-1)>.2?'Review coupling or calibration':'Within 20% of unity']
    ]){
        const row=table.insertRow();
        for(const item of [label,value,flag])row.insertCell().textContent=item;
    }
    draw(gathers[byId('shot').value],time);
}
function draw(traces,time){
    const canvas=byId('waveforms'), box=canvas.getBoundingClientRect();
    const ratio=window.devicePixelRatio||1;
    canvas.width=box.width*ratio;
    canvas.height=box.height*ratio;
    const ctx=canvas.getContext('2d');
    ctx.scale(ratio,ratio);
    const left=38,right=box.width-12;
    const gap=(box.height-26)/4;
    const amplitude=Math.max(1,...traces.flatMap(trace=>trace.map(Math.abs)));
    const x=i=>left+i*(right-left)/(time.length-1);
    ctx.font='12px system-ui';
    for(const [j,trace] of traces.entries()){
        const y=(j+.5)*gap;
        ctx.strokeStyle='#d9e5ec';
        ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();
        ctx.fillStyle=curveColors[j];
        ctx.fillText(['P','Z','X','Y'][j],8,y+4);
        ctx.strokeStyle=curveColors[j];
        ctx.lineWidth=1.5;
        ctx.beginPath();
        trace.forEach((value,i)=>{const h=y-value*gap*.44/amplitude;i?ctx.lineTo(x(i),h):ctx.moveTo(x(i),h);});
        ctx.stroke();
    }
    ctx.fillStyle='#425f72';
    ctx.textAlign='center';
    for(const i of [0,40,80,120,160])ctx.fillText(String(time[i]),x(i),box.height-7);
}
for(const id of controls)byId(id).addEventListener('input',experiment);
window.addEventListener('resize',experiment);
experiment();
