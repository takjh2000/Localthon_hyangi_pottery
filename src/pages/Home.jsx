import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCategories } from '../hooks/useCategories';
import { useSiteContent } from '../hooks/useSiteContent';
import { hqUrl } from '../utils/cloudinary';

/* ── Reveal on scroll ── */
function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          e.target.style.opacity = 1;
          e.target.style.transform = 'none';
          obs.unobserve(e.target);
        }
      },
      { threshold: 0.06 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}
      style={{ opacity: 0, transform: 'translateY(22px)', transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms` }}>
      {children}
    </div>
  );
}

/* 섹션 라벨 */
function Label({ children }) {
  return (
    <span className="font-sans text-[12px] text-mtext block mb-3 text-center">
      {children}
    </span>
  );
}

export default function Home({ lang }) {
  const navigate = useNavigate();
  const { categories } = useCategories();
  const content = useSiteContent();
  const L = (ko, en) => lang === 'ko' ? ko : en;

  /* 히어로 썸네일 3개 — 관리자에서 직접 업로드 */
  const heroThumbs = content.hero.thumbs ?? ['', '', ''];

  /* 히어로 타이틀 — 마지막 쉼표 기준 두 줄 분리 */
  const heroTitle = L(content.hero.titleKo, content.hero.titleEn);
  const lastComma = heroTitle.lastIndexOf(',');
  const titlePre  = lastComma >= 0 ? heroTitle.slice(0, lastComma + 1) : '';
  const titleMain = lastComma >= 0 ? heroTitle.slice(lastComma + 1).trim() : heroTitle;

  return (
    <main className="bg-base text-ptext">

      {/* ══════════════════════════════════════
          ① 히어로
      ══════════════════════════════════════ */}
      {/* 헤더 높이: safe-area + 22(logo pt) + 23.61(logo) + 16(logo pb) + 1(border) + 8(nav pt) + 15(nav) + 10(nav pb) ≈ safe-area + 95.61px */}
      <section id="home" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 96px)' }}>

        {/* ── 전체폭 히어로 이미지 ── */}
        {content.hero.imageUrl ? (
          <div className="w-full overflow-hidden" style={{ height: '55vw' }}>
            <img src={hqUrl(content.hero.imageUrl)} alt="향기도예"
              className="w-full h-full object-cover object-center" />
          </div>
        ) : (
          <div className="w-full bg-card" style={{ height: '55vw' }} />
        )}

        {/* ── 이미지 아래 — 타이틀 + 부제목 + 썸네일 + 버튼 ── */}
        <div className="px-5 pt-6 pb-10">

          {/* 타이틀 */}
          <div className="mb-8 fade-up">
            {titlePre && (
              <p className="font-myeongjo text-[18px] text-ptext leading-snug mb-1">
                {titlePre}
              </p>
            )}
            <h1 className="font-myeongjo text-[35px] sm:text-[48px]
              font-bold text-ptext leading-[1.05]">
              {titleMain}
            </h1>
          </div>

          {/* 부제목 */}
          <p className="text-[13px] text-ptext leading-[1.8] mb-8 fade-up whitespace-pre-line"
            style={{ animationDelay: '80ms' }}>
            {L(content.hero.subKo, content.hero.subEn)}
          </p>

          {/* 제품 썸네일 3개 — 관리자 업로드 */}
          <div className="flex gap-2.5 mb-10 fade-up" style={{ animationDelay: '140ms' }}>
            {heroThumbs.map((url, i) => (
              <div key={i}
                className="rounded-lg overflow-hidden bg-card flex-1 shadow-[0px_5px_12px_3px_rgba(84,66,50,0.25)]"
                style={{ aspectRatio: '1' }}>
                {url
                  ? <img src={hqUrl(url)} alt={`썸네일 ${i + 1}`} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-card/60" />
                }
              </div>
            ))}
          </div>

          {/* 제품 더 보러가기 버튼 — 가운데 정렬 */}
          <div className="flex justify-center fade-up" style={{ animationDelay: '200ms' }}>
            <button
              onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
              className="border border-tan text-ptext text-[13px] font-medium
                px-8 py-3 rounded-full hover:border-gold hover:text-gold
                transition-colors cursor-pointer bg-transparent"
            >
              {L('제품 더 보러가기', 'View Products')} →
            </button>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          ② 브랜드 가치
          — 모바일도 항상 좌우 나란히 (PDF 기준)
      ══════════════════════════════════════ */}
      <section id="about" className="py-14 sm:py-20">
        <div className="px-5 max-w-5xl mx-auto">
          <Reveal>
            <Label>{L('브랜드 가치', 'Brand Values')}</Label>
          </Reveal>

          <div className="mt-8 space-y-14 sm:space-y-20">
            {content.brandValues.map((v, i) => (
              <Reveal key={i} delay={i * 80}>
                {/* 항상 flex-row — 홀수(0,2)는 텍스트 좌 이미지 우, 짝수(1)는 반전 */}
                <div className={`flex flex-row gap-4 sm:gap-10 items-center
                  ${i % 2 === 1 ? 'flex-row-reverse' : ''}`}>

                  {/* 텍스트 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-1.5 mb-2">
                      <span className="font-myeongjo text-[11px] text-mtext/35 shrink-0">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-myeongjo text-[18px] sm:text-2xl text-black leading-snug">
                        {L(v.ko, v.en)}
                      </h3>
                    </div>
                    <p className="font-myeongjo text-[13px] sm:text-[14px] text-mtext leading-relaxed whitespace-pre-line">
                      {L(v.dKo, v.dEn)}
                    </p>
                  </div>

                  {/* 이미지 — 모바일 세로형, 데스크탑 가로형 */}
                  <div className="w-[42%] sm:flex-1 shrink-0">
                    <div className="aspect-[3/4] sm:aspect-[4/3] rounded-sm overflow-hidden
                      bg-card border border-subtle/50">
                      {v.imageUrl ? (
                        <img src={hqUrl(v.imageUrl)} alt={L(v.ko, v.en)}
                          className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-3xl opacity-10">🏺</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          ③ 브랜드 철학 (해피피쉬)
      ══════════════════════════════════════ */}
      <section id="philosophy">

        {/* 배너 이미지 — 양쪽 여백 + 둥근 모서리 + 하단 페이드 */}
        <div className="px-5 pt-10">
          {content.philosophy.imageUrl ? (
            <div className="relative w-full overflow-hidden rounded-3xl"
              style={{ height: '48vmax' }}>
              <img src={hqUrl(content.philosophy.imageUrl)} alt="향기도예 작업"
                className="w-full h-full object-cover" />
              {/* 배경색으로 자연스럽게 페이드 아웃 */}
              <div
                className="absolute bottom-0 left-0 right-0 pointer-events-none"
                style={{
                  height: '55%',
                  background: 'linear-gradient(to bottom, transparent, #FFFFFA)',
                }}
              />
            </div>
          ) : (
            <div className="w-full bg-card rounded-3xl flex items-center justify-center"
              style={{ height: '36vmax' }}>
              <span className="text-5xl opacity-10">👐</span>
            </div>
          )}
        </div>

        {/* 텍스트 + 로고 — 중앙 정렬 */}
        <div className="py-16 sm:py-20">
          <div className="px-5 max-w-lg mx-auto text-center">
            <Reveal>
              <Label>{L('브랜드 철학', 'Brand Philosophy')}</Label>
              <h2 className="font-myeongjo text-[25px] sm:text-4xl font-normal text-ptext
                leading-[1.55] mb-10">
                {L(content.philosophy.titleKo, content.philosophy.titleEn)}
              </h2>
            </Reveal>

            {/* 해피피쉬 로고 */}
            <Reveal delay={100}>
              <div className="mx-auto mb-10" style={{ width: '140px', height: '140px' }}>
                {content.philosophy.logoUrl ? (
                  <div className="w-full h-full border border-[#a0927a] rounded-sm overflow-hidden">
                    <img src={hqUrl(content.philosophy.logoUrl)} alt="해피피쉬"
                      className="w-full h-full object-contain" />
                  </div>
                ) : (
                  <div className="w-full h-full border border-[#a0927a] rounded-sm
                    flex items-center justify-center text-stext/30">
                    <span className="text-4xl">🐟</span>
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal delay={160}>
              <p className="text-[13px] sm:text-[14px] text-mtext leading-[2] text-center">
                {L(content.philosophy.bodyKo, content.philosophy.bodyEn)}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          ④ 제작 과정 (가로 스와이프)
      ══════════════════════════════════════ */}
      <section className="py-14 sm:py-20 bg-base">
        <div className="max-w-7xl mx-auto">
          <div className="px-5 mb-8">
            <Reveal>
              <Label>{L('제작 과정', 'Process')}</Label>
              <h2 className="font-myeongjo text-[22px] sm:text-3xl font-normal text-ptext">
                {L(content.process.headingKo, content.process.headingEn)}
              </h2>
            </Reveal>
          </div>

          <div className="snap-container px-5">
            {content.process.steps.map((p) => (
              <div key={p.num}
                className="snap-item w-64 sm:w-80 bg-base border border-subtle
                  rounded-sm p-6 sm:p-8 flex flex-col gap-4">
                <span className="font-myeongjo text-4xl font-bold text-mtext/10">
                  {p.num}
                </span>
                <div>
                  <h3 className="font-myeongjo text-[18px] text-ptext mb-2">
                    {L(p.ko, p.en)}
                  </h3>
                  <p className="text-[12px] sm:text-[13px] text-mtext leading-relaxed">
                    {L(p.dKo, p.dEn)}
                  </p>
                </div>
              </div>
            ))}
            <div className="flex-none w-5" />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          ⑤ 제품 소개 (2열 그리드)
      ══════════════════════════════════════ */}
      <section id="products" className="pt-16 pb-24">
        <div className="px-5">
          <Reveal>
            <Label>{L('제품 소개', 'Products')}</Label>
          </Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-16 mt-6">
            {categories.map((cat, i) => {
              const thumb = cat.coverImageUrl || cat.products?.find(p => p.imageUrl)?.imageUrl;
              return (
                <Reveal key={cat.id} delay={i * 60}>
                  <button
                    onClick={() => navigate(`/products/${cat.id}`)}
                    className="w-full bg-transparent border-none cursor-pointer p-0 group flex flex-col items-center"
                  >
                    {/* 이미지 — 박스 없이 자유롭게 */}
                    <div className="w-full flex items-center justify-center mb-5"
                      style={{ height: '48vw', maxHeight: '240px' }}>
                      {thumb ? (
                        <img
                          src={hqUrl(thumb)}
                          alt={lang === 'ko' ? cat.ko : cat.en}
                          className="max-h-full object-contain
                            transition-transform duration-500 group-hover:scale-105"
                          style={{ maxWidth: '80%' }}
                        />
                      ) : (
                        <span className="text-6xl opacity-10">🏺</span>
                      )}
                    </div>

                    {/* 카테고리명 */}
                    <p className="font-myeongjo text-[15px] text-ptext text-center leading-snug mb-2">
                      {lang === 'ko' ? cat.ko : cat.en}
                    </p>

                    {/* 설명 — 2줄 clamp */}
                    <p
                      className="text-[11px] text-stext text-center leading-[1.8] px-2"
                      style={{
                        display:         '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow:        'hidden',
                      }}
                    >
                      {lang === 'ko' ? cat.descKo : cat.descEn}
                    </p>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          ⑥ 체험 프로그램 (가로 스와이프)
      ══════════════════════════════════════ */}
      <section id="experience" className="py-14 sm:py-20 bg-base">
        <div className="max-w-7xl mx-auto">
          <div className="px-5 mb-8">
            <Reveal>
              <Label>{L('체험 프로그램', 'Experience')}</Label>
              <h2 className="font-myeongjo text-[22px] sm:text-3xl font-normal text-ptext">
                {L(content.experience.headingKo, content.experience.headingEn)}
              </h2>
            </Reveal>
          </div>

          <div className="snap-container px-5">
            {content.experience.programs.map((e, i) => (
              <div key={i}
                className="snap-item w-64 sm:w-80 bg-base border border-subtle rounded-sm p-6 sm:p-8">
                <span className="inline-block font-sans text-[10px] tracking-[0.1em]
                  border border-gold/40 text-gold px-3 py-1 rounded-full mb-5">
                  {L(e.tagKo, e.tagEn)}
                </span>
                <h3 className="font-myeongjo text-[18px] text-ptext mb-2">
                  {L(e.titleKo, e.titleEn)}
                </h3>
                <p className="text-[12px] sm:text-[13px] text-mtext leading-relaxed">
                  {L(e.dKo, e.dEn)}
                </p>
              </div>
            ))}
            <div className="flex-none w-5" />
          </div>

          <div className="px-5 mt-5">
            <p className="text-[11px] text-stext/50">
              {L('※ 예약 기능은 준비 중입니다. 체험 문의는 연락처로 편하게 남겨주세요.',
                 '※ Booking feature coming soon. Feel free to reach out via the contact details below.')}
            </p>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          ⑦ 도자기 유형 테스트 CTA
      ══════════════════════════════════════ */}
      <section id="test-cta" className="py-16 sm:py-24 bg-base">
        <div className="px-5 max-w-xs mx-auto sm:max-w-sm md:max-w-md">

          {/* 떠 있는 이미지 3개 — 절대 위치 기반, 겹침 없음 */}
          {/* 컨테이너: aspectRatio 5:6 (H=1.2W) → 위치 계산으로 겹침 방지 */}
          <div className="relative w-full mb-10" style={{ aspectRatio: '5/6' }}>

            {/* ① 왼쪽 위 — 민트 아웃라인 (x:0~46%, y:0~46%) */}
            <div className="absolute" style={{ left: '0%', top: '0%', width: '46%' }}>
              <div style={{
                aspectRatio: '1',
                border: '2px solid #72C5BC',
                borderRadius: '45% 55% 60% 40% / 40% 55% 45% 60%',
                overflow: 'hidden',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {(content.testCta?.images?.[0])
                  ? <img src={hqUrl(content.testCta.images[0])} alt="" className="w-full h-full object-contain" />
                  : <span className="opacity-10" style={{ fontSize: '40px' }}>🏺</span>}
              </div>
            </div>

            {/* ② 오른쪽 중간 — 핑크 아웃라인 (x:52~92%, top:20% of H=24%W) */}
            <div className="absolute" style={{ left: '52%', top: '20%', width: '40%' }}>
              <div style={{
                aspectRatio: '1',
                border: '2px solid #F0A0B0',
                borderRadius: '50% 50% 50% 50% / 46% 54% 46% 54%',
                overflow: 'hidden',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {(content.testCta?.images?.[1])
                  ? <img src={hqUrl(content.testCta.images[1])} alt="" className="w-full h-full object-contain" />
                  : <span className="opacity-10" style={{ fontSize: '40px' }}>🍽</span>}
              </div>
            </div>

            {/* ③ 왼쪽 아래 — 올리브 아웃라인 (x:6~48%, top:54% of H=64.8%W) */}
            <div className="absolute" style={{ left: '6%', top: '54%', width: '42%' }}>
              <div style={{
                aspectRatio: '1',
                border: '2px solid #8B7A3A',
                borderRadius: '48% 52% 45% 55% / 52% 48% 55% 45%',
                overflow: 'hidden',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {(content.testCta?.images?.[2])
                  ? <img src={hqUrl(content.testCta.images[2])} alt="" className="w-full h-full object-contain" />
                  : <span className="opacity-10" style={{ fontSize: '40px' }}>☕</span>}
              </div>
            </div>
          </div>

          {/* 텍스트 + 버튼 */}
          <Reveal>
            <div className="text-center">
              <h2
                className="font-myeongjo text-ptext mb-2"
                style={{ fontSize: '24px', fontWeight: 700, lineHeight: '100%', letterSpacing: 0 }}
              >
                {L('도자기 유형 테스트', 'Ceramic Type Test')}
              </h2>
              <p
                className="font-sans mb-8"
                style={{ fontSize: '15px', fontWeight: 400, lineHeight: '100%', letterSpacing: 0, color: '#000000' }}
              >
                {L('나와 닮은 도자기를 찾아보세요', 'Find the ceramic type that resembles you')}
              </p>
              <button
                onClick={() => navigate('/test')}
                className="border border-subtle rounded-full px-10 py-3.5 text-[14px]
                  font-myeongjo text-ptext cursor-pointer bg-transparent
                  hover:border-gold/50 transition-colors"
              >
                {L('테스트 바로하기', 'Take the Test')} →
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════
          ⑧ SNS
      ══════════════════════════════════════ */}
      <section className="pb-14 sm:pb-20">
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex flex-row gap-4">
            {content.sns.instagramUrl ? (
              <a href={content.sns.instagramUrl} target="_blank" rel="noopener noreferrer"
                className="flex-1 border border-gold/20 rounded-sm p-5 sm:p-7
                  flex flex-col justify-between hover:border-gold/50 transition-colors
                  group no-underline min-h-[120px]">
                <p className="font-sans text-[10px] tracking-widest uppercase text-mtext/50 mb-2">
                  Instagram
                </p>
                <p className="font-myeongjo text-[14px] text-ptext leading-snug mb-3">
                  {L(content.sns.instagramDescKo, content.sns.instagramDescEn)}
                </p>
                <span className="font-sans text-[10px] text-gold border border-gold/30
                  px-2.5 py-1 rounded-full self-start group-hover:bg-gold/10 transition-colors">
                  {L('바로 가기', 'Visit')} →
                </span>
              </a>
            ) : (
              <div className="flex-1 border border-subtle rounded-sm p-5 sm:p-7
                opacity-40 flex flex-col justify-between cursor-not-allowed min-h-[120px]">
                <p className="font-sans text-[10px] tracking-widest uppercase text-stext mb-2">
                  Instagram
                </p>
                <p className="font-myeongjo text-[14px] text-ptext/50 leading-snug mb-3">
                  {L(content.sns.instagramDescKo, content.sns.instagramDescEn)}
                </p>
                <span className="font-sans text-[10px] text-stext border border-subtle/50
                  px-2.5 py-1 rounded-full self-start">
                  {L('준비 중', 'Coming Soon')}
                </span>
              </div>
            )}

            {content.sns.blogUrl ? (
              <a href={content.sns.blogUrl} target="_blank" rel="noopener noreferrer"
                className="flex-1 border border-gold/20 rounded-sm p-5 sm:p-7
                  flex flex-col justify-between hover:border-gold/50 transition-colors
                  group no-underline min-h-[120px]">
                <p className="font-sans text-[10px] tracking-widest uppercase text-mtext/50 mb-2">
                  Blog
                </p>
                <p className="font-myeongjo text-[14px] text-ptext leading-snug mb-3">
                  {L(content.sns.blogDescKo, content.sns.blogDescEn)}
                </p>
                <span className="font-sans text-[10px] text-gold border border-gold/30
                  px-2.5 py-1 rounded-full self-start group-hover:bg-gold/10 transition-colors">
                  {L('바로 가기', 'Visit')} →
                </span>
              </a>
            ) : (
              <div className="flex-1 border border-subtle rounded-sm p-5 sm:p-7
                opacity-40 flex flex-col justify-between cursor-not-allowed min-h-[120px]">
                <p className="font-sans text-[10px] tracking-widest uppercase text-stext mb-2">
                  Blog
                </p>
                <p className="font-myeongjo text-[14px] text-ptext/50 leading-snug mb-3">
                  {L(content.sns.blogDescKo, content.sns.blogDescEn)}
                </p>
                <span className="font-sans text-[10px] text-stext border border-subtle/50
                  px-2.5 py-1 rounded-full self-start">
                  {L('준비 중', 'Coming Soon')}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
