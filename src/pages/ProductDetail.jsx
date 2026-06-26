import { useParams, useNavigate } from 'react-router-dom';
import { useCategories } from '../hooks/useCategories';
import { hqUrl } from '../utils/cloudinary';
import Footer from '../components/Footer';

export default function ProductDetail({ lang }) {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const { categories, loading } = useCategories();
  const cat = categories.find(c => c.id === categoryId);
  const L = (ko, en) => lang === 'ko' ? ko : en;

  if (loading) {
    return (
      <main className="min-h-svh bg-base flex items-center justify-center">
        <div className="w-5 h-5 border border-subtle border-t-gold/40 rounded-full animate-spin" />
      </main>
    );
  }

  if (!cat) {
    return (
      <main className="min-h-svh bg-base flex items-center justify-center">
        <div className="text-center">
          <p className="text-stext mb-4">{L('페이지를 찾을 수 없습니다.', 'Page not found.')}</p>
          <button onClick={() => navigate('/')}
            className="border border-subtle text-mtext px-6 py-2 rounded-sm text-sm
              cursor-pointer bg-transparent hover:border-gold/30 transition-colors">
            {L('홈으로', 'Home')}
          </button>
        </div>
      </main>
    );
  }

  const hasSubs = cat.subcategories && cat.subcategories.length > 0;
  const hasFlat = (cat.products ?? []).length > 0;

  return (
    <>
      <main className="min-h-svh bg-base text-ptext">

        {/* ── Sticky header ── */}
        <header
          className="sticky top-0 z-50 bg-base border-b border-subtle"
          style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
        >
          <div className="max-w-5xl mx-auto px-4 flex items-center gap-3 h-[52px]">
            <button
              onClick={() => {
                navigate('/');
                setTimeout(() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }), 80);
              }}
              className="flex items-center gap-3 text-ptext hover:text-mtext transition-colors
                bg-transparent border-none cursor-pointer p-0"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                <path d="M15 6L9 12L15 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-[16px]">
                {lang === 'ko' ? cat.ko : cat.en}
              </span>
            </button>
          </div>
        </header>

        {/* ── Content ── */}
        <div className="max-w-5xl mx-auto px-4 py-6">

          {hasSubs ? (
            /* Subcategory sections */
            cat.subcategories.map(sub => {
              const prods = sub.products ?? [];
              return (
                <section key={sub.id} className="mb-10">
                  <p className="text-mtext text-[16px] mb-3">
                    {lang === 'ko' ? sub.nameKo : (sub.nameEn || sub.nameKo)}
                  </p>

                  {prods.length === 0 ? (
                    <p className="text-[12px] text-stext py-6 text-center">
                      {L('등록된 제품이 없습니다.', 'No products yet.')}
                    </p>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 sm:gap-3">
                      {prods.map(product => (
                        <ProductCard key={product.id} product={product} lang={lang} />
                      ))}
                    </div>
                  )}
                </section>
              );
            })
          ) : hasFlat ? (
            /* Flat product grid (legacy) */
            <section className="mb-10">
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 sm:gap-3">
                {(cat.products ?? []).map(product => (
                  <ProductCard key={product.id} product={product} lang={lang} />
                ))}
              </div>
            </section>
          ) : (
            <p className="text-[12px] text-stext py-16 text-center">
              {L('등록된 제품이 없습니다.', 'No products yet.')}
            </p>
          )}

          {/* Other categories */}
          <div className="mt-8 pt-8 border-t border-subtle">
            <p className="font-en text-[10px] tracking-[0.3em] uppercase text-stext mb-4">
              {L('다른 카테고리', 'Other Categories')}
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.filter(c => c.id !== categoryId).map(c => (
                <button key={c.id}
                  onClick={() => navigate(`/products/${c.id}`)}
                  className="border border-subtle text-mtext text-[12px] px-4 py-1.5 rounded-sm
                    hover:border-gold/30 hover:text-gold transition-colors
                    cursor-pointer bg-transparent">
                  {lang === 'ko' ? c.ko : c.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer lang={lang} />
    </>
  );
}

function ProductCard({ product, lang }) {
  const hasImage = !!product.imageUrl;
  return (
    <div className="group">
      <div
        className="aspect-square rounded-[3px] overflow-hidden mb-2"
        style={{
          border: hasImage ? '1px solid #A0927A' : '1px solid #EBE5D7',
          backgroundColor: hasImage ? '#FFFFFF' : '#FFFFFA',
          boxShadow: hasImage ? '0px 2px 4px 1px rgba(204,188,159,0.25)' : 'none',
        }}
      >
        {hasImage && (
          <img
            src={hqUrl(product.imageUrl)}
            alt={lang === 'ko' ? product.nameKo : product.nameEn}
            className="w-full h-full object-contain"
          />
        )}
      </div>
      <p className="text-[12px] text-ptext leading-snug text-center">
        {lang === 'ko' ? product.nameKo : product.nameEn}
      </p>
    </div>
  );
}
