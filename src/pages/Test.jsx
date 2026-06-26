import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { questions, calcResult } from '../data/mbtiData';
import { useSiteContent } from '../hooks/useSiteContent';
import { hqUrl } from '../utils/cloudinary';

export default function Test({ lang }) {
  const navigate = useNavigate();
  const content = useSiteContent();
  const [phase, setPhase] = useState('intro'); // intro | quiz | exit | enter
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState({
    cup: 0, plate: 0, plantPot: 0, candleHolder: 0, object: 0, postcard: 0,
  });
  const total = questions.length;
  const L = (ko, en) => lang === 'ko' ? ko : en;

  const handleOption = (optScores) => {
    const next = { ...scores };
    Object.entries(optScores).forEach(([k, v]) => { next[k] += v; });
    setScores(next);

    if (step + 1 >= total) {
      navigate('/result', { state: { result: calcResult(next) } });
      return;
    }
    setPhase('exit');
    setTimeout(() => { setStep(s => s + 1); setPhase('enter'); }, 250);
    setTimeout(() => setPhase('quiz'), 350);
  };

  const handleBack = () => {
    if (phase === 'intro') {
      navigate(-1);
    } else if (step === 0) {
      setPhase('intro');
    } else {
      setStep(s => s - 1);
    }
  };

  const q = questions[step];
  const gridImage = content.testCta?.gridImage ?? '';
  const participantText = content.testCta?.participantText ?? '지금 바로 시작해보세요';

  return (
    <main
      className="min-h-svh flex flex-col"
      style={{
        background: 'linear-gradient(to bottom, #CCBC9F, #EBE5D7 30%, #FFFFFA 80%)',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* ── Custom header ── */}
      <header className="flex items-center px-4 py-3 relative">
        <button
          onClick={handleBack}
          className="text-[#6B5240] cursor-pointer bg-transparent border-none p-2 -ml-1 flex items-center justify-center"
          style={{ fontSize: '22px', lineHeight: 1 }}
        >
          ←
        </button>
        <div className="absolute left-1/2 -translate-x-1/2">
          <img src="/logo.svg" alt="향기도예" style={{ width: '67px', height: 'auto' }} />
        </div>
      </header>

      {/* ── Content ── */}
      <div className="flex-1 flex flex-col max-w-lg mx-auto w-full px-6">

        {/* ── Intro ── */}
        {phase === 'intro' && (
          <div className="flex-1 flex flex-col items-center">

            {/* 제목 */}
            <h1
              className="font-myeongjo font-bold text-center mt-4 mb-2 leading-snug"
              style={{ fontSize: '30px', color: '#3D2B1F' }}
            >
              {L('도자기 유형 테스트', 'Ceramic Type Test')}
            </h1>
            <p
              className="text-center mb-8"
              style={{ fontSize: '15px', color: '#000' }}
            >
              {L('나와 닮은 도자기를 찾아보세요', 'Find the ceramic type that resembles you')}
            </p>

            {/* 그리드 이미지 카드 — 피그마 기준 267×327px, border-radius 8px */}
            <div
              style={{
                width: '267px',
                height: '327px',
                backgroundColor: '#FFFFFF',
                borderRadius: '8px',
                overflow: 'hidden',
                marginBottom: '32px',
                flexShrink: 0,
              }}
            >
              {gridImage ? (
                <img
                  src={hqUrl(gridImage)}
                  alt="도자기 유형"
                  className="w-full h-full object-cover"
                />
              ) : (
                /* 플레이스홀더: 3×4 그리드 */
                <div
                  className="w-full h-full"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gridTemplateRows: 'repeat(4, 1fr)',
                    gap: '4px',
                    padding: '16px',
                    boxSizing: 'border-box',
                  }}
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-sm flex items-center justify-center"
                      style={{ backgroundColor: '#F2EDE5' }}
                    >
                      <span style={{ fontSize: '12px', opacity: 0.2 }}>🏺</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* 시작하기 버튼 — 피그마 기준: 투명 배경 + #CCBC9F 테두리 */}
            <button
              onClick={() => {
                setStep(0);
                setScores({ cup: 0, plate: 0, plantPot: 0, candleHolder: 0, object: 0, postcard: 0 });
                setPhase('quiz');
              }}
              className="cursor-pointer flex flex-col items-center justify-center mb-8"
              style={{
                width: '100%',
                maxWidth: '336px',
                height: '76px',
                background: 'transparent',
                border: '1px solid #CCBC9F',
                borderRadius: '38px',
                gap: '4px',
              }}
            >
              <span style={{ fontFamily: 'Pretendard, sans-serif', fontWeight: 500, fontSize: '20px', color: '#544232' }}>
                {L('시작하기', 'Begin')}
              </span>
              {participantText && (
                <span style={{ fontFamily: 'Pretendard, sans-serif', fontWeight: 400, fontSize: '13px', color: '#544232' }}>
                  {participantText}
                </span>
              )}
            </button>
          </div>
        )}

        {/* ── Quiz ── */}
        {(phase === 'quiz' || phase === 'enter' || phase === 'exit') && (
          <div
            className="flex-1 flex flex-col transition-all duration-[250ms]"
            style={{
              opacity: phase === 'quiz' ? 1 : 0,
              transform: phase === 'exit'
                ? 'translateX(-12px)'
                : phase === 'enter'
                ? 'translateX(12px)'
                : 'translateX(0)',
            }}
          >
            {/* Separator */}
            <div
              className="w-full mb-8"
              style={{ height: '1px', background: 'rgba(160,128,96,0.35)' }}
            />

            {/* Q number */}
            <p
              className="font-myeongjo font-bold text-center mb-4"
              style={{ fontSize: '18px', color: '#000' }}
            >
              Q{step + 1}.
            </p>

            {/* Question */}
            <h2
              className="font-myeongjo font-bold text-center whitespace-pre-line leading-[1.75] mb-6"
              style={{ fontSize: '18px', color: '#000' }}
            >
              {lang === 'ko' ? q.ko : q.en}
            </h2>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Options */}
            <div className="space-y-3 pb-10">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleOption(opt.scores)}
                  className="w-full cursor-pointer transition-colors"
                  style={{
                    background: 'transparent',
                    border: '1px solid #CCBC9F',
                    borderRadius: '23px',
                    color: '#544232',
                    fontFamily: 'Pretendard, sans-serif',
                    fontWeight: 500,
                    fontSize: '13px',
                    padding: '14px 20px',
                    textAlign: 'center',
                    height: '46px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(204,188,159,0.15)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {lang === 'ko' ? opt.ko : opt.en}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
