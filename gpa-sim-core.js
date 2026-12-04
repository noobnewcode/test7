import {courseStats,validateTable} from './gpa-core.js';
const EPS=1e-8;
const validNumber=(v,min,max)=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max;
const validCredit=v=>validNumber(v,0.000001,400);
const validGrade=v=>validNumber(v,0,4);
export function scopedRows(rows,{scope='all',year='',term=''}={}){return (rows||[]).filter(r=>r&&((scope==='all'||scope==='graduation')?r.cumulative!==false:(r.year||'')===year&&(scope==='year'||(r.term||'')===term)));}
export function gradeChoices(table){return validateTable(table)?table.map(r=>({label:r.letter,value:r.points})):[];}
export function baseFromRows(rows){const x=courseStats(rows);return {points:x.points,credits:x.credits};}
export function aggregateBase(gpa,credits){return validGrade(gpa)&&validNumber(credits,0,4000)?{points:Number(gpa)*Number(credits),credits:Number(credits)}:null;}
function validBase(b){return b&&validNumber(b.credits,0,100000)&&validNumber(b.points,0,4*Number(b.credits)+EPS);}
function validCourses(rows){return Array.isArray(rows)&&rows.every(r=>r&&validCredit(r.credits));}
const result=(points,credits)=>({points,credits,gpa:credits>0?points/credits:null});
export function project(base,courses,grade){if(!validBase(base)||!validCourses(courses)||!validGrade(grade))return null;return result(Number(base.points)+courses.reduce((s,r)=>s+Number(r.credits)*Number(grade),0),Number(base.credits)+courses.reduce((s,r)=>s+Number(r.credits),0));}
export function projectMixed(base,courses){if(!validBase(base)||!validCourses(courses)||!courses.every(r=>validGrade(r.grade)))return null;return result(Number(base.points)+courses.reduce((s,r)=>s+Number(r.credits)*Number(r.grade),0),Number(base.credits)+courses.reduce((s,r)=>s+Number(r.credits),0));}
// All remaining courses start at low. For equal cost per course, sorting by point gain gives an exact minimum count.
export function minUpgrades(base,courses,target,low,high){if(!validGrade(target)||!validGrade(low)||!validGrade(high)||Number(high)<Number(low))return null;const start=project(base,courses,low);if(!start||!start.credits)return null;const sorted=courses.map((r,i)=>({...r,index:i,gain:Number(r.credits)*(Number(high)-Number(low))})).sort((a,b)=>b.gain-a.gain||a.index-b.index);const need=Number(target)*start.credits-start.points;let gain=0;const chosen=[];for(const r of sorted){if(gain+EPS>=need)break;if(r.gain<=EPS)break;chosen.push(r);gain+=r.gain;}const final=result(start.points+gain,start.credits);return {...final,possible:gain+EPS>=need,count:gain+EPS>=need?chosen.length:null,chosen,baseline:start.gpa,maximum:project(base,courses,high).gpa};}
// Each retake has equal cost (one course). With policy 'both', compare margin vs target, not raw gain.
export function minRetakes(base,courses,target,newGrade,policy='replace'){if(!validBase(base)||!validCourses(courses)||!courses.every(r=>validGrade(r.grade))||!validGrade(target)||!validGrade(newGrade)||!['replace','best','both'].includes(policy)||Number(base.credits)<=0)return null;const t=Number(target),g=Number(newGrade);let points=Number(base.points),credits=Number(base.credits);const candidates=courses.map((r,i)=>{const n=Number(r.credits),old=Number(r.grade),dp=policy==='both'?n*g:n*(policy==='best'?Math.max(0,g-old):g-old),dc=policy==='both'?n:0;return {...r,index:i,dp,dc,gain:dp-t*dc}}).filter(r=>r.gain>EPS).sort((a,b)=>b.gain-a.gain||a.index-b.index);const chosen=[];for(const r of candidates){if(points+EPS>=t*credits)break;points+=r.dp;credits+=r.dc;chosen.push(r);}const possible=points+EPS>=t*credits;return {...result(points,credits),possible,count:possible?chosen.length:null,chosen};}

// Credit budget is the total future GPA-bearing credits, including listed courses.
// A blank budget means a partial forecast; never infer it from earned credits.
export function futureBudget(courses,total){
 if(!validCourses(courses))return null;
 const listed=courses.reduce((n,r)=>n+Number(r.credits),0);
 if(total===''||total==null)return {listed,unlisted:0,total:listed,confirmed:false};
 if(!validNumber(total,0,4000)||Number(total)+EPS<listed)return null;
 return {listed,unlisted:Math.max(0,Number(total)-listed),total:Number(total),confirmed:true};
}
export function withFutureCredits(base,credits,grade){
 if(!validBase(base)||!validNumber(credits,0,4000)||!validGrade(grade))return null;
 return result(Number(base.points)+Number(credits)*Number(grade),Number(base.credits)+Number(credits));
}
export function requiredFuture(base,credits,target){
 if(!validBase(base)||!validNumber(credits,0.000001,4000)||!validGrade(target))return null;
 return (Number(target)*(Number(base.credits)+Number(credits))-Number(base.points))/Number(credits);
}
export function periodForecast(rows,pending){
 const periods=new Map();
 const get=(year,term)=>{const key=JSON.stringify([year||'',term||'']);if(!periods.has(key))periods.set(key,{year:year||'',term:term||'',rows:[],pending:[]});return periods.get(key)};
 for(const r of rows||[])if(r.status==='graded')get(r.year,r.term).rows.push(r);
 for(const r of pending||[])get(r.year,r.term).pending.push(r);
 return [...periods.values()].sort((a,b)=>a.year.localeCompare(b.year)||a.term.localeCompare(b.term)).map(p=>({...p,projection:projectMixed(baseFromRows(p.rows),p.pending)}));
}
