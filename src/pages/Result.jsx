import { useLocation, useNavigate } from 'react-router-dom';
import { results } from '../data/mbtiData';
import { useMbtiImages } from '../hooks/useMbtiImages';
import { hqUrl } from '../utils/cloudinary';

export default function Result({ lang }) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const key = state?.result ?? 'cup';
  const data = results[key];
  const d = data[lang];
  const L = (ko, en) => lang === 'ko' ? ko : en;
  const mbtiImages = useMbtiImages();
  const imgData = mbtiImages[key] ?? {};
  const resultImageUrl = imgData.imageUrl ?? '';
  const bookImageUrl = imgData.bookImageUrl ?? '';
  const relatedImages = imgData.relatedImages ?? ['', ''];

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `향기도예 도자기 유형 — ${d.productName}`,
        text: d.tagline,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href)
        .then(() => alert(L('링크가 복사되었습니다.', 'Link copied.')));
    }
  };

  return (
    <div
      className="min-h-svh flex flex-col"
      style={{
        background: 'linear-gradient(to bottom, rgba(204,188,159,0.8), #EBE5D7 8.654%, #FFFFFA 50%)',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* ── Custom header ── */}
      <header className="flex items-center px-4 py-3 relative flex-shrink-0">
        <button
          onClick={() => navigate(-1)}
          className="text-[#6B5240] cursor-pointer bg-transparent border-none p-2 -ml-1 flex items-center justify-center"
          style={{ fontSize: '22px', lineHeight: 1 }}
        >
          ←
        </button>
        <div className="absolute left-1/2 -translate-x-1/2">
          <img src="/logo.svg" alt="향기도예" style={{ width: '67px', height: 'auto' }} />
        </div>
      </header>

      {/* ── Main content ── */}
      <div className="flex-1 max-w-lg mx-auto w-full">

        {/* ── 상단 섹션 ── */}
        <div className="px-6 pt-4 pb-6 text-center">
          {/* 소라벨 */}
          <p style={{ fontFamily: 'Pretendard, sans-serif', fontWeight: 500, fontSize: '13px', color: '#000', marginBottom: '8px' }}>
            {L('나와 어울리는 도자기는?', 'Which ceramic suits me?')}
          </p>

          {/* 태그라인 */}
          <p style={{ fontFamily: 'Pretendard, sans-serif', fontWeight: 400, fontSize: '15px', color: '#544232', marginBottom: '6px' }}>
            {d.tagline}
          </p>

          {/* 제품명 */}
          <h1
            style={{ fontFamily: 'Pretendard, sans-serif', fontWeight: 500, fontSize: '23px', color: '#544232', marginBottom: '24px', lineHeight: 1.3 }}
          >
            {d.productName}
          </h1>

          {/* 메인 이미지 컨테이너 — 전체 이미지 가운데 표시 */}
          <div
            className="mx-auto mb-8 rounded-[8px] overflow-hidden"
            style={{ width: '200px', height: '200px', background: '#FFFFFF', border: '1px solid #A0927A', boxShadow: '0px 2px 4px 1px rgba(204,188,159,0.25)' }}
          >
            {resultImageUrl ? (
              <img
                src={hqUrl(resultImageUrl)}
                alt={d.productName}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '36px', opacity: 0.25 }}>🏺</span>
              </div>
            )}
          </div>

          {/* 설명 텍스트 */}
          <p
            style={{
              fontFamily: 'Pretendard, sans-serif',
              fontWeight: 400,
              fontSize: '12px',
              color: '#a0927a',
              whiteSpace: 'pre-line',
              textAlign: 'center',
              lineHeight: 1.8,
            }}
          >
            {d.desc}
          </p>
        </div>

        {/* ── 정조 정신 섹션 ── */}
        <div className="px-6 pt-10 pb-8 text-center">
          {/* 라벨 */}
          <p style={{ fontFamily: 'Pretendard, sans-serif', fontWeight: 500, fontSize: '12px', color: '#544232', marginBottom: '16px' }}>
            {L('당신의 도자기에 깃든 정조의 정신', "The spirit of Jeongjo in your ceramic")}
          </p>

          {/* 책 이미지 박스 — 텍스트 항상 중앙 오버레이 */}
          <div
            className="mx-auto rounded-lg overflow-hidden mt-4 relative"
            style={{ maxWidth: '280px', aspectRatio: '4/3', background: '#E8DCC8' }}
          >
            {bookImageUrl && (
              <img
                src={hqUrl(bookImageUrl)}
                alt={d.jeongjoTitle}
                className="w-full h-full"
                style={{ objectFit: 'contain' }}
              />
            )}

            {/* 텍스트 — 항상 중앙 정렬 */}
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
              <p
                className="font-myeongjo font-bold"
                style={{ fontSize: '20px', color: '#3D2B1F', marginBottom: '8px' }}
              >
                {d.jeongjoTitle}
              </p>
              <p
                style={{
                  fontSize: '13px',
                  color: '#5A3E2B',
                  whiteSpace: 'pre-line',
                  textAlign: 'center',
                  lineHeight: 1.7,
                }}
              >
                {d.jeongjoDesc}
              </p>
            </div>
          </div>
        </div>

        {/* ── 같이 쓰기 좋은 아이템 섹션 ── */}
        <div
          className="px-6 py-10"
          style={{ background: '#A0927A' }}
        >
          {/* pill 라벨 */}
          <div className="flex justify-center mb-8">
            <span
              style={{
                display: 'inline-block',
                border: '1px solid #CCBC9F',
                color: '#FFFFFA',
                fontSize: '15px',
                fontWeight: 500,
                fontFamily: 'Pretendard, sans-serif',
                borderRadius: '9999px',
                padding: '8px 24px',
              }}
            >
              {L('같이 쓰기 좋은 아이템', 'Great items to use together')}
            </span>
          </div>

          {/* 2열 그리드 */}
          <div className="grid grid-cols-2 gap-4">
            {(d.relatedNames ?? []).map((name, i) => (
              <div
                key={i}
                className="rounded-[8px] overflow-hidden"
                style={{ background: '#FFFFFA' }}
              >
                {/* 상단: 이미지 */}
                <div
                  className="relative"
                  style={{ aspectRatio: '1 / 1', background: '#FFFFFA' }}
                >
                  {relatedImages[i] ? (
                    <img
                      src={hqUrl(relatedImages[i])}
                      alt={name}
                      className="absolute inset-0 w-full h-full object-contain"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span style={{ fontSize: '36px', opacity: 0.2 }}>🏺</span>
                    </div>
                  )}
                </div>
                {/* 하단: 이름 */}
                <div
                  className="py-2 text-center"
                  style={{ fontFamily: 'Pretendard, sans-serif', fontWeight: 500, fontSize: '15px', color: '#544232' }}
                >
                  {name}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── 버튼 섹션 ── */}
        <div className="px-6 py-8 space-y-3 max-w-lg mx-auto">
          <button
            onClick={handleShare}
            className="w-full cursor-pointer"
            style={{
              padding: '16px',
              borderRadius: '9999px',
              border: '1px solid #CCBC9F',
              color: '#544232',
              fontSize: '20px',
              fontWeight: 500,
              background: 'transparent',
            }}
          >
            {L('내 결과 공유하기', 'Share My Result')}
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full cursor-pointer"
            style={{
              padding: '16px',
              borderRadius: '9999px',
              border: '1px solid #CCBC9F',
              color: '#544232',
              fontSize: '20px',
              fontWeight: 500,
              background: 'transparent',
            }}
          >
            {L('더 많은 제품 보러가기 →', 'Browse more products →')}
          </button>
        </div>

      </div>
    </div>
  );
}
