import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useSiteContent } from '../hooks/useSiteContent';

const LOGO_URL = '/logo.svg';

const NAV_TARGETS = [
  { hash: 'about' },
  { hash: 'philosophy' },
  { hash: 'products' },
  { hash: 'experience' },
  { hash: 'test-cta', path: '/test' },
];

const SECTION_IDS = ['about', 'philosophy', 'products', 'experience', 'test-cta'];

export default function Header({ lang, setLang }) {
  const navigate = useNavigate();
  const location = useLocation();
  const content  = useSiteContent();

  const [activeHash, setActiveHash] = useState('');

  const navItems = content.header.navItems.map((item, i) => ({
    ...item,
    ...NAV_TARGETS[i],
  }));

  const logoSrc = content.header.logoUrl || LOGO_URL;

  /* ── 스크롤 스파이 ── */
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveHash('');
      return;
    }
    const HEADER_H = 110;
    const check = () => {
      // 페이지 최상단 포함, 아무 섹션도 아직 안 지났으면 첫 항목(about)이 기본 활성
      let current = 'about';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= HEADER_H) current = id;
      }
      setActiveHash(current);
    };
    window.addEventListener('scroll', check, { passive: true });
    check();
    return () => window.removeEventListener('scroll', check);
  }, [location.pathname]);

  const isActive = (item) => {
    if (item.path && location.pathname.startsWith(item.path)) return true;
    return item.hash === activeHash;
  };

  const scrollTo = (hash) => {
    setActiveHash(hash);
    navigate('/');
    setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const toggleLang = () => setLang(l => l === 'ko' ? 'en' : 'ko');

  return (
    <header className="fixed top-0 left-0 right-0 z-50
      bg-base/95 backdrop-blur-md border-b border-subtle">

      {/* ── 로고 행 — 로고 왼쪽, 언어 버튼 오른쪽 절대 위치 ── */}
      <div
        className="relative flex items-center"
        style={{
          paddingLeft:   'min(16px, 3.98vw)',
          paddingRight:  'min(16px, 3.98vw)',
          paddingTop:    'calc(env(safe-area-inset-top, 0px) + 22px)',
          paddingBottom: '16px',
        }}
      >
        <Link to="/" className="no-underline">
          <img
            src={logoSrc}
            alt="향기도예"
            style={{ width: 'min(67px, 16.67vw)', height: 'auto' }}
          />
        </Link>

        {/* 언어 토글 — 절대 위치로 오른쪽에 고정 */}
        <button
          onClick={toggleLang}
          className="absolute font-sans text-[10px] tracking-[0.15em] text-stext
            hover:text-gold transition-colors bg-transparent border-none cursor-pointer"
          style={{ right: 'min(16px, 3.98vw)' }}
        >
          {lang === 'ko' ? 'EN' : 'KO'}
        </button>
      </div>

      {/* ── 네비게이션 행 — 항상 가운데 정렬 ── */}
      {/*
        text-center + inline-flex 조합:
        - 내용이 화면보다 좁을 때 → text-center 가 inline-flex 블록을 가운데 배치
        - 내용이 화면보다 넓을 때 → overflow-x-auto 로 가로 스크롤
      */}
      <div className="overflow-x-auto hide-scroll text-center">
        <nav
          className="inline-flex items-end"
          style={{
            paddingLeft:   'min(32px, 7.96vw)',
            paddingRight:  'min(32px, 7.96vw)',
            paddingTop:    '8px',
            paddingBottom: '0',
            gap:           'min(20px, 4.98vw)',
          }}
        >
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <button
                key={item.ko}
                onClick={() => item.hash ? scrollTo(item.hash) : navigate(item.path)}
                className="relative bg-transparent border-none cursor-pointer
                  whitespace-nowrap shrink-0 transition-colors"
                style={{
                  fontFamily:    "'Pretendard', sans-serif",
                  fontWeight:    400,
                  fontSize:      '12px',
                  lineHeight:    '15px',
                  color:         active ? '#544232' : '#000000',
                  paddingBottom: '10px',
                }}
              >
                {lang === 'ko' ? item.ko : item.en}

                <span
                  style={{
                    position:     'absolute',
                    bottom:       0,
                    left:         0,
                    right:        0,
                    height:       '2px',
                    background:   active ? '#544232' : 'transparent',
                    borderRadius: '1px',
                    transition:   'background 0.2s ease',
                  }}
                />
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
