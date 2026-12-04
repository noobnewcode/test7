// Pure validation shared by the reminder worker and regression tests.
export function validPushSubscription(endpoint, sub){
  if(typeof endpoint!=='string'||endpoint.length>4096||!sub||sub.endpoint!==endpoint)return false;
  try{const u=new URL(endpoint);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash)return false;
    const h=u.hostname;
    // Supported push providers only; never send to arbitrary user-supplied URLs.
    if(!(h==='fcm.googleapis.com'||h==='updates.push.services.mozilla.com'||h==='web.push.apple.com'||h.endsWith('.push.apple.com')||h==='wns.windows.com'||h.endsWith('.notify.windows.com')))return false;
    return !!(u.pathname.length>1&&typeof sub.keys?.p256dh==='string'&&/^[A-Za-z0-9_-]{87}$/.test(sub.keys.p256dh)&&typeof sub.keys?.auth==='string'&&/^[A-Za-z0-9_-]{22}$/.test(sub.keys.auth));
  }catch{return false}
}
export function validClock(t){return typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)}
export function validDay(d){if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;const n=Date.parse(d+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===d}
export function addReminderOffset(date,time,offset){return validDay(date)&&validClock(time)&&[0,5,15,30,60,1440].includes(Number(offset))&&offset!==null&&offset!==''?Date.parse(date+'T'+time+':00Z')-Number(offset)*60000:NaN}
