import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export const MBTI_TYPE_LABELS = {
  cup:          { ko: '컵',        accent: '#c9a882' },
  plate:        { ko: '접시',      accent: '#b07850' },
  plantPot:     { ko: '화분',      accent: '#7a9e7e' },
  candleHolder: { ko: '캔들 홀더', accent: '#c4853a' },
  object:       { ko: '오브제',    accent: '#9a7a8a' },
  postcard:     { ko: '엽서',      accent: '#7a8fa0' },
};

const defaultImages = Object.fromEntries(
  Object.keys(MBTI_TYPE_LABELS).map(k => [k, { imageUrl: '', bookImageUrl: '', relatedImages: ['', ''] }])
);

export function useMbtiImages() {
  const [images, setImages] = useState(defaultImages);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, 'siteContent', 'mbtiImages'),
      (snap) => {
        if (snap.exists()) {
          setImages(prev => {
            const next = { ...prev };
            Object.keys(MBTI_TYPE_LABELS).forEach(key => {
              if (snap.data()[key]) {
                next[key] = { ...next[key], ...snap.data()[key] };
              }
            });
            return next;
          });
        }
      },
      () => {}
    );
    return unsubscribe;
  }, []);

  return images;
}
