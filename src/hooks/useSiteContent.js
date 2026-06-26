import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

/* ── 기본 홈페이지 콘텐츠 (Firestore 미설정 시 폴백) ── */
export const defaultContent = {
  hero: {
    titleKo: '느린 시간 위에 피어나는 도자기, 향기도예',
    titleEn: 'Ceramics blooming over slow time — Hyangi Pottery',
    subKo: '빠르게 지나가는 일상 속의 작은 쉼터.\n미소를 담은 도자기로 작은 여유를 건넵니다.',
    subEn: 'A small haven in the rush of everyday life.\nCeramics that carry a smile and offer a moment of ease.',
    imageUrl: 'https://res.cloudinary.com/daib0sebt/image/upload/v1780905950/c1adhhasjhvqvadi9nnr.png',
    thumbs: ['', '', ''],
  },
  brandValues: [
    { ko: '손 끝의 흔적', en: 'Traces of Hands',
      dKo: '작은 굴곡과 결은 실수가 아니라\n한 점 한 점 다른 표정입니다.',
      dEn: "Small curves and lines aren't mistakes —\neach one is a different expression.",
      imageUrl: '' },
    { ko: '기다림의 가치', en: 'Value of Waiting',
      dKo: '흙은 단단하게 굳어가고,\n기다림은 그릇 안에 조용히 쌓입니다.',
      dEn: 'Clay slowly hardens,\nand waiting quietly accumulates inside the vessel.',
      imageUrl: '' },
    { ko: '미소의 물결', en: 'Ripples of a Smile',
      dKo: '물결이 서로 닿아 이어지듯,\n사람과 사람 사이의 온기를 전달합니다.',
      dEn: 'As ripples reach and connect,\nwe pass warmth between people.',
      imageUrl: '' },
  ],
  philosophy: {
    titleKo: '행복을 전하는 물고기, 해피피쉬',
    titleEn: 'Happy Fish — A Fish That Delivers Joy',
    bodyKo: '해피피쉬는 웃는 사람의 표정에서 시작된 향기도예의 작은 상징입니다. 향기도예가 그릇을 빚는 마음도 그와 닮아 있습니다. 식탁 위에 언제나 올라가는 한 점의 그릇처럼, 바쁜 일상속에도 큰 웃음이 언제나 함께하기를 바라는 마음을 담았습니다.',
    bodyEn: 'Happy Fish is a small symbol of Hyangi Pottery, born from the expression of a laughing face. The heart behind every vessel Hyangi Pottery shapes is much the same — like the piece that always finds its way onto the table, it carries a wish that big laughter always stays close, even in a busy everyday life.',
    imageUrl: '',
    logoUrl: '',
  },
  process: {
    headingKo: '흙 고르기에서 완성까지',
    headingEn: 'From Clay to Completion',
    steps: [
      { num: '01', ko: '흙 고르기', en: 'Choosing Clay',
        dKo: '쓰임에 맞는 흙을 고르고, 색과 질감이 어떻게 남을지 먼저 살핍니다.',
        dEn: 'Choosing clay for its purpose — reading how the color and texture will remain.' },
      { num: '02', ko: '손으로 빚기', en: 'Shaping by Hand',
        dKo: '손과 물레가 지나간 자리에 향기도예만의 작은 결이 남습니다.',
        dEn: 'Where hand and wheel pass, a quiet texture unique to Hyangi Pottery remains.' },
      { num: '03', ko: '말리고 굽기', en: 'Drying & Firing',
        dKo: '충분히 말리고 두 번의 불을 지나며 그릇은 단단한 쓰임을 얻습니다.',
        dEn: 'After drying fully and passing through fire twice, the vessel earns its lasting use.' },
      { num: '04', ko: '다듬고 기록하기', en: 'Finishing & Recording',
        dKo: '완성된 그릇을 다시 살피고, 다음 작업을 위한 기록을 남깁니다.',
        dEn: 'Each finished piece is reviewed once more, and notes are kept for the work ahead.' },
    ],
  },
  products: {
    headingKo: '손에 올려보고 싶은 작은 그릇들',
    headingEn: "Small vessels you'll want to hold",
    subKo: '향기도예의 오래된 사랑, 야생화 컵. 그리고 요즘 가장 많이 찾는 작은 즐거움, 공깃돌.',
    subEn: "Hyangi Pottery's long-loved Wildflower Cup. And the small joy everyone reaches for lately — the Lucky Game Stones.",
  },
  experience: {
    headingKo: '흙을 만지는 동안, 하루가 조금 느려집니다.',
    headingEn: 'While touching clay, the day slows down a little.',
    programs: [
      { tagKo: '입문', tagEn: 'Intro', titleKo: '처음 빚는 컵', titleEn: 'First Cup',
        dKo: '가장 기본적인 형태로 흙의 감촉을 천천히 익히는 시간입니다.',
        dEn: 'A time to slowly learn the feel of clay through the most basic form.' },
      { tagKo: '심화', tagEn: 'Intermediate', titleKo: '나만의 작은 접시', titleEn: 'My Own Small Plate',
        dKo: '평평한 흙판 위에 내가 좋아하는 여백과 가장자리를 만듭니다.',
        dEn: 'On a flat clay slab, create your own margins and edges just as you like.' },
      { tagKo: '특별', tagEn: 'Special', titleKo: '선물 오브제 만들기', titleEn: 'Gift Object',
        dKo: '소중한 사람에게 건넬 작은 흙의 마음을 만듭니다.',
        dEn: 'Make a small clay expression of care to give to someone precious.' },
    ],
  },
  cta: {
    titleKo: '나와 닮은 도자기를 찾아보세요.',
    titleEn: 'Find the ceramic that resembles you.',
    descKo: '정조 임금의 시대를 배경으로 나와 닮은 도자기를 찾아보세요. 총 4문항, 약 1분 소요.',
    descEn: 'Step into the era of King Jeongjo and discover your ceramic type. 4 questions, about 1 minute.',
  },
  testCta: {
    images: ['', '', ''], // 레거시 — 더 이상 사용 안 함
    gridImage: '',        // 가운데 그리드 이미지 (단일)
    participantText: '지금 바로 시작해보세요',
  },
  sns: {
    instagramUrl: '',
    instagramDescKo: '공방의 새 소식이 곧 올라올 자리입니다.',
    instagramDescEn: 'This is where studio news will soon appear.',
    blogUrl: '',
    blogDescKo: '제작 과정과 공방 이야기를 차근차근 기록할 예정입니다.',
    blogDescEn: 'The making process and studio stories will be recorded here, step by step.',
  },
  header: {
    logoUrl: '', // 비워두면 /logo.svg (기본 SVG) 사용
    navItems: [
      { ko: '브랜드 소개',        en: 'Brand'     },
      { ko: '제작 방식',          en: 'Process'   },
      { ko: '제품',               en: 'Products'  },
      { ko: '체험',               en: 'Experience'},
      { ko: '도자기 유형 테스트', en: 'Type Test' },
    ],
  },
};

function mergeContent(data) {
  return {
    hero: {
      ...defaultContent.hero,
      ...(data.hero ?? {}),
      thumbs: data.hero?.thumbs ?? defaultContent.hero.thumbs,
    },
    brandValues: data.brandValues ?? defaultContent.brandValues,
    philosophy:  { ...defaultContent.philosophy,  ...(data.philosophy  ?? {}) },
    process: {
      headingKo: data.process?.headingKo ?? defaultContent.process.headingKo,
      headingEn: data.process?.headingEn ?? defaultContent.process.headingEn,
      steps:     data.process?.steps     ?? defaultContent.process.steps,
    },
    products:    { ...defaultContent.products,    ...(data.products    ?? {}) },
    experience: {
      headingKo: data.experience?.headingKo ?? defaultContent.experience.headingKo,
      headingEn: data.experience?.headingEn ?? defaultContent.experience.headingEn,
      programs:  data.experience?.programs  ?? defaultContent.experience.programs,
    },
    cta: { ...defaultContent.cta, ...(data.cta ?? {}) },
    testCta: {
      images:          data.testCta?.images          ?? defaultContent.testCta.images,
      gridImage:       data.testCta?.gridImage       ?? '',
      participantText: data.testCta?.participantText ?? defaultContent.testCta.participantText,
    },
    sns: { ...defaultContent.sns, ...(data.sns ?? {}) },
    header: {
      logoUrl:  data.header?.logoUrl  ?? defaultContent.header.logoUrl,
      navItems: data.header?.navItems ?? defaultContent.header.navItems,
    },
  };
}

export function useSiteContent() {
  const [content, setContent] = useState(defaultContent);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, 'siteContent', 'home'),
      (snap) => { if (snap.exists()) setContent(mergeContent(snap.data())); },
      () => {} // Firestore 에러 시 기본값 유지
    );
    return unsubscribe;
  }, []);

  return content;
}
