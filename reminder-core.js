import {addReminderOffset} from './pilot-core.js';
export function dueReminders(profile, now, zone){
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const parts=Object.fromEntries(fmt.formatToParts(now).map(p=>[p.type,p.value])); const day=`${parts.year}-${parts.month}-${parts.day}`, time=`${parts.hour}:${parts.minute}`;
 const current=Date.parse(day+'T'+time+':00Z'), result=[], seen=new Set();
 const add=(id,body,target,clock=current)=>{if(Number.isFinite(target)&&clock>=target&&clock-target<600000&&!seen.has(id)){seen.add(id);result.push({id,body})}};
 for(const [d,rows] of Object.entries(profile.days||{})){if(!Array.isArray(rows))continue;for(const t of rows){if(!t||t.done||typeof t.reminderId!=='string'||!t.reminderId||t.reminderId.length>150)continue;add(`task:${t.reminderId}:${d}:${t.time}:${t.remindBefore}`,'Bạn có nhiệm vụ sắp đến hạn.',addReminderOffset(d,t.time,t.remindBefore));}}
 for(const e of Array.isArray(profile.exams)?profile.exams:[]){if(!e||e.done||typeof e.reminderId!=='string'||!e.reminderId||e.reminderId.length>150)continue;add(`exam:${e.reminderId}:${e.date}:${e.time}:${e.remindBefore}`,'Bạn có lịch thi sắp đến.',addReminderOffset(e.date,e.time,e.remindBefore));}
 for(const g of Array.isArray(profile.universal?.goals)?profile.universal.goals:[]){if(!g||g.done||typeof g.id!=='string'||!g.id||g.id.length>150)continue;add(`goal:${g.id}:${g.deadline}:${g.time}:${g.remindBefore}`,'Bạn có mục tiêu sắp đến hạn.',addReminderOffset(g.deadline,g.time,g.remindBefore));}
 for(const item of Array.isArray(profile.workspace?.snoozes)?profile.workspace.snoozes:[]){if(item&&typeof item.id==='string'&&item.id.length<=150)add('snooze:'+item.id,'Đã đến giờ nhắc lại.',Date.parse(item.at),+now);}
 return result;
}
