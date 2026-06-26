import { useState, useEffect, useRef } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { defaultContent } from '../hooks/useSiteContent';
import { MBTI_TYPE_LABELS } from '../hooks/useMbtiImages';

/* ── Cloudinary 설정 ── */
const CLOUDINARY_CLOUD  = 'daib0sebt';
const CLOUDINARY_PRESET = 'lor7a0bk';
import { categories as staticCategories } from '../data/productData';

/* ── 유틸 ── */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/* ── 로그인 화면 ── */
function LoginScreen() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setError('이메일 또는 비밀번호가 올바르지 않습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-svh bg-base flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <p className="font-en text-[10px] tracking-[0.4em] uppercase text-gold/50 mb-2 text-center">
          Hyangi Pottery
        </p>
        <h1 className="font-myeongjo text-2xl text-ptext text-center mb-10">
          관리자 로그인
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] text-stext mb-1.5 tracking-wider">이메일</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full bg-card border border-subtle rounded-sm px-4 py-3
                text-[14px] text-ptext outline-none focus:border-gold/40 transition-colors"
              placeholder="admin@example.com"
            />
          </div>
          <div>
            <label className="block text-[11px] text-stext mb-1.5 tracking-wider">비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full bg-card border border-subtle rounded-sm px-4 py-3
                text-[14px] text-ptext outline-none focus:border-gold/40 transition-colors"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-red-400 text-[12px]">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold text-base py-3 rounded-sm text-sm tracking-wider
              hover:bg-gold/80 transition-colors disabled:opacity-50 cursor-pointer border-none font-sans"
          >
            {loading ? '로그인 중…' : '로그인'}
          </button>
        </form>
      </div>
    </main>
  );
}

/* ── 제품 추가/수정 모달 ── */
function ProductModal({ product, categoryId, onClose, onSaved }) {
  const [nameKo, setNameKo]             = useState(product?.nameKo ?? '');
  const [nameEn, setNameEn]             = useState(product?.nameEn ?? '');
  const [imageFile, setImageFile]       = useState(null);
  const [preview, setPreview]           = useState(product?.imageUrl ?? '');
  const [imageCleared, setImageCleared] = useState(false);
  const [saving, setSaving]             = useState(false);
  const fileRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setImageCleared(false);
  };

  const handleClearImage = () => {
    setImageFile(null);
    setPreview('');
    setImageCleared(true);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      let imageUrl = imageCleared ? '' : (product?.imageUrl ?? '');

      if (imageFile) {
        const formData = new FormData();
        formData.append('file', imageFile);
        formData.append('upload_preset', CLOUDINARY_PRESET);
        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`,
          { method: 'POST', body: formData }
        );
        const data = await res.json();
        imageUrl = data.secure_url;
      }

      onSaved({ id: product?.id ?? uid(), nameKo: nameKo.trim(), nameEn: nameEn.trim(), imageUrl });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div className="bg-base border border-subtle rounded-sm w-full max-w-md p-6">
        <h2 className="font-myeongjo text-xl text-ptext mb-6">
          {product ? '제품 수정' : '제품 추가'}
        </h2>

        {/* 이미지 업로드 */}
        <div
          className="aspect-[4/3] bg-card border border-subtle rounded-sm mb-5
            relative flex flex-col items-center justify-center gap-2 cursor-pointer
            hover:border-gold/30 transition-colors overflow-hidden"
          onClick={() => fileRef.current?.click()}
        >
          {preview ? (
            <img src={preview} alt="preview" className="absolute inset-0 w-full h-full object-contain" />
          ) : (
            <>
              <span className="text-3xl opacity-20">🏺</span>
              <span className="text-[11px] text-stext tracking-wider">클릭하여 사진 선택</span>
            </>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*"
          className="hidden" onChange={handleFileChange} />

        {/* 사진 삭제 버튼 */}
        {preview && (
          <button
            onClick={handleClearImage}
            className="w-full mb-4 border border-red-400/30 text-red-400/70 text-[12px]
              py-1.5 rounded-sm hover:border-red-400/60 hover:text-red-400
              transition-colors cursor-pointer bg-transparent"
          >
            사진 삭제
          </button>
        )}

        {/* 이름 입력 */}
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-[11px] text-stext mb-1.5 tracking-wider">이름 (한국어)</label>
            <input
              value={nameKo}
              onChange={e => setNameKo(e.target.value)}
              className="w-full bg-card border border-subtle rounded-sm px-4 py-2.5
                text-[14px] text-ptext outline-none focus:border-gold/40 transition-colors"
              placeholder="야생화 컵"
            />
          </div>
          <div>
            <label className="block text-[11px] text-stext mb-1.5 tracking-wider">이름 (English)</label>
            <input
              value={nameEn}
              onChange={e => setNameEn(e.target.value)}
              className="w-full bg-card border border-subtle rounded-sm px-4 py-2.5
                text-[14px] text-ptext outline-none focus:border-gold/40 transition-colors"
              placeholder="Wildflower Cup"
            />
          </div>
        </div>

        {/* 버튼 */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-subtle text-stext py-2.5 rounded-sm text-sm
              hover:border-gold/30 transition-colors cursor-pointer bg-transparent"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 bg-gold text-base py-2.5 rounded-sm text-sm
              hover:bg-gold/80 transition-colors disabled:opacity-50 cursor-pointer border-none"
          >
            {saving ? '저장 중…' : '저장'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── 카테고리 추가/수정 모달 ── */
function CategoryModal({ category, maxOrder, onClose, onSaved }) {
  const isEdit = !!category;
  const [ko,     setKo]     = useState(category?.ko     ?? '');
  const [en,     setEn]     = useState(category?.en     ?? '');
  const [descKo, setDescKo] = useState(category?.descKo ?? '');
  const [descEn, setDescEn] = useState(category?.descEn ?? '');
  const [featKo, setFeatKo] = useState((category?.featuresKo ?? []).join('\n'));
  const [featEn, setFeatEn] = useState((category?.featuresEn ?? []).join('\n'));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!ko.trim()) return;
    setSaving(true);
    try {
      const id    = category?.id ?? uid();
      const order = category?.order ?? (maxOrder + 1);
      const data  = {
        id,
        order,
        ko:          ko.trim(),
        en:          en.trim(),
        descKo:      descKo.trim(),
        descEn:      descEn.trim(),
        featuresKo:  featKo.split('\n').map(s => s.trim()).filter(Boolean),
        featuresEn:  featEn.split('\n').map(s => s.trim()).filter(Boolean),
        products:    category?.products    ?? [],
        coverImageUrl: category?.coverImageUrl ?? '',
      };
      await setDoc(doc(db, 'categories', id), data, { merge: true });
      onSaved(id);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 overflow-y-auto"
      style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div className="bg-base border border-subtle rounded-sm w-full max-w-lg p-6 my-8">
        <h2 className="font-myeongjo text-xl text-ptext mb-6">
          {isEdit ? '카테고리 수정' : '카테고리 추가'}
        </h2>

        <div className="space-y-3 mb-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-[10px] text-stext mb-1 tracking-widest uppercase">이름 (한국어) *</label>
              <input value={ko} onChange={e => setKo(e.target.value)}
                className="w-full bg-card border border-subtle rounded-sm px-3 py-2 text-[13px] text-ptext
                  outline-none focus:border-gold/40"
                placeholder="예: 컵" />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] text-stext mb-1 tracking-widest uppercase">Name (English)</label>
              <input value={en} onChange={e => setEn(e.target.value)}
                className="w-full bg-card border border-subtle rounded-sm px-3 py-2 text-[13px] text-ptext
                  outline-none focus:border-gold/40"
                placeholder="e.g. Cups" />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-stext mb-1 tracking-widest uppercase">설명 (한국어)</label>
            <textarea value={descKo} onChange={e => setDescKo(e.target.value)} rows={2}
              className="w-full bg-card border border-subtle rounded-sm px-3 py-2 text-[13px] text-ptext
                outline-none focus:border-gold/40 resize-y"
              placeholder="카테고리 설명 (홈페이지 제품 섹션에 표시)" />
          </div>
          <div>
            <label className="block text-[10px] text-stext mb-1 tracking-widest uppercase">Description (English)</label>
            <textarea value={descEn} onChange={e => setDescEn(e.target.value)} rows={2}
              className="w-full bg-card border border-subtle rounded-sm px-3 py-2 text-[13px] text-ptext
                outline-none focus:border-gold/40 resize-y" />
          </div>

          <div>
            <label className="block text-[10px] text-stext mb-1 tracking-widest uppercase">특징 (한국어) — 한 줄에 하나씩</label>
            <textarea value={featKo} onChange={e => setFeatKo(e.target.value)} rows={3}
              className="w-full bg-card border border-subtle rounded-sm px-3 py-2 text-[13px] text-ptext
                outline-none focus:border-gold/40 resize-y"
              placeholder={"손 성형 또는 물레 성형\n자연 유약 사용"} />
          </div>
          <div>
            <label className="block text-[10px] text-stext mb-1 tracking-widest uppercase">Features (English) — one per line</label>
            <textarea value={featEn} onChange={e => setFeatEn(e.target.value)} rows={3}
              className="w-full bg-card border border-subtle rounded-sm px-3 py-2 text-[13px] text-ptext
                outline-none focus:border-gold/40 resize-y"
              placeholder={"Hand-built or wheel-thrown\nNatural glaze"} />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose}
            className="flex-1 border border-subtle text-stext py-2.5 rounded-sm text-sm
              hover:border-gold/30 transition-colors cursor-pointer bg-transparent">
            취소
          </button>
          <button onClick={handleSave} disabled={saving || !ko.trim()}
            className="flex-1 bg-gold text-base py-2.5 rounded-sm text-sm
              hover:bg-gold/80 transition-colors disabled:opacity-50 cursor-pointer border-none">
            {saving ? '저장 중…' : '저장'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Cloudinary 업로드 공통 함수 ── */
async function uploadToCloudinary(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_PRESET);
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`,
    { method: 'POST', body: formData }
  );
  const data = await res.json();
  return data.secure_url;
}

/* ──────────────────────────────────────────────
   홈페이지 내용 편집기 — 공통 UI 헬퍼
────────────────────────────────────────────── */
function FieldInput({ label, value, onChange }) {
  return (
    <div className="mb-3">
      <label className="block text-[10px] text-stext mb-1 tracking-widest uppercase">{label}</label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-base border border-subtle rounded-sm px-3 py-2 text-[13px] text-ptext
          outline-none focus:border-gold/40 transition-colors"
      />
    </div>
  );
}

function FieldTextarea({ label, value, onChange, rows = 3 }) {
  return (
    <div className="mb-3">
      <label className="block text-[10px] text-stext mb-1 tracking-widest uppercase">{label}</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        className="w-full bg-base border border-subtle rounded-sm px-3 py-2 text-[13px] text-ptext
          outline-none focus:border-gold/40 transition-colors resize-y"
      />
    </div>
  );
}

/* ── 이미지 업로드 박스 ── */
function ImageUploadBox({ preview, imgRef, onFileChange, onClear }) {
  return (
    <div>
      <div
        className="bg-card border border-subtle rounded-sm cursor-pointer overflow-hidden
          relative flex flex-col items-center justify-center gap-2 text-stext
          hover:border-gold/30 transition-colors"
        style={{ aspectRatio: '4/3', maxWidth: '260px' }}
        onClick={() => imgRef.current?.click()}
      >
        {preview ? (
          <img src={preview} alt="사진" className="absolute inset-0 w-full h-full object-contain" />
        ) : (
          <>
            <span className="text-3xl opacity-20">🏺</span>
            <span className="text-[11px] text-stext tracking-wider">클릭하여 사진 선택</span>
          </>
        )}
      </div>
      <input ref={imgRef} type="file" accept="image/*" hidden
        onChange={e => { if (e.target.files[0]) onFileChange(e.target.files[0]); }} />
      {preview && (
        <button
          onClick={onClear}
          className="mt-2 border border-red-400/30 text-red-400/70 text-[11px]
            px-4 py-1.5 rounded-sm hover:border-red-400/60 hover:text-red-400
            transition-colors cursor-pointer bg-transparent block"
        >
          사진 삭제
        </button>
      )}
    </div>
  );
}

function SectionBlock({ title, onSave, saving, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-subtle rounded-sm mb-3 overflow-hidden">
      <button
        className="w-full px-5 py-4 flex justify-between items-center text-left cursor-pointer bg-transparent"
        onClick={() => setOpen(o => !o)}
      >
        <span className="font-myeongjo text-base text-ptext">{title}</span>
        <span className="text-stext text-[12px]">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-5 pb-5 pt-4 border-t border-subtle">
          {children}
          <button
            onClick={onSave}
            disabled={saving}
            className="mt-3 bg-gold text-base px-6 py-2 rounded-sm text-sm
              hover:bg-gold/80 disabled:opacity-50 cursor-pointer border-none"
          >
            {saving ? '저장 중…' : '저장'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ── 홈페이지 내용 편집기 ── */
function ContentEditor() {
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(''); // 저장 중인 섹션 키

  /* 각 섹션 로컬 상태 (기본값으로 초기화) */
  const [hero,        setHero]        = useState(defaultContent.hero);
  const [brandValues, setBrandValues] = useState(defaultContent.brandValues);
  const [bvImages,    setBvImages]    = useState(
    defaultContent.brandValues.map(() => ({ file: null, preview: '', cleared: false }))
  );
  const bvImgRefs = useRef([]);
  const [philosophy,  setPhilosophy]  = useState(defaultContent.philosophy);
  const [process,     setProcess]     = useState(defaultContent.process);
  const [products,    setProducts]    = useState(defaultContent.products);
  const [experience,  setExperience]  = useState(defaultContent.experience);
  const [cta,         setCta]         = useState(defaultContent.cta);
  const [sns,         setSns]         = useState(defaultContent.sns);
  const [header,      setHeader]      = useState(defaultContent.header);

  /* 이미지 상태 — 도자기 유형 테스트 CTA 그리드 이미지 (단일) */
  const testCtaImgRef = useRef(null);
  const [testCtaGrid, setTestCtaGrid] = useState({ file: null, preview: '', cleared: false });
  const [testCtaParticipantText, setTestCtaParticipantText] = useState('지금 바로 시작해보세요');

  /* 이미지 상태 — 히어로 */
  const heroImgRef = useRef(null);
  const [heroPreview,  setHeroPreview]  = useState('');
  const [heroFile,     setHeroFile]     = useState(null);
  const [heroCleared,  setHeroCleared]  = useState(false);

  /* 이미지 상태 — 히어로 썸네일 3개 */
  const thumbRefs = useRef([null, null, null]);
  const [thumbs, setThumbs] = useState([
    { file: null, preview: '', cleared: false },
    { file: null, preview: '', cleared: false },
    { file: null, preview: '', cleared: false },
  ]);

  /* 이미지 상태 — 헤더 로고 */
  const headerLogoRef = useRef(null);
  const [headerLogoPreview, setHeaderLogoPreview] = useState('');
  const [headerLogoFile,    setHeaderLogoFile]    = useState(null);
  const [headerLogoCleared, setHeaderLogoCleared] = useState(false);

  /* 이미지 상태 — 철학 배너 */
  const philoImgRef = useRef(null);
  const [philoPreview, setPhiloPreview] = useState('');
  const [philoFile,    setPhiloFile]    = useState(null);
  const [philoCleared, setPhiloCleared] = useState(false);

  /* 이미지 상태 — 해피피쉬 로고 */
  const logoImgRef = useRef(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [logoFile,    setLogoFile]    = useState(null);
  const [logoCleared, setLogoCleared] = useState(false);

  /* 최초 Firestore 데이터 로드 */
  useEffect(() => {
    getDoc(doc(db, 'siteContent', 'home')).then((snap) => {
      if (snap.exists()) {
        const d = snap.data();
        if (d.hero) {
          setHero(v => ({ ...v, ...d.hero }));
          setHeroPreview(d.hero.imageUrl ?? '');
          if (d.hero.thumbs) {
            setThumbs(d.hero.thumbs.map(url => ({ file: null, preview: url ?? '', cleared: false })));
          }
        }
        if (d.brandValues) {
          setBrandValues(d.brandValues);
          setBvImages(d.brandValues.map(v => ({ file: null, preview: v.imageUrl ?? '', cleared: false })));
        }
        if (d.philosophy) {
          setPhilosophy(v => ({ ...v, ...d.philosophy }));
          setPhiloPreview(d.philosophy.imageUrl ?? '');
          setLogoPreview(d.philosophy.logoUrl ?? '');
        }
        if (d.process) setProcess(v => ({
          headingKo: d.process.headingKo ?? v.headingKo,
          headingEn: d.process.headingEn ?? v.headingEn,
          steps:     d.process.steps     ?? v.steps,
        }));
        if (d.products)   setProducts(v   => ({ ...v, ...d.products }));
        if (d.experience) setExperience(v => ({
          headingKo: d.experience.headingKo ?? v.headingKo,
          headingEn: d.experience.headingEn ?? v.headingEn,
          programs:  d.experience.programs  ?? v.programs,
        }));
        if (d.cta) setCta(v => ({ ...v, ...d.cta }));
        if (d.testCta?.gridImage !== undefined) {
          setTestCtaGrid({ file: null, preview: d.testCta.gridImage ?? '', cleared: false });
        }
        if (d.testCta?.participantText !== undefined) {
          setTestCtaParticipantText(d.testCta.participantText ?? '');
        }
        if (d.sns) setSns(v => ({ ...v, ...d.sns }));
        if (d.header) {
          setHeader(v => ({
            logoUrl:  d.header.logoUrl  ?? v.logoUrl,
            navItems: d.header.navItems ?? v.navItems,
          }));
          setHeaderLogoPreview(d.header.logoUrl ?? '');
        }
      }
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);

  /* 브랜드 가치 저장 (이미지 포함) */
  const saveBrandValues = async () => {
    setSaving('brandValues');
    try {
      const updated = await Promise.all(
        brandValues.map(async (v, i) => {
          const { file, cleared } = bvImages[i];
          let imageUrl = cleared ? '' : (v.imageUrl ?? '');
          if (file) {
            imageUrl = await uploadToCloudinary(file);
          }
          return { ...v, imageUrl };
        })
      );
      setBrandValues(updated);
      setBvImages(updated.map(v => ({ file: null, preview: v.imageUrl ?? '', cleared: false })));
      bvImgRefs.current.forEach(ref => { if (ref) ref.value = ''; });
      await setDoc(doc(db, 'siteContent', 'home'), { brandValues: updated }, { merge: true });
    } finally { setSaving(''); }
  };

  /* 일반 섹션 저장 */
  const save = async (key, data) => {
    setSaving(key);
    try {
      await setDoc(doc(db, 'siteContent', 'home'), { [key]: data }, { merge: true });
    } finally {
      setSaving('');
    }
  };

  /* 히어로 섹션 저장 (텍스트 + 메인 이미지 + 썸네일 3개) */
  const saveHero = async () => {
    setSaving('hero');
    try {
      let imageUrl = heroCleared ? '' : heroPreview;
      if (heroFile) {
        imageUrl = await uploadToCloudinary(heroFile);
        setHeroPreview(imageUrl);
        setHeroFile(null);
        if (heroImgRef.current) heroImgRef.current.value = '';
      }
      setHeroCleared(false);

      /* 썸네일 3개 업로드 */
      const uploadedThumbs = await Promise.all(
        thumbs.map(async (t, i) => {
          if (t.cleared) return '';
          if (t.file) return await uploadToCloudinary(t.file);
          return t.preview;
        })
      );
      setThumbs(uploadedThumbs.map(url => ({ file: null, preview: url, cleared: false })));
      thumbRefs.current.forEach(r => { if (r) r.value = ''; });

      await setDoc(doc(db, 'siteContent', 'home'),
        { hero: { ...hero, imageUrl, thumbs: uploadedThumbs } }, { merge: true });
    } finally { setSaving(''); }
  };

  /* 헤더 섹션 저장 (로고 이미지 + 네비게이션 텍스트) */
  const saveHeader = async () => {
    setSaving('header');
    try {
      let logoUrl = headerLogoCleared ? '' : headerLogoPreview;
      if (headerLogoFile) {
        logoUrl = await uploadToCloudinary(headerLogoFile);
        setHeaderLogoPreview(logoUrl);
        setHeaderLogoFile(null);
        if (headerLogoRef.current) headerLogoRef.current.value = '';
      }
      setHeaderLogoCleared(false);

      await setDoc(doc(db, 'siteContent', 'home'),
        { header: { ...header, logoUrl } }, { merge: true });
    } finally { setSaving(''); }
  };

  /* 도자기 유형 테스트 CTA 저장 */
  const saveTestCta = async () => {
    setSaving('testCta');
    try {
      let gridImage = testCtaGrid.cleared ? '' : testCtaGrid.preview;
      if (testCtaGrid.file) {
        gridImage = await uploadToCloudinary(testCtaGrid.file);
        setTestCtaGrid({ file: null, preview: gridImage, cleared: false });
      }
      if (testCtaImgRef.current) testCtaImgRef.current.value = '';
      await setDoc(doc(db, 'siteContent', 'home'),
        { testCta: { gridImage, participantText: testCtaParticipantText } }, { merge: true });
    } finally { setSaving(''); }
  };

  /* 철학 섹션 저장 (텍스트 + 배너 이미지 + 로고) */
  const savePhilosophy = async () => {
    setSaving('philosophy');
    try {
      let imageUrl = philoCleared ? '' : philoPreview;
      if (philoFile) {
        imageUrl = await uploadToCloudinary(philoFile);
        setPhiloPreview(imageUrl);
        setPhiloFile(null);
        if (philoImgRef.current) philoImgRef.current.value = '';
      }
      setPhiloCleared(false);

      let logoUrl = logoCleared ? '' : logoPreview;
      if (logoFile) {
        logoUrl = await uploadToCloudinary(logoFile);
        setLogoPreview(logoUrl);
        setLogoFile(null);
        if (logoImgRef.current) logoImgRef.current.value = '';
      }
      setLogoCleared(false);

      await setDoc(doc(db, 'siteContent', 'home'),
        { philosophy: { ...philosophy, imageUrl, logoUrl } }, { merge: true });
    } finally { setSaving(''); }
  };

  if (!loaded) {
    return <p className="text-stext text-[13px] text-center py-12">로딩 중…</p>;
  }

  return (
    <div>
      <p className="text-[12px] text-stext mb-6 leading-relaxed bg-card border border-subtle rounded-sm px-4 py-3">
        섹션을 클릭해서 펼친 뒤, 수정 후 <strong className="text-mtext">저장</strong> 버튼을 눌러주세요.
        홈페이지에 즉시 반영됩니다.
      </p>

      {/* ① 히어로 */}
      <SectionBlock title="① 히어로 — 메인 문구 + 사진" onSave={saveHero} saving={saving === 'hero'}>
        <FieldInput
          label="제목 (한국어)"
          value={hero.titleKo}
          onChange={v => setHero(h => ({ ...h, titleKo: v }))}
        />
        <FieldInput
          label="Title (English)"
          value={hero.titleEn}
          onChange={v => setHero(h => ({ ...h, titleEn: v }))}
        />
        <FieldTextarea
          label="부제목 (한국어) — 줄바꿈 가능"
          value={hero.subKo}
          onChange={v => setHero(h => ({ ...h, subKo: v }))}
        />
        <FieldTextarea
          label="Subtitle (English)"
          value={hero.subEn}
          onChange={v => setHero(h => ({ ...h, subEn: v }))}
        />
        <div className="mt-4 pt-4 border-t border-subtle/50">
          <p className="text-[10px] text-stext mb-2 tracking-widest uppercase">히어로 사진 (오른쪽)</p>
          <ImageUploadBox
            preview={heroPreview}
            imgRef={heroImgRef}
            onFileChange={f => { setHeroFile(f); setHeroPreview(URL.createObjectURL(f)); setHeroCleared(false); }}
            onClear={() => { setHeroFile(null); setHeroPreview(''); setHeroCleared(true); if (heroImgRef.current) heroImgRef.current.value = ''; }}
          />
        </div>

        {/* 히어로 썸네일 3개 */}
        <div className="mt-4 pt-4 border-t border-subtle/50">
          <p className="text-[10px] text-stext mb-1 tracking-widest uppercase">제품 썸네일 3개 (히어로 하단)</p>
          <p className="text-[11px] text-stext/50 mb-3">히어로 섹션 하단에 가로로 나열되는 작은 사진 3장입니다.</p>
          <div className="flex gap-3">
            {thumbs.map((t, i) => (
              <div key={i} className="flex-1 min-w-0">
                <p className="text-[10px] text-stext/60 mb-1 text-center">{i + 1}</p>
                <ImageUploadBox
                  preview={t.preview}
                  imgRef={{ current: thumbRefs.current[i] }}
                  onFileChange={f => setThumbs(prev => prev.map((x, j) =>
                    j === i ? { file: f, preview: URL.createObjectURL(f), cleared: false } : x
                  ))}
                  onClear={() => {
                    setThumbs(prev => prev.map((x, j) =>
                      j === i ? { file: null, preview: '', cleared: true } : x
                    ));
                    if (thumbRefs.current[i]) thumbRefs.current[i].value = '';
                  }}
                />
                <input
                  ref={el => { thumbRefs.current[i] = el; }}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={e => {
                    if (e.target.files[0]) {
                      const f = e.target.files[0];
                      setThumbs(prev => prev.map((x, j) =>
                        j === i ? { file: f, preview: URL.createObjectURL(f), cleared: false } : x
                      ));
                    }
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </SectionBlock>

      {/* ② 브랜드 가치 */}
      <SectionBlock title="② 브랜드 가치 — 3가지 (이미지 포함)" onSave={saveBrandValues} saving={saving === 'brandValues'}>
        {brandValues.map((v, i) => (
          <div key={i} className="mb-6 pb-6 border-b border-subtle/60 last:border-0 last:mb-0 last:pb-0">
            <p className="text-[10px] text-gold/60 mb-3 tracking-widest uppercase">
              {String(i + 1).padStart(2, '0')} 번째
            </p>
            <FieldInput
              label="소제목 (한국어)"
              value={v.ko}
              onChange={val => setBrandValues(bv => bv.map((x, j) => j === i ? { ...x, ko: val } : x))}
            />
            <FieldInput
              label="Subtitle (English)"
              value={v.en}
              onChange={val => setBrandValues(bv => bv.map((x, j) => j === i ? { ...x, en: val } : x))}
            />
            <FieldTextarea
              label="설명 (한국어) — 줄바꿈 가능"
              value={v.dKo}
              onChange={val => setBrandValues(bv => bv.map((x, j) => j === i ? { ...x, dKo: val } : x))}
            />
            <FieldTextarea
              label="Description (English)"
              value={v.dEn}
              onChange={val => setBrandValues(bv => bv.map((x, j) => j === i ? { ...x, dEn: val } : x))}
            />
            {/* 브랜드 가치 이미지 */}
            <div className="mt-3 pt-3 border-t border-subtle/40">
              <p className="text-[10px] text-stext mb-2 tracking-widest uppercase">사진</p>
              <ImageUploadBox
                preview={bvImages[i]?.preview ?? ''}
                imgRef={{ current: bvImgRefs.current[i] }}
                onFileChange={f => {
                  setBvImages(prev => prev.map((x, j) =>
                    j === i ? { file: f, preview: URL.createObjectURL(f), cleared: false } : x
                  ));
                }}
                onClear={() => {
                  setBvImages(prev => prev.map((x, j) =>
                    j === i ? { file: null, preview: '', cleared: true } : x
                  ));
                  if (bvImgRefs.current[i]) bvImgRefs.current[i].value = '';
                }}
              />
              <input
                ref={el => { bvImgRefs.current[i] = el; }}
                type="file"
                accept="image/*"
                hidden
                onChange={e => {
                  const f = e.target.files[0];
                  if (f) setBvImages(prev => prev.map((x, j) =>
                    j === i ? { file: f, preview: URL.createObjectURL(f), cleared: false } : x
                  ));
                }}
              />
            </div>
          </div>
        ))}
      </SectionBlock>

      {/* ③ 제작 철학 */}
      <SectionBlock title="③ 제작 철학 — 해피피쉬 + 작업 사진" onSave={savePhilosophy} saving={saving === 'philosophy'}>
        <FieldInput
          label="제목 (한국어)"
          value={philosophy.titleKo}
          onChange={v => setPhilosophy(p => ({ ...p, titleKo: v }))}
        />
        <FieldInput
          label="Title (English)"
          value={philosophy.titleEn}
          onChange={v => setPhilosophy(p => ({ ...p, titleEn: v }))}
        />
        <FieldTextarea
          label="본문 (한국어)"
          value={philosophy.bodyKo}
          onChange={v => setPhilosophy(p => ({ ...p, bodyKo: v }))}
          rows={4}
        />
        <FieldTextarea
          label="Body (English)"
          value={philosophy.bodyEn}
          onChange={v => setPhilosophy(p => ({ ...p, bodyEn: v }))}
          rows={4}
        />
        <div className="mt-4 pt-4 border-t border-subtle/50">
          <p className="text-[10px] text-stext mb-2 tracking-widest uppercase">배너 사진 (전체폭 상단)</p>
          <ImageUploadBox
            preview={philoPreview}
            imgRef={philoImgRef}
            onFileChange={f => { setPhiloFile(f); setPhiloPreview(URL.createObjectURL(f)); setPhiloCleared(false); }}
            onClear={() => { setPhiloFile(null); setPhiloPreview(''); setPhiloCleared(true); if (philoImgRef.current) philoImgRef.current.value = ''; }}
          />
        </div>
        <div className="mt-4 pt-4 border-t border-subtle/50">
          <p className="text-[10px] text-stext mb-1 tracking-widest uppercase">해피피쉬 로고 이미지</p>
          <p className="text-[11px] text-stext/50 mb-3">철학 텍스트 아래에 표시되는 정사각형 로고입니다.</p>
          <ImageUploadBox
            preview={logoPreview}
            imgRef={logoImgRef}
            onFileChange={f => { setLogoFile(f); setLogoPreview(URL.createObjectURL(f)); setLogoCleared(false); }}
            onClear={() => { setLogoFile(null); setLogoPreview(''); setLogoCleared(true); if (logoImgRef.current) logoImgRef.current.value = ''; }}
          />
        </div>
      </SectionBlock>

      {/* ④ 제작 과정 */}
      <SectionBlock title="④ 제작 과정 — 4단계 카드" onSave={() => save('process', process)} saving={saving === 'process'}>
        <FieldInput
          label="섹션 제목 (한국어)"
          value={process.headingKo}
          onChange={v => setProcess(p => ({ ...p, headingKo: v }))}
        />
        <FieldInput
          label="Section Title (English)"
          value={process.headingEn}
          onChange={v => setProcess(p => ({ ...p, headingEn: v }))}
        />
        {process.steps.map((s, i) => (
          <div key={i} className="mt-5 mb-3 pb-3 border-b border-subtle/60 last:border-0">
            <p className="text-[10px] text-gold/60 mb-2 tracking-widest uppercase">단계 {s.num}</p>
            <FieldInput
              label="제목 (한국어)"
              value={s.ko}
              onChange={val => setProcess(p => ({ ...p, steps: p.steps.map((x, j) => j === i ? { ...x, ko: val } : x) }))}
            />
            <FieldInput
              label="Title (English)"
              value={s.en}
              onChange={val => setProcess(p => ({ ...p, steps: p.steps.map((x, j) => j === i ? { ...x, en: val } : x) }))}
            />
            <FieldTextarea
              label="설명 (한국어)"
              value={s.dKo}
              onChange={val => setProcess(p => ({ ...p, steps: p.steps.map((x, j) => j === i ? { ...x, dKo: val } : x) }))}
            />
            <FieldTextarea
              label="Description (English)"
              value={s.dEn}
              onChange={val => setProcess(p => ({ ...p, steps: p.steps.map((x, j) => j === i ? { ...x, dEn: val } : x) }))}
            />
          </div>
        ))}
      </SectionBlock>

      {/* ⑤ 제품 소개 텍스트 */}
      <SectionBlock title="⑤ 제품 소개 — 텍스트" onSave={() => save('products', products)} saving={saving === 'products'}>
        <FieldInput
          label="제목 (한국어)"
          value={products.headingKo}
          onChange={v => setProducts(p => ({ ...p, headingKo: v }))}
        />
        <FieldInput
          label="Title (English)"
          value={products.headingEn}
          onChange={v => setProducts(p => ({ ...p, headingEn: v }))}
        />
        <FieldTextarea
          label="부제목 (한국어)"
          value={products.subKo}
          onChange={v => setProducts(p => ({ ...p, subKo: v }))}
        />
        <FieldTextarea
          label="Subtitle (English)"
          value={products.subEn}
          onChange={v => setProducts(p => ({ ...p, subEn: v }))}
        />
      </SectionBlock>

      {/* ⑥ 체험 프로그램 */}
      <SectionBlock title="⑥ 체험 프로그램 — 3가지" onSave={() => save('experience', experience)} saving={saving === 'experience'}>
        <FieldInput
          label="섹션 제목 (한국어)"
          value={experience.headingKo}
          onChange={v => setExperience(e => ({ ...e, headingKo: v }))}
        />
        <FieldInput
          label="Section Title (English)"
          value={experience.headingEn}
          onChange={v => setExperience(e => ({ ...e, headingEn: v }))}
        />
        {experience.programs.map((pr, i) => (
          <div key={i} className="mt-5 mb-3 pb-3 border-b border-subtle/60 last:border-0">
            <p className="text-[10px] text-gold/60 mb-2 tracking-widest uppercase">프로그램 {i + 1}</p>
            <FieldInput
              label="태그 (한국어)"
              value={pr.tagKo}
              onChange={val => setExperience(e => ({ ...e, programs: e.programs.map((x, j) => j === i ? { ...x, tagKo: val } : x) }))}
            />
            <FieldInput
              label="Tag (English)"
              value={pr.tagEn}
              onChange={val => setExperience(e => ({ ...e, programs: e.programs.map((x, j) => j === i ? { ...x, tagEn: val } : x) }))}
            />
            <FieldInput
              label="제목 (한국어)"
              value={pr.titleKo}
              onChange={val => setExperience(e => ({ ...e, programs: e.programs.map((x, j) => j === i ? { ...x, titleKo: val } : x) }))}
            />
            <FieldInput
              label="Title (English)"
              value={pr.titleEn}
              onChange={val => setExperience(e => ({ ...e, programs: e.programs.map((x, j) => j === i ? { ...x, titleEn: val } : x) }))}
            />
            <FieldTextarea
              label="설명 (한국어)"
              value={pr.dKo}
              onChange={val => setExperience(e => ({ ...e, programs: e.programs.map((x, j) => j === i ? { ...x, dKo: val } : x) }))}
            />
            <FieldTextarea
              label="Description (English)"
              value={pr.dEn}
              onChange={val => setExperience(e => ({ ...e, programs: e.programs.map((x, j) => j === i ? { ...x, dEn: val } : x) }))}
            />
          </div>
        ))}
      </SectionBlock>

      {/* ⑦ 도자기 유형 테스트 이미지 */}
      <SectionBlock title="⑦ 도자기 유형 테스트 — 그리드 이미지" onSave={saveTestCta} saving={saving === 'testCta'}>
        <p className="text-[11px] text-stext/50 mb-4">
          홈페이지 테스트 섹션 가운데에 표시되는 이미지입니다. (도자기 그리드 사진 등)
        </p>

        {/* 단일 이미지 업로드 */}
        <div className="flex gap-4 items-start mb-4">
          <div className="w-40 flex-shrink-0">
            <p className="text-[10px] text-stext/60 mb-1.5 text-center">그리드 이미지</p>
            <ImageUploadBox
              preview={testCtaGrid.preview}
              imgRef={testCtaImgRef}
              onFileChange={f => setTestCtaGrid({ file: f, preview: URL.createObjectURL(f), cleared: false })}
              onClear={() => {
                setTestCtaGrid({ file: null, preview: '', cleared: true });
                if (testCtaImgRef.current) testCtaImgRef.current.value = '';
              }}
            />
            <input
              ref={testCtaImgRef}
              type="file"
              accept="image/*"
              hidden
              onChange={e => {
                const f = e.target.files?.[0];
                if (f) setTestCtaGrid({ file: f, preview: URL.createObjectURL(f), cleared: false });
              }}
            />
          </div>
          <div className="flex-1 min-w-0 pt-5">
            <FieldInput
              label="버튼 하단 텍스트"
              value={testCtaParticipantText}
              onChange={v => setTestCtaParticipantText(v)}
              placeholder="예: 지금까지 5,295명이 참여했어요."
            />
          </div>
        </div>
      </SectionBlock>

      {/* ⑧ MBTI CTA */}
      <SectionBlock title="⑧ MBTI CTA 배너" onSave={() => save('cta', cta)} saving={saving === 'cta'}>
        <FieldInput
          label="제목 (한국어)"
          value={cta.titleKo}
          onChange={v => setCta(c => ({ ...c, titleKo: v }))}
        />
        <FieldInput
          label="Title (English)"
          value={cta.titleEn}
          onChange={v => setCta(c => ({ ...c, titleEn: v }))}
        />
        <FieldTextarea
          label="설명 (한국어)"
          value={cta.descKo}
          onChange={v => setCta(c => ({ ...c, descKo: v }))}
        />
        <FieldTextarea
          label="Description (English)"
          value={cta.descEn}
          onChange={v => setCta(c => ({ ...c, descEn: v }))}
        />
      </SectionBlock>

      {/* ⑨ 상단 헤더 */}
      <SectionBlock title="⑨ 상단 헤더 — 로고 · 메뉴 텍스트" onSave={saveHeader} saving={saving === 'header'}>
        {/* 로고 이미지 */}
        <div className="mb-5 pb-5 border-b border-subtle/60">
          <p className="text-[10px] text-stext mb-1 tracking-widest uppercase">로고 이미지</p>
          <p className="text-[11px] text-stext/50 mb-3">
            업로드하지 않으면 기본 SVG 로고가 사용됩니다. PNG · JPG 권장.
          </p>
          <ImageUploadBox
            preview={headerLogoPreview}
            imgRef={headerLogoRef}
            onFileChange={f => { setHeaderLogoFile(f); setHeaderLogoPreview(URL.createObjectURL(f)); setHeaderLogoCleared(false); }}
            onClear={() => { setHeaderLogoFile(null); setHeaderLogoPreview(''); setHeaderLogoCleared(true); if (headerLogoRef.current) headerLogoRef.current.value = ''; }}
          />
        </div>

        {/* 네비게이션 메뉴 텍스트 */}
        <p className="text-[10px] text-stext mb-3 tracking-widest uppercase">네비게이션 메뉴 텍스트</p>
        {header.navItems.map((item, i) => (
          <div key={i} className="mb-3 pb-3 border-b border-subtle/40 last:border-0 last:mb-0 last:pb-0">
            <p className="text-[10px] text-gold/50 mb-2 tracking-widest uppercase">메뉴 {i + 1}</p>
            <div className="flex gap-3">
              <div className="flex-1">
                <FieldInput
                  label="한국어"
                  value={item.ko}
                  onChange={val => setHeader(h => ({
                    ...h,
                    navItems: h.navItems.map((x, j) => j === i ? { ...x, ko: val } : x),
                  }))}
                />
              </div>
              <div className="flex-1">
                <FieldInput
                  label="English"
                  value={item.en}
                  onChange={val => setHeader(h => ({
                    ...h,
                    navItems: h.navItems.map((x, j) => j === i ? { ...x, en: val } : x),
                  }))}
                />
              </div>
            </div>
          </div>
        ))}
      </SectionBlock>

      {/* ⑧ SNS 링크 */}
      <SectionBlock title="⑧ SNS 링크 — Instagram · Blog" onSave={() => save('sns', sns)} saving={saving === 'sns'}>
        <p className="text-[11px] text-stext/60 mb-4 leading-relaxed">
          URL을 입력하면 홈페이지와 푸터의 카드가 실제 링크로 바뀝니다.<br/>
          URL을 비워두면 &apos;준비 중&apos; 상태로 표시됩니다. 멘트는 두 상태에서 동일하게 표시됩니다.
        </p>

        <div className="mb-5 pb-5 border-b border-subtle/60">
          <p className="text-[10px] text-gold/60 mb-3 tracking-widest uppercase">Instagram</p>
          <FieldInput
            label="URL (비워두면 준비 중으로 표시)"
            value={sns.instagramUrl}
            onChange={v => setSns(s => ({ ...s, instagramUrl: v }))}
          />
          <FieldTextarea
            label="소개 멘트 (한국어)"
            value={sns.instagramDescKo}
            onChange={v => setSns(s => ({ ...s, instagramDescKo: v }))}
            rows={2}
          />
          <FieldTextarea
            label="Description (English)"
            value={sns.instagramDescEn}
            onChange={v => setSns(s => ({ ...s, instagramDescEn: v }))}
            rows={2}
          />
        </div>

        <div>
          <p className="text-[10px] text-gold/60 mb-3 tracking-widest uppercase">Blog (네이버 블로그 등)</p>
          <FieldInput
            label="URL (비워두면 준비 중으로 표시)"
            value={sns.blogUrl}
            onChange={v => setSns(s => ({ ...s, blogUrl: v }))}
          />
          <FieldTextarea
            label="소개 멘트 (한국어)"
            value={sns.blogDescKo}
            onChange={v => setSns(s => ({ ...s, blogDescKo: v }))}
            rows={2}
          />
          <FieldTextarea
            label="Description (English)"
            value={sns.blogDescEn}
            onChange={v => setSns(s => ({ ...s, blogDescEn: v }))}
            rows={2}
          />
        </div>
      </SectionBlock>
    </div>
  );
}

/* ── MBTI 결과 사진 편집기 ── */
function MbtiImageEditor() {
  const TYPES = Object.entries(MBTI_TYPE_LABELS).map(([key, val]) => ({ key, ...val }));

  const emptySlot = () => ({ preview: '', file: null, cleared: false });
  const emptyType = () => ({ main: emptySlot(), book: emptySlot(), rel0: emptySlot(), rel1: emptySlot() });

  /* 타입별 슬롯 상태: { main, book, rel0, rel1 } 각각 { preview, file, cleared } */
  const [typeSlots, setTypeSlots] = useState(
    Object.fromEntries(TYPES.map(t => [t.key, emptyType()]))
  );
  const [loaded, setLoaded] = useState(false);
  const [savingType, setSavingType] = useState('');
  /* ref: slotRefs.current[`${key}-main`] 형태로 접근 */
  const slotRefs = useRef({});

  /* 최초 로드 */
  useEffect(() => {
    getDoc(doc(db, 'siteContent', 'mbtiImages')).then((snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setTypeSlots(prev => {
          const next = { ...prev };
          TYPES.forEach(({ key }) => {
            if (d[key]) {
              next[key] = {
                main: { preview: d[key].imageUrl        ?? '', file: null, cleared: false },
                book: { preview: d[key].bookImageUrl    ?? '', file: null, cleared: false },
                rel0: { preview: d[key].relatedImages?.[0] ?? '', file: null, cleared: false },
                rel1: { preview: d[key].relatedImages?.[1] ?? '', file: null, cleared: false },
              };
            }
          });
          return next;
        });
      }
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);

  const setSlot = (key, slotKey, patch) => {
    setTypeSlots(prev => ({
      ...prev,
      [key]: { ...prev[key], [slotKey]: { ...prev[key][slotKey], ...patch } },
    }));
  };

  const handleSave = async (key) => {
    setSavingType(key);
    try {
      const slots = typeSlots[key];
      const uploadSlot = async (slotKey) => {
        const s = slots[slotKey];
        if (s.cleared) return '';
        if (s.file) return await uploadToCloudinary(s.file);
        return s.preview;
      };
      const [imageUrl, bookImageUrl, rel0, rel1] = await Promise.all([
        uploadSlot('main'), uploadSlot('book'), uploadSlot('rel0'), uploadSlot('rel1'),
      ]);

      setTypeSlots(prev => ({
        ...prev,
        [key]: {
          main: { preview: imageUrl,     file: null, cleared: false },
          book: { preview: bookImageUrl, file: null, cleared: false },
          rel0: { preview: rel0,         file: null, cleared: false },
          rel1: { preview: rel1,         file: null, cleared: false },
        },
      }));
      ['main', 'book', 'rel0', 'rel1'].forEach(sk => {
        const ref = slotRefs.current[`${key}-${sk}`];
        if (ref) ref.value = '';
      });

      await setDoc(doc(db, 'siteContent', 'mbtiImages'), {
        [key]: { imageUrl, bookImageUrl, relatedImages: [rel0, rel1] },
      }, { merge: true });
    } finally {
      setSavingType('');
    }
  };

  if (!loaded) {
    return <p className="text-stext text-[13px] text-center py-12">로딩 중…</p>;
  }

  const SLOT_LABELS = [
    { slotKey: 'main', label: '메인 이미지',      hint: '결과 페이지 중앙 도자기 사진' },
    { slotKey: 'book', label: '정조 이미지',       hint: '「정조의 정신」 섹션 사진' },
    { slotKey: 'rel0', label: '관련 아이템 1',     hint: '같이 쓰기 좋은 아이템 (첫 번째)' },
    { slotKey: 'rel1', label: '관련 아이템 2',     hint: '같이 쓰기 좋은 아이템 (두 번째)' },
  ];

  return (
    <div>
      <p className="text-[12px] text-stext mb-6 leading-relaxed bg-card border border-subtle rounded-sm px-4 py-3">
        각 유형별로 사진 4장을 업로드하세요. 섹션을 펼쳐서 수정한 뒤 <strong className="text-mtext">저장</strong>을 누르면 결과 페이지에 즉시 반영됩니다.
      </p>

      {TYPES.map(({ key, ko, accent }) => {
        const slots = typeSlots[key];
        const isSaving = savingType === key;
        const hasChanges = ['main', 'book', 'rel0', 'rel1'].some(sk => slots[sk].file || slots[sk].cleared);

        return (
          <SectionBlock
            key={key}
            title={<span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full flex-shrink-0 inline-block" style={{ background: accent }} />
              {ko}
            </span>}
            onSave={() => handleSave(key)}
            saving={isSaving}
          >
            <div className="grid grid-cols-2 gap-4">
              {SLOT_LABELS.map(({ slotKey, label, hint }) => {
                const slot = slots[slotKey];
                const refKey = `${key}-${slotKey}`;
                return (
                  <div key={slotKey}>
                    <p className="text-[10px] text-stext mb-0.5 tracking-widest uppercase">{label}</p>
                    <p className="text-[10px] text-stext/40 mb-2 leading-tight">{hint}</p>
                    <div
                      className="bg-card border border-subtle rounded-sm cursor-pointer overflow-hidden
                        relative flex flex-col items-center justify-center gap-1.5 text-stext
                        hover:border-gold/30 transition-colors mb-2"
                      style={{ aspectRatio: '1/1' }}
                      onClick={() => slotRefs.current[refKey]?.click()}
                    >
                      {slot.preview ? (
                        <img src={slot.preview} alt={label} className="absolute inset-0 w-full h-full object-contain" />
                      ) : (
                        <>
                          <span className="text-2xl opacity-20">🏺</span>
                          <span className="text-[10px] tracking-wider">클릭하여 선택</span>
                        </>
                      )}
                    </div>
                    <input
                      ref={el => { slotRefs.current[refKey] = el; }}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={e => {
                        const f = e.target.files[0];
                        if (f) setSlot(key, slotKey, { file: f, preview: URL.createObjectURL(f), cleared: false });
                      }}
                    />
                    {slot.preview && (
                      <button
                        onClick={() => {
                          setSlot(key, slotKey, { file: null, preview: '', cleared: true });
                          if (slotRefs.current[refKey]) slotRefs.current[refKey].value = '';
                        }}
                        className="border border-red-400/30 text-red-400/60 text-[10px]
                          px-3 py-1 rounded-sm hover:border-red-400/60 hover:text-red-400
                          transition-colors cursor-pointer bg-transparent"
                      >
                        삭제
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </SectionBlock>
        );
      })}
    </div>
  );
}

/* ── 하위카테고리 추가/수정 모달 ── */
function SubcategoryModal({ sub, onClose, onSaved }) {
  const isEdit = !!sub;
  const [nameKo, setNameKo] = useState(sub?.nameKo ?? '');
  const [nameEn, setNameEn] = useState(sub?.nameEn ?? '');

  const handleSave = () => {
    if (!nameKo.trim()) return;
    onSaved({ id: sub?.id ?? uid(), nameKo: nameKo.trim(), nameEn: nameEn.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div className="bg-base border border-subtle rounded-sm w-full max-w-sm p-6">
        <h2 className="font-myeongjo text-xl text-ptext mb-6">
          {isEdit ? '하위카테고리 수정' : '하위카테고리 추가'}
        </h2>
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-[11px] text-stext mb-1.5 tracking-wider">이름 (한국어) *</label>
            <input value={nameKo} onChange={e => setNameKo(e.target.value)}
              className="w-full bg-card border border-subtle rounded-sm px-4 py-2.5
                text-[14px] text-ptext outline-none focus:border-gold/40"
              placeholder="야생화 컵" autoFocus />
          </div>
          <div>
            <label className="block text-[11px] text-stext mb-1.5 tracking-wider">이름 (English)</label>
            <input value={nameEn} onChange={e => setNameEn(e.target.value)}
              className="w-full bg-card border border-subtle rounded-sm px-4 py-2.5
                text-[14px] text-ptext outline-none focus:border-gold/40"
              placeholder="Wildflower Cups" />
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 border border-subtle text-stext py-2.5 rounded-sm text-sm
              hover:border-gold/30 transition-colors cursor-pointer bg-transparent">
            취소
          </button>
          <button onClick={handleSave} disabled={!nameKo.trim()}
            className="flex-1 bg-gold text-base py-2.5 rounded-sm text-sm
              hover:bg-gold/80 disabled:opacity-50 cursor-pointer border-none">
            저장
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── 메인 관리자 화면 ── */
function AdminDashboard({ user }) {
  const [mode, setMode]               = useState('products'); // 'products' | 'content' | 'mbti'
  const [categories, setCategories]   = useState([]);
  const [selectedCatId, setSelectedCatId] = useState('cups');
  const [modal, setModal]             = useState(null); // null | { product: null|{...}, subcategoryId: null|string }
  const [seeding, setSeeding]         = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [catModal, setCatModal]             = useState(null); // null | { category: null|obj }
  const [catDeleteConfirm, setCatDeleteConfirm] = useState(null);
  const [subModal, setSubModal] = useState(null); // null | { sub: null | {id,nameKo,nameEn,...} }
  const [subDeleteConfirm, setSubDeleteConfirm] = useState(null); // null | subcategory object

  /* 카테고리 대표 사진 */
  const coverRef = useRef(null);
  const [coverFile, setCoverFile]               = useState(null);
  const [coverPreview, setCoverPreview]         = useState('');
  const [uploadingCover, setUploadingCover]     = useState(false);
  const [coverDeleteConfirm, setCoverDeleteConfirm] = useState(false);

  /* 카테고리 탭 전환 시 대표 사진 상태 초기화 */
  useEffect(() => {
    setCoverFile(null);
    setCoverPreview('');
    if (coverRef.current) coverRef.current.value = '';
  }, [selectedCatId]);

  /* Firestore 실시간 구독 — 정적 데이터와 병합하여 항상 7개 표시 */
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'categories'), (snap) => {
      if (!snap.empty) {
        const firestoreCats = snap.docs.map(d => d.data());
        const firestoreIds  = new Set(firestoreCats.map(c => c.id));
        const missing = staticCategories.filter(c => !firestoreIds.has(c.id));
        const merged  = [...firestoreCats, ...missing]
          .map(cat => {
            const staticCat = staticCategories.find(s => s.id === cat.id);
            return {
              ...(staticCat ?? {}),
              ...cat,
              order: staticCat?.order ?? cat.order ?? 99,
            };
          })
          .sort((a, b) => a.order - b.order);
        setCategories(merged);
        if (merged.length > 0 && !merged.find(c => c.id === selectedCatId)) {
          setSelectedCatId(merged[0].id);
        }
      }
    });
    return unsubscribe;
  }, []);

  const selectedCat = categories.find(c => c.id === selectedCatId);
  const isEmpty = categories.length === 0;

  /* 초기 데이터 Firestore에 입력 */
  const handleSeed = async () => {
    if (!window.confirm('정적 데이터를 Firestore에 입력할까요?')) return;
    setSeeding(true);
    try {
      for (const cat of staticCategories) {
        await setDoc(doc(db, 'categories', cat.id), { ...cat });
      }
    } finally {
      setSeeding(false);
    }
  };

  /* 카테고리 메타 이름 동기화 — products·subcategories는 건드리지 않고 ko/en/desc/features만 */
  const handleSyncCategoryMeta = async () => {
    if (!window.confirm('정적 데이터 기준으로 카테고리 이름·설명·특징을 업데이트합니다.\n제품 및 하위카테고리 데이터는 유지됩니다. 계속할까요?')) return;
    setSeeding(true);
    try {
      for (const staticCat of staticCategories) {
        await setDoc(
          doc(db, 'categories', staticCat.id),
          {
            ko: staticCat.ko,
            en: staticCat.en,
            order: staticCat.order,
            descKo: staticCat.descKo,
            descEn: staticCat.descEn,
            featuresKo: staticCat.featuresKo,
            featuresEn: staticCat.featuresEn,
          },
          { merge: true }
        );
      }
      alert('카테고리 이름·설명 동기화 완료!');
    } finally {
      setSeeding(false);
    }
  };

  /* 하위카테고리 기본값 적용 — 제품 데이터 건드리지 않고 subcategories만 업데이트 */
  const handleSeedSubcategories = async () => {
    if (!window.confirm('각 카테고리에 하위카테고리 기본값을 적용할까요?\n이미 하위카테고리가 있는 카테고리는 건드리지 않습니다.')) return;
    setSeeding(true);
    try {
      for (const staticCat of staticCategories) {
        if (!staticCat.subcategories || staticCat.subcategories.length === 0) continue;
        const currentCat = categories.find(c => c.id === staticCat.id);
        const currentSubs = currentCat?.subcategories ?? [];
        if (currentSubs.length === 0) {
          await setDoc(
            doc(db, 'categories', staticCat.id),
            { subcategories: staticCat.subcategories },
            { merge: true }
          );
        }
      }
      alert('하위카테고리 기본값 적용 완료!');
    } finally {
      setSeeding(false);
    }
  };

  /* 하위카테고리 이름 강제 동기화 — 제품은 보존하고 nameKo/nameEn만 최신화 */
  const handleSyncSubcategoryNames = async () => {
    if (!window.confirm('정적 데이터 기준으로 하위카테고리 이름을 강제 업데이트합니다.\n기존 제품 데이터는 유지됩니다. 계속할까요?')) return;
    setSeeding(true);
    try {
      for (const staticCat of staticCategories) {
        if (!staticCat.subcategories || staticCat.subcategories.length === 0) continue;
        const currentCat = categories.find(c => c.id === staticCat.id);
        const currentSubs = currentCat?.subcategories ?? [];
        // id 기준으로 이름만 업데이트, 없는 sub는 신규 추가
        const merged = staticCat.subcategories.map(staticSub => {
          const existing = currentSubs.find(s => s.id === staticSub.id);
          return {
            id: staticSub.id,
            nameKo: staticSub.nameKo,
            nameEn: staticSub.nameEn,
            products: existing?.products ?? [],
          };
        });
        // static에 없는 기존 sub도 보존
        const extra = currentSubs.filter(s => !staticCat.subcategories.find(ss => ss.id === s.id));
        await setDoc(
          doc(db, 'categories', staticCat.id),
          { subcategories: [...merged, ...extra] },
          { merge: true }
        );
      }
      alert('하위카테고리 이름 동기화 완료!');
    } finally {
      setSeeding(false);
    }
  };

  /* 카테고리 삭제 */
  const handleCatDelete = async (catId) => {
    try { await deleteDoc(doc(db, 'categories', catId)); } catch {}
    setCatDeleteConfirm(null);
    // 삭제된 카테고리가 선택돼 있으면 첫 번째로 이동
    if (selectedCatId === catId) {
      const next = categories.find(c => c.id !== catId);
      if (next) setSelectedCatId(next.id);
    }
  };

  /* Firestore products 배열 업데이트 — 문서가 없으면 생성 */
  const updateProducts = async (catId, newProducts) => {
    const staticCat = staticCategories.find(c => c.id === catId);
    await setDoc(doc(db, 'categories', catId),
      { ...(staticCat ?? {}), products: newProducts },
      { merge: true }
    );
  };

  /* Firestore subcategories 업데이트 */
  const updateSubcategories = async (catId, newSubs) => {
    const staticCat = staticCategories.find(c => c.id === catId);
    await setDoc(doc(db, 'categories', catId),
      { ...(staticCat ?? {}), ...selectedCat, subcategories: newSubs },
      { merge: true }
    );
  };

  /* 하위카테고리 저장 (추가/수정) */
  const handleSubSaved = async (savedSub) => {
    if (!selectedCat) return;
    const existing = selectedCat.subcategories ?? [];
    const isEdit = existing.some(s => s.id === savedSub.id);
    const newSubs = isEdit
      ? existing.map(s => s.id === savedSub.id ? { ...s, nameKo: savedSub.nameKo, nameEn: savedSub.nameEn } : s)
      : [...existing, { ...savedSub, products: [] }];
    await updateSubcategories(selectedCatId, newSubs);
    setSubModal(null);
  };

  /* 하위카테고리 삭제 */
  const handleSubDelete = async (sub) => {
    if (!selectedCat) return;
    const newSubs = (selectedCat.subcategories ?? []).filter(s => s.id !== sub.id);
    await updateSubcategories(selectedCatId, newSubs);
    setSubDeleteConfirm(null);
  };

  const handleSaved = async (savedProduct) => {
    if (!selectedCat) return;
    const subId = modal?.subcategoryId;

    if (subId) {
      // Save within subcategory
      const subs = selectedCat.subcategories ?? [];
      const newSubs = subs.map(s => {
        if (s.id !== subId) return s;
        const isEdit = (s.products ?? []).some(p => p.id === savedProduct.id);
        const newProducts = isEdit
          ? s.products.map(p => p.id === savedProduct.id ? savedProduct : p)
          : [...(s.products ?? []), savedProduct];
        return { ...s, products: newProducts };
      });
      await updateSubcategories(selectedCatId, newSubs);
    } else {
      // Flat product (legacy)
      const isEdit = modal?.product !== null;
      const newProducts = isEdit
        ? selectedCat.products.map(p => p.id === savedProduct.id ? savedProduct : p)
        : [...(selectedCat.products ?? []), savedProduct];
      await updateProducts(selectedCatId, newProducts);
    }
    setModal(null);
  };

  const handleDelete = async (product) => {
    if (!selectedCat) return;
    const subId = deleteConfirm?.subcategoryId;

    if (subId) {
      const subs = selectedCat.subcategories ?? [];
      const newSubs = subs.map(s => {
        if (s.id !== subId) return s;
        return { ...s, products: (s.products ?? []).filter(p => p.id !== product.id) };
      });
      await updateSubcategories(selectedCatId, newSubs);
    } else {
      const newProducts = (selectedCat.products ?? []).filter(p => p.id !== product.id);
      await updateProducts(selectedCatId, newProducts);
    }
    setDeleteConfirm(null);
  };

  /* 대표 사진 업로드 */
  const handleCoverSave = async () => {
    if (!coverFile) return;
    setUploadingCover(true);
    try {
      const imageUrl = await uploadToCloudinary(coverFile);
      const staticCat = staticCategories.find(c => c.id === selectedCatId);
      await setDoc(
        doc(db, 'categories', selectedCatId),
        { ...(staticCat ?? {}), ...selectedCat, coverImageUrl: imageUrl },
        { merge: true }
      );
      setCoverFile(null);
      setCoverPreview('');
      if (coverRef.current) coverRef.current.value = '';
    } finally {
      setUploadingCover(false);
    }
  };

  /* 대표 사진 삭제 */
  const handleCoverDelete = async () => {
    setUploadingCover(true);
    try {
      const staticCat = staticCategories.find(c => c.id === selectedCatId);
      await setDoc(
        doc(db, 'categories', selectedCatId),
        { ...(staticCat ?? {}), ...selectedCat, coverImageUrl: '' },
        { merge: true }
      );
      setCoverDeleteConfirm(false);
    } finally {
      setUploadingCover(false);
    }
  };

  return (
    <main className="min-h-svh bg-base text-ptext">
      {/* 헤더 */}
      <div className="border-b border-subtle sticky top-0 bg-base z-40 px-6 py-4
        flex items-center justify-between">
        <div>
          <p className="font-en text-[10px] tracking-[0.35em] uppercase text-gold/50">
            Hyangi Pottery
          </p>
          <h1 className="font-myeongjo text-lg text-ptext leading-tight">관리자</h1>
        </div>
        <button
          onClick={() => signOut(auth)}
          className="text-[12px] text-stext border border-subtle px-4 py-1.5 rounded-sm
            hover:border-gold/30 hover:text-mtext transition-colors cursor-pointer bg-transparent"
        >
          로그아웃
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* 모드 탭 */}
        <div className="flex gap-2 mb-8 pb-6 border-b border-subtle flex-wrap">
          <button
            onClick={() => setMode('products')}
            className={`px-5 py-2 rounded-sm text-[13px] border transition-colors cursor-pointer
              ${mode === 'products'
                ? 'bg-gold text-base border-gold'
                : 'border-subtle text-stext hover:border-gold/30 bg-transparent'}`}
          >
            제품 관리
          </button>
          <button
            onClick={() => setMode('content')}
            className={`px-5 py-2 rounded-sm text-[13px] border transition-colors cursor-pointer
              ${mode === 'content'
                ? 'bg-gold text-base border-gold'
                : 'border-subtle text-stext hover:border-gold/30 bg-transparent'}`}
          >
            홈페이지 내용
          </button>
          <button
            onClick={() => setMode('mbti')}
            className={`px-5 py-2 rounded-sm text-[13px] border transition-colors cursor-pointer
              ${mode === 'mbti'
                ? 'bg-gold text-base border-gold'
                : 'border-subtle text-stext hover:border-gold/30 bg-transparent'}`}
          >
            MBTI 결과 사진
          </button>
        </div>

        {/* ── 제품 관리 모드 ── */}
        {mode === 'products' && (
          <>
            {/* 초기 데이터 입력 버튼 */}
            {isEmpty && (
              <div className="border border-subtle rounded-sm p-6 mb-8 text-center">
                <p className="font-myeongjo text-mtext mb-4">
                  Firestore가 비어있습니다. 기본 제품 데이터를 불러오세요.
                </p>
                <button
                  onClick={handleSeed}
                  disabled={seeding}
                  className="bg-gold text-base px-8 py-2.5 rounded-sm text-sm
                    hover:bg-gold/80 transition-colors disabled:opacity-50 cursor-pointer border-none"
                >
                  {seeding ? '입력 중…' : '기본 데이터 가져오기'}
                </button>
              </div>
            )}

            {/* 하위카테고리 기본값 적용 버튼 */}
            {categories.length > 0 && categories.some(c => (c.subcategories ?? []).length === 0) && (
              <div className="border border-dashed border-gold/30 rounded-sm px-4 py-3 mb-4 flex items-center justify-between gap-4">
                <p className="text-[12px] text-stext leading-relaxed">
                  하위카테고리가 없는 카테고리가 있습니다. 기본 하위카테고리명을 적용할 수 있습니다.
                </p>
                <button
                  onClick={handleSeedSubcategories}
                  disabled={seeding}
                  className="flex-shrink-0 border border-gold/50 text-gold text-[12px]
                    px-4 py-2 rounded-sm hover:bg-gold/10 transition-colors
                    cursor-pointer bg-transparent disabled:opacity-40"
                >
                  {seeding ? '적용 중…' : '하위카테고리 기본값 적용'}
                </button>
              </div>
            )}

            {/* 카테고리·하위카테고리 이름 동기화 버튼들 */}
            {categories.length > 0 && (
              <div className="border border-dashed border-subtle rounded-sm px-4 py-3 mb-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <p className="text-[12px] text-stext leading-relaxed">
                  정적 데이터 기준으로 이름을 최신화합니다. (제품 데이터 보존)
                </p>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={handleSyncCategoryMeta}
                    disabled={seeding}
                    className="border border-subtle text-mtext text-[12px]
                      px-4 py-2 rounded-sm hover:border-gold/30 hover:text-gold transition-colors
                      cursor-pointer bg-transparent disabled:opacity-40"
                  >
                    {seeding ? '동기화 중…' : '카테고리 이름 동기화'}
                  </button>
                  <button
                    onClick={handleSyncSubcategoryNames}
                    disabled={seeding}
                    className="border border-subtle text-mtext text-[12px]
                      px-4 py-2 rounded-sm hover:border-gold/30 hover:text-gold transition-colors
                      cursor-pointer bg-transparent disabled:opacity-40"
                  >
                    {seeding ? '동기화 중…' : '하위카테고리 이름 동기화'}
                  </button>
                </div>
              </div>
            )}

            {/* 카테고리 탭 */}
            {categories.length > 0 && (
              <>
                <div className="flex gap-2 flex-wrap items-center mb-8">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCatId(cat.id)}
                      className={`px-4 py-1.5 rounded-sm text-[13px] border transition-colors cursor-pointer
                        ${selectedCatId === cat.id
                          ? 'bg-gold text-base border-gold'
                          : 'border-subtle text-stext hover:border-gold/30 bg-transparent'}`}
                    >
                      {cat.ko}
                    </button>
                  ))}
                  <button
                    onClick={() => setCatModal({ category: null })}
                    className="px-4 py-1.5 rounded-sm text-[13px] border border-dashed border-gold/40
                      text-gold/70 hover:border-gold hover:text-gold transition-colors cursor-pointer bg-transparent"
                  >
                    + 추가
                  </button>
                </div>

                {/* 제품 목록 */}
                {selectedCat && (
                  <div>
                    {/* 하위카테고리 헤더 */}
                    <div className="flex items-center justify-between mb-5">
                      <h2 className="font-myeongjo text-xl text-ptext">{selectedCat.ko}</h2>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setCatModal({ category: selectedCat })}
                          className="border border-subtle text-stext text-[13px]
                            px-4 py-2 rounded-sm hover:border-gold/30 hover:text-mtext
                            transition-colors cursor-pointer bg-transparent">
                          카테고리 수정
                        </button>
                        <button
                          onClick={() => setCatDeleteConfirm(selectedCat)}
                          className="border border-red-400/30 text-red-400/60 text-[13px]
                            px-4 py-2 rounded-sm hover:border-red-400/60 hover:text-red-400
                            transition-colors cursor-pointer bg-transparent">
                          삭제
                        </button>
                      </div>
                    </div>

                    {/* ── 홈페이지 대표 사진 ── */}
                    <div className="mb-8 border border-subtle rounded-sm p-5">
                      <p className="font-en text-[10px] tracking-[0.35em] uppercase text-gold/50 mb-4">
                        홈페이지 대표 사진
                      </p>
                      <div className="flex gap-5 items-start">
                        {/* 이미지 박스 */}
                        <div
                          className="w-28 flex-shrink-0 bg-card border border-subtle rounded-sm
                            cursor-pointer overflow-hidden relative flex flex-col items-center
                            justify-center gap-2 text-stext hover:border-gold/30 transition-colors"
                          style={{ aspectRatio: '3/4' }}
                          onClick={() => coverRef.current?.click()}
                        >
                          {(() => {
                            const src = coverPreview || selectedCat.coverImageUrl;
                            return src ? (
                              <img src={src} alt="대표 사진" className="absolute inset-0 w-full h-full object-contain" />
                            ) : (
                              <>
                                <span className="text-xl opacity-20">🏺</span>
                                <span className="text-[10px] tracking-wider text-center px-1">클릭하여<br/>선택</span>
                              </>
                            );
                          })()}
                        </div>
                        <input ref={coverRef} type="file" accept="image/*" hidden
                          onChange={e => {
                            const f = e.target.files[0];
                            if (f) { setCoverFile(f); setCoverPreview(URL.createObjectURL(f)); }
                          }} />

                        {/* 안내 + 버튼 */}
                        <div className="flex-1 flex flex-col gap-2">
                          <p className="text-[12px] text-stext leading-relaxed">
                            홈페이지 제품 소개 섹션의 카테고리 카드에 표시되는 사진입니다.<br/>
                            사진을 클릭하여 교체할 수 있습니다.
                          </p>
                          {coverFile && (
                            <>
                              <button
                                onClick={handleCoverSave}
                                disabled={uploadingCover}
                                className="border border-gold/40 text-gold text-[12px] px-4 py-2
                                  rounded-sm hover:bg-gold/10 transition-colors cursor-pointer
                                  bg-transparent disabled:opacity-40 self-start"
                              >
                                {uploadingCover ? '업로드 중…' : '저장'}
                              </button>
                              <button
                                onClick={() => { setCoverFile(null); setCoverPreview(''); if (coverRef.current) coverRef.current.value = ''; }}
                                className="text-[11px] text-stext/50 hover:text-stext transition-colors
                                  cursor-pointer bg-transparent border-none p-0 self-start"
                              >
                                취소
                              </button>
                            </>
                          )}
                          {!coverFile && selectedCat.coverImageUrl && (
                            <button
                              onClick={() => setCoverDeleteConfirm(true)}
                              disabled={uploadingCover}
                              className="border border-red-400/30 text-red-400/60 text-[12px]
                                px-4 py-2 rounded-sm hover:border-red-400/60 hover:text-red-400
                                transition-colors cursor-pointer bg-transparent disabled:opacity-40
                                self-start"
                            >
                              사진 삭제
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* 하위카테고리 목록 */}
                    <div className="flex items-center justify-between mt-6 mb-4">
                      <p className="font-myeongjo text-base text-ptext">하위카테고리</p>
                      <button
                        onClick={() => setSubModal({ sub: null })}
                        className="border border-dashed border-gold/40 text-gold/70 text-[12px]
                          px-4 py-1.5 rounded-sm hover:border-gold hover:text-gold transition-colors
                          cursor-pointer bg-transparent">
                        + 하위카테고리 추가
                      </button>
                    </div>

                    {(selectedCat.subcategories ?? []).length === 0 && (selectedCat.products ?? []).length === 0 ? (
                      <div className="border border-subtle rounded-sm py-16 text-center">
                        <p className="text-stext text-[13px]">하위카테고리 또는 제품을 추가해보세요.</p>
                      </div>
                    ) : null}

                    {/* 각 하위카테고리 */}
                    {(selectedCat.subcategories ?? []).map(sub => (
                      <div key={sub.id} className="mb-6 border border-subtle rounded-sm p-5">
                        <div className="flex items-center justify-between mb-5">
                          <h3 className="font-myeongjo text-[16px] text-ptext">{sub.nameKo}</h3>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setSubModal({ sub })}
                              className="border border-subtle text-stext text-[12px]
                                px-3 py-1.5 rounded-sm hover:border-gold/30 hover:text-mtext
                                transition-colors cursor-pointer bg-transparent">
                              이름 수정
                            </button>
                            <button
                              onClick={() => setSubDeleteConfirm(sub)}
                              className="border border-red-400/30 text-red-400/60 text-[12px]
                                px-3 py-1.5 rounded-sm hover:border-red-400/60 hover:text-red-400
                                transition-colors cursor-pointer bg-transparent">
                              삭제
                            </button>
                            <button
                              onClick={() => setModal({ product: null, subcategoryId: sub.id })}
                              className="bg-gold text-base px-4 py-1.5 rounded-sm text-[12px]
                                hover:bg-gold/80 transition-colors cursor-pointer border-none">
                              + 제품 추가
                            </button>
                          </div>
                        </div>

                        {(sub.products ?? []).length === 0 ? (
                          <p className="text-stext text-[12px] text-center py-6 opacity-50">제품이 없습니다.</p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {(sub.products ?? []).map(product => (
                              <div key={product.id}>
                                <div className="aspect-square bg-card border border-subtle rounded-sm
                                  relative overflow-hidden mb-3">
                                  {product.imageUrl ? (
                                    <img src={product.imageUrl} alt={product.nameKo} className="absolute inset-0 w-full h-full object-contain" />
                                  ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                                      <span className="text-2xl opacity-15">🏺</span>
                                      <span className="text-[10px] text-stext opacity-50">사진 없음</span>
                                    </div>
                                  )}
                                </div>
                                <p className="font-myeongjo text-[13px] text-ptext mb-0.5">{product.nameKo}</p>
                                <p className="text-[11px] text-stext mb-2">{product.nameEn}</p>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => setModal({ product, subcategoryId: sub.id })}
                                    className="flex-1 border border-subtle text-stext text-[11px]
                                      py-1.5 rounded-sm hover:border-gold/30 hover:text-mtext
                                      transition-colors cursor-pointer bg-transparent">
                                    수정
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirm({ ...product, subcategoryId: sub.id })}
                                    className="flex-1 border border-subtle text-red-400/60 text-[11px]
                                      py-1.5 rounded-sm hover:border-red-400/30 hover:text-red-400
                                      transition-colors cursor-pointer bg-transparent">
                                    삭제
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}

                    {/* 레거시 flat products (하위카테고리 미지정) */}
                    {(selectedCat.products ?? []).length > 0 && (
                      <div className="mt-6 pt-6 border-t border-subtle">
                        <div className="flex items-center justify-between mb-4">
                          <p className="text-[12px] text-stext tracking-wider">기타 제품 (하위카테고리 미지정)</p>
                          <button
                            onClick={() => setModal({ product: null, subcategoryId: null })}
                            className="bg-gold text-base px-5 py-2 rounded-sm text-[13px]
                              hover:bg-gold/80 transition-colors cursor-pointer border-none">
                            + 제품 추가
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                          {selectedCat.products.map(product => (
                            <div key={product.id}>
                              <div className="aspect-square bg-card border border-subtle rounded-sm
                                relative overflow-hidden mb-3">
                                {product.imageUrl ? (
                                  <img src={product.imageUrl} alt={product.nameKo} className="absolute inset-0 w-full h-full object-contain" />
                                ) : (
                                  <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                                    <span className="text-2xl opacity-15">🏺</span>
                                    <span className="text-[10px] text-stext opacity-50">사진 없음</span>
                                  </div>
                                )}
                              </div>
                              <p className="font-myeongjo text-[13px] text-ptext mb-0.5">{product.nameKo}</p>
                              <p className="text-[11px] text-stext mb-2">{product.nameEn}</p>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setModal({ product, subcategoryId: null })}
                                  className="flex-1 border border-subtle text-stext text-[11px]
                                    py-1.5 rounded-sm hover:border-gold/30 hover:text-mtext
                                    transition-colors cursor-pointer bg-transparent">
                                  수정
                                </button>
                                <button
                                  onClick={() => setDeleteConfirm({ ...product, subcategoryId: null })}
                                  className="flex-1 border border-subtle text-red-400/60 text-[11px]
                                    py-1.5 rounded-sm hover:border-red-400/30 hover:text-red-400
                                    transition-colors cursor-pointer bg-transparent">
                                  삭제
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* ── 홈페이지 내용 편집 모드 ── */}
        {mode === 'content' && <ContentEditor />}

        {/* ── MBTI 결과 사진 편집 모드 ── */}
        {mode === 'mbti' && <MbtiImageEditor />}
      </div>

      {/* 카테고리 추가/수정 모달 */}
      {catModal && (
        <CategoryModal
          category={catModal.category}
          maxOrder={categories.length > 0 ? Math.max(...categories.map(c => c.order ?? 0)) : 0}
          onClose={() => setCatModal(null)}
          onSaved={(id) => { setCatModal(null); setSelectedCatId(id); }}
        />
      )}

      {/* 카테고리 삭제 확인 모달 */}
      {catDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="bg-base border border-subtle rounded-sm w-full max-w-sm p-6 text-center">
            <p className="font-myeongjo text-lg text-ptext mb-2">카테고리를 삭제할까요?</p>
            <p className="text-[13px] text-stext mb-1">
              「{catDeleteConfirm.ko}」 카테고리와 하위 제품이 모두 삭제됩니다.
            </p>
            <p className="text-[12px] text-red-400/70 mb-6">이 작업은 되돌릴 수 없습니다.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setCatDeleteConfirm(null)}
                className="flex-1 border border-subtle text-stext py-2.5 rounded-sm text-sm
                  hover:border-gold/30 transition-colors cursor-pointer bg-transparent"
              >
                취소
              </button>
              <button
                onClick={() => handleCatDelete(catDeleteConfirm.id)}
                className="flex-1 bg-red-500/80 text-white py-2.5 rounded-sm text-sm
                  hover:bg-red-500 transition-colors cursor-pointer border-none"
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 추가/수정 모달 */}
      {modal && (
        <ProductModal
          product={modal.product}
          categoryId={selectedCatId}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {/* 대표 사진 삭제 확인 모달 */}
      {coverDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="bg-base border border-subtle rounded-sm w-full max-w-sm p-6 text-center">
            <p className="font-myeongjo text-lg text-ptext mb-2">대표 사진을 삭제할까요?</p>
            <p className="text-[13px] text-stext mb-6">
              삭제하면 홈페이지에서 플레이스홀더로 돌아갑니다.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setCoverDeleteConfirm(false)}
                disabled={uploadingCover}
                className="flex-1 border border-subtle text-stext py-2.5 rounded-sm text-sm
                  hover:border-gold/30 transition-colors cursor-pointer bg-transparent disabled:opacity-40"
              >
                취소
              </button>
              <button
                onClick={handleCoverDelete}
                disabled={uploadingCover}
                className="flex-1 bg-red-500/80 text-white py-2.5 rounded-sm text-sm
                  hover:bg-red-500 transition-colors cursor-pointer border-none disabled:opacity-40"
              >
                {uploadingCover ? '삭제 중…' : '삭제'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 삭제 확인 모달 */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="bg-base border border-subtle rounded-sm w-full max-w-sm p-6 text-center">
            <p className="font-myeongjo text-lg text-ptext mb-2">제품을 삭제할까요?</p>
            <p className="text-[13px] text-stext mb-6">
              「{deleteConfirm.nameKo}」을 삭제하면 되돌릴 수 없습니다.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-subtle text-stext py-2.5 rounded-sm text-sm
                  hover:border-gold/30 transition-colors cursor-pointer bg-transparent"
              >
                취소
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 bg-red-500/80 text-white py-2.5 rounded-sm text-sm
                  hover:bg-red-500 transition-colors cursor-pointer border-none"
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 하위카테고리 추가/수정 모달 */}
      {subModal && (
        <SubcategoryModal
          sub={subModal.sub}
          onClose={() => setSubModal(null)}
          onSaved={handleSubSaved}
        />
      )}

      {/* 하위카테고리 삭제 확인 모달 */}
      {subDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="bg-base border border-subtle rounded-sm w-full max-w-sm p-6 text-center">
            <p className="font-myeongjo text-lg text-ptext mb-2">하위카테고리를 삭제할까요?</p>
            <p className="text-[13px] text-stext mb-1">
              「{subDeleteConfirm.nameKo}」와 하위 제품이 모두 삭제됩니다.
            </p>
            <p className="text-[12px] text-red-400/70 mb-6">이 작업은 되돌릴 수 없습니다.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setSubDeleteConfirm(null)}
                className="flex-1 border border-subtle text-stext py-2.5 rounded-sm text-sm
                  hover:border-gold/30 transition-colors cursor-pointer bg-transparent">
                취소
              </button>
              <button
                onClick={() => handleSubDelete(subDeleteConfirm)}
                className="flex-1 bg-red-500/80 text-white py-2.5 rounded-sm text-sm
                  hover:bg-red-500 transition-colors cursor-pointer border-none">
                삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

/* ── 최상위 컴포넌트 ── */
export default function Admin() {
  const [user, setUser]               = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  if (authLoading) {
    return (
      <main className="min-h-svh bg-base flex items-center justify-center">
        <span className="text-stext text-sm">로딩 중…</span>
      </main>
    );
  }

  if (!user) return <LoginScreen />;
  return <AdminDashboard user={user} />;
}
