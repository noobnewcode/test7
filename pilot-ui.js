export function installPilot(db,getSession){
 const before=render;
 render=function(){before();if(tab!=='Cài đặt'&&tab!=='Nhắc nhở')return;
  const section=document.createElement('section');section.innerHTML='<h2>Kiểm tra cài đặt · 1.0 Pilot</h2><p>Kiểm tra cấu hình, kết nối và quyền thông báo. Không hiển thị khóa bí mật.</p><button id="fpDiagnostic">Kiểm tra trạng thái</button><div id="fpDiagnosticResult" role="status"></div>';$('view').append(section);
  section.querySelector('button').onclick=async()=>{
   const out=section.querySelector('#fpDiagnosticResult');out.textContent='Đang kiểm tra…';const rows=[];
   const row=(n,ok,detail)=>rows.push([n,ok?'Có / sẵn sàng':'Chưa xác nhận',detail]);
   row('Kết nối mạng',navigator.onLine,'Trạng thái thiết bị');
   try{const r=await fetch('/api/config',{cache:'no-store'});if(!r.ok)throw Error();const c=await r.json();row('Supabase',!!c.configured?.account,'Biến môi trường công khai');row('Máy chủ',!!c.configured?.server,'Biến môi trường máy chủ');row('Web Push',!!c.configured?.push,'Chỉ kiểm tra có biến môi trường; chưa xác nhận khóa hợp lệ hoặc scheduler');row('AI',!!c.configured?.ai,'Chỉ kiểm tra có biến môi trường; chưa gọi API AI');}catch{row('API cấu hình',false,'Dùng thử ngoại tuyến hoặc kiểm tra Vercel')}
   const user=getSession()?.user;row('Tài khoản',!!user,user?'Đã đăng nhập':'Đang dùng thử hoặc chưa đăng nhập');
   try{const reg=await navigator.serviceWorker?.getRegistration();row('Service worker',!!reg?.active,'Cần tải lại trang nếu mới cài');const sub=await reg?.pushManager?.getSubscription();row('Đăng ký thông báo',!!sub,'Đăng ký trên thiết bị này; không xác nhận máy chủ đã nhận');}catch{row('Web Push thiết bị',false,'Trình duyệt chưa hỗ trợ hoặc chặn quyền')}
   row('Quyền thông báo',globalThis.Notification?.permission==='granted','Cấp quyền trong Nhắc nhở; iPhone cần app màn hình chính');
   if(user&&db){try{const {error}=await db.from('profiles').select('revision').eq('id',user.id).maybeSingle();row('Truy cập dữ liệu cloud',!error,error?'Kiểm tra schema.sql và chính sách truy cập':'Truy vấn thành công; không xác nhận đồng bộ hết dữ liệu')}catch{row('Truy cập dữ liệu cloud',false,'Kiểm tra kết nối')}}
   if(!out.isConnected)return;out.replaceChildren();for(const [n,status,detail] of rows){const p=document.createElement('p');const b=document.createElement('b');b.textContent=n+': '+status;p.append(b,document.createElement('br'),document.createTextNode(detail));out.append(p)}
  };
 };
 render();
}
