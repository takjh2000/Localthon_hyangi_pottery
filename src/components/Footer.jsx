import { useNavigate } from 'react-router-dom';
import { useSiteContent } from '../hooks/useSiteContent';

const menuItems = [
  { ko: '브랜드 소개', en: 'Brand',      hash: 'about' },
  { ko: '제작 방식',  en: 'Process',    hash: 'philosophy' },
  { ko: '제품',       en: 'Products',   hash: 'products' },
  { ko: '체험',       en: 'Experience', hash: 'experience' },
  { ko: '도자기 유형 테스트', en: 'Ceramic Type Test', path: '/test' },
];

export default function Footer({ lang }) {
  const navigate = useNavigate();
  const content = useSiteContent();
  const L = (ko, en) => lang === 'ko' ? ko : en;

  const go = (item) => {
    if (item.path) { navigate(item.path); return; }
    navigate('/');
    setTimeout(() => {
      document.getElementById(item.hash)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <footer id="contact" className="bg-card border-t border-subtle">
      <div className="max-w-7xl mx-auto px-6 py-16">

        {/* 태그라인 */}
        <p className="font-myeongjo text-base text-mtext mb-10">
          {L('느림 속에서 가치를 찾아가는 도자기 공방', 'A pottery studio that finds value in slowness')}
        </p>

        {/* 연락처 정보 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-1.5 text-[13px] mb-12">
          <div className="space-y-1.5">
            <p className="flex gap-2">
              <span className="text-mtext shrink-0">{L('주소', 'Address')}</span>
              <span className="text-stext/40">|</span>
              <span className="text-stext">
                {L('경기 수원시 팔달구 행궁로 29 1층 향기도예',
                   '29 Haenggung-ro, Paldal-gu, Suwon-si, Gyeonggi-do')}
              </span>
            </p>
            <p className="flex gap-2">
              <span className="text-mtext shrink-0">{L('운영시간', 'Hours')}</span>
              <span className="text-stext/40">|</span>
              <span className="text-stext">
                {L('화–일 10:00–18:00 (월 휴무)', 'Tue–Sun 10:00–18:00 (Mon closed)')}
              </span>
            </p>
            <p className="flex gap-2">
              <span className="text-mtext shrink-0">{L('전화', 'Phone')}</span>
              <span className="text-stext/40">|</span>
              <a href="tel:0507-1309-1323"
                className="text-stext hover:text-gold transition-colors no-underline">
                0507-1309-1323
              </a>
            </p>
            <p className="flex gap-2">
              <span className="text-mtext shrink-0">E-mail</span>
              <span className="text-stext/40">|</span>
              <span className="text-stext/40">—</span>
            </p>
          </div>

          <div className="space-y-1.5 mt-1.5 md:mt-0">
            <p className="flex gap-2">
              <span className="text-mtext shrink-0">{L('인스타', 'Instagram')}</span>
              <span className="text-stext/40">|</span>
              {content.sns.instagramUrl ? (
                <a href={content.sns.instagramUrl} target="_blank" rel="noopener noreferrer"
                  className="text-stext hover:text-gold transition-colors no-underline">
                  hyanggidoye
                </a>
              ) : (
                <span className="text-stext/40">hyanggidoye</span>
              )}
            </p>
            <p className="flex gap-2">
              <span className="text-mtext shrink-0">{L('네이버 블로그', 'Naver Blog')}</span>
              <span className="text-stext/40">|</span>
              {content.sns.blogUrl ? (
                <a href={content.sns.blogUrl} target="_blank" rel="noopener noreferrer"
                  className="text-stext hover:text-gold transition-colors no-underline">
                  blog.naver.com/eunha0571
                </a>
              ) : (
                <span className="text-stext/40">blog.naver.com/eunha0571</span>
              )}
            </p>
          </div>
        </div>

        {/* 하단 메뉴 + 저작권 */}
        <div className="border-t border-subtle pt-6 flex flex-col sm:flex-row
          justify-between items-start sm:items-center gap-4">
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {menuItems.map(item => (
              <button key={item.ko}
                onClick={() => go(item)}
                className="text-[12px] text-stext/50 hover:text-gold transition-colors
                  bg-transparent border-none cursor-pointer p-0">
                {lang === 'ko' ? item.ko : item.en}
              </button>
            ))}
          </div>
          <p className="font-en text-[11px] tracking-[0.15em] text-stext/40 shrink-0">
            © 2025 Hyangi Pottery. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
