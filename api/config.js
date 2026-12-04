export default function handler(req,res){
 if(req.method!=='GET')return res.status(405).end();
 res.setHeader('Cache-Control','no-store');
 const env=process.env;
 return res.json({url:env.SUPABASE_URL||'',anonKey:env.SUPABASE_ANON_KEY||'',vapidKey:env.VAPID_PUBLIC_KEY||'',configured:{account:!!(env.SUPABASE_URL&&env.SUPABASE_ANON_KEY),server:!!(env.SUPABASE_URL&&env.SUPABASE_SERVICE_ROLE_KEY),push:!!(env.SUPABASE_URL&&env.SUPABASE_SERVICE_ROLE_KEY&&env.VAPID_PUBLIC_KEY&&env.VAPID_PRIVATE_KEY&&env.VAPID_SUBJECT&&env.CRON_SECRET),ai:!!(env.OPENAI_API_KEY&&env.SUPABASE_URL&&env.SUPABASE_SERVICE_ROLE_KEY)}});
}
