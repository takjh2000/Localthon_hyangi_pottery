import { useNavigate } from 'react-router-dom';
import { useCategories } from '../hooks/useCategories';
import { hqUrl } from '../utils/cloudinary';
import { useSiteContent } from '../hooks/useSiteContent';

export default function Products({ lang }) {
  const navigate = useNavigate();
  const { categories } = useCategories();
  const content = useSiteContent();
  const L = (ko, en) => lang === 'ko' ? ko : en;

  return (
    <main className="min-h-svh bg-base text-ptext" style={{ paddingTop: '96px' }}>

      {/* ── 섹션 헤딩 ── */}
      <div className="px-5 pt-8 pb-6">
        <p className="font-en text-[10px] tracking-[0.35em] uppercase text-gold/50 mb-2">
          {L('제품', 'Products')}
        </p>
        <h1 className="font-myeongjo text-2xl font-normal text-ptext leading-snug">
          {content.products?.headingKo && lang === 'ko'
            ? content.products.headingKo
            : content.products?.headingEn && lang === 'en'
            ? content.products.headingEn
            : L('손에 올려보고 싶은 작은 그릇들', "Small vessels you'll want to hold")}
        </h1>
        {(content.products?.subKo || content.products?.subEn) && (
          <p className="text-[13px] text-mtext leading-relaxed mt-3">
            {lang === 'ko' ? content.products.subKo : content.products.subEn}
          </p>
        )}
      </div>

      {/* ── 카테고리 2열 그리드 ── */}
      <div className="px-5 pb-16">
        <div className="grid grid-cols-2 gap-x-4 gap-y-10">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => navigate(`/products/${cat.id}`)}
              className="text-left bg-transparent border-none cursor-pointer p-0 group"
            >
              {/* 이미지 영역 — 플로팅 스타일 */}
              <div className="w-full flex items-center justify-center mb-3"
                style={{ height: '50vw', maxHeight: '220px' }}>
                {cat.imageUrl ? (
                  <img
                    src={hqUrl(cat.imageUrl)}
                    alt={lang === 'ko' ? cat.ko : cat.en}
                    className="max-h-full object-contain transition-transform duration-500
                      group-hover:scale-105"
                    style={{ maxWidth: '85%' }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-4xl opacity-10">🏺</span>
                  </div>
                )}
              </div>

              {/* 카테고리명 */}
              <p className="text-[12px] text-ptext text-center leading-snug mb-1">
                {lang === 'ko' ? cat.ko : cat.en}
              </p>

              {/* 짧은 설명 — 2줄 clamp */}
              <p
                className="text-[11px] text-ptext text-center leading-[1.7]"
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
          ))}
        </div>
      </div>
    </main>
  );
}
