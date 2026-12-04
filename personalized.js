import {careerPaths,languagePaths,languages} from './guidance20.js';
export function goalTemplates(state={}){
 const p=state.universal||{}, h=p.guidance||{}, result=[];
 if(h.major) result.push(...careerPaths(h.major));
 const langs=new Map(); if(h.lang&&languages[h.lang])langs.set(h.lang,{lang:h.lang,level:h.level});
 for(const l of state.workspace?.languages||[]) if(languages[l.lang])langs.set(l.lang,l);
 for(const l of langs.values()){
  const choices=languagePaths(l.lang,l.level||'beginner');
  for(const [name,steps] of choices)result.push([`${languages[l.lang][0]} · ${name}`,steps]);
 }
 if(p.role==='student'||h.school||h.major)result.push(['GPA và học tập','Xác định học phần|Lập kế hoạch ôn tập|Luyện bài tập|Tổng kết học kỳ']);
 result.push(['Kỹ năng cá nhân','Xác định kỹ năng|Thực hành|Đánh giá'],['Tiết kiệm','Đặt mục tiêu|Theo dõi thu chi|Tổng kết tháng'],['Quản lý thời gian','Xác định ưu tiên|Lập lịch|Đánh giá tiến độ']);
 return [...new Map(result.map(x=>[x[0],x])).values()];
}
export const programs=[
 ['HaUI','Kế toán',135,'https://se.haui.edu.vn/vn/thong-tin-dao-tao/cu-nhan-ke-toan/636'],
 ['HaUI','Tài chính – Ngân hàng',135,'https://se.haui.edu.vn/vn/tuyen-sinh-dai-hoc/lam-chu-dong-chay-tai-chinh-but-pha-tuong-lai-cung-nganh-tai-chinh-ngan-hang/376'],
 ['HaUI','Kỹ thuật phần mềm',135,'https://sict.haui.edu.vn/vn/tuyen-sinh-dai-hoc/gioi-thieu-nganh-ky-thuat-phan-mem-truong-cong-nghe-thong-tin-va-truyen-thong-dai-hoc-cong-nghiep-ha-noi/71371'],
 ...[['Công nghệ thông tin',165,'chuyen-nganh-cong-nghe-thong-tin-a16997'],['Công nghệ kỹ thuật Cơ điện tử',165,'chuyen-nganh-cong-nghe-ky-thuat-co-dien-tu-a16969'],['Công nghệ kỹ thuật Robot và Trí tuệ nhân tạo',165,'chuyen-nganh-cong-nghe-ky-thuat-robot-va-tri-tue-nhan-tao-a16971'],['Công nghệ kỹ thuật xây dựng Cầu – Đường bộ',165,'chuyen-nganh-cong-nghe-ky-thuat-xay-dung-cau-duong-bo-a16981'],['Công nghệ kỹ thuật môi trường',162,'nganh-cong-nghe-ky-thuat-moi-truong-a16991'],['Logistics và Vận tải đa phương thức',135,'chuyen-nganh-logistics-va-van-tai-da-phuong-thuc-a16960'],['Cơ điện tử ô tô',165,'chuyen-nganh-co-dien-tu-o-to-a16994'],['Công nghệ kỹ thuật điện tử – viễn thông',160,'chuyen-nganh-cong-nghe-ky-thuat-dien-tu-vien-thong-a17001'],['Trí tuệ nhân tạo và giao thông thông minh',165,'chuyen-nganh-tri-tue-nhan-tao-va-giao-thong-thong-minh-a16998'],['Tài chính – Ngân hàng',135,'nganh-tai-chinh-ngan-hang-a16957']].map(([name,credits,slug])=>['UTT',name,credits,'https://utt.edu.vn/vn/tuyensinh/tuyen-sinh-dai-hoc/chuong-trinh-dao-tao-'+slug+'.html'])
];
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]/g,'');
export function schoolPrograms(school){const n=norm(school);const key=n==='haui'||n.includes('congnghiephanoi')?'HaUI':n==='utt'||n==='gta'||n.includes('congnghegiaothongvantai')?'UTT':null;return programs.filter(x=>x[0]===key)}
export function creditProjection({total,earned,gpaCredits,gpa,target}){if(![total,earned,gpaCredits,gpa,target].every(Number.isFinite)||total<=0||earned<0||earned>total||gpaCredits<0||gpaCredits>total||gpa<0||gpa>4||target<0||target>4)return null;const remaining=total-earned;return {remaining,progress:earned/total*100,needed:remaining?(target*(gpaCredits+remaining)-gpa*gpaCredits)/remaining:null};}
export function weightedScore(scores,weights){if(scores.length!==weights.length||!scores.length||!scores.every(x=>Number.isFinite(x)&&x>=0&&x<=10)||!weights.every(x=>Number.isFinite(x)&&x>=0)||Math.abs(weights.reduce((a,b)=>a+b,0)-100)>1e-6)return null;return scores.reduce((n,x,i)=>n+x*weights[i]/100,0)}
