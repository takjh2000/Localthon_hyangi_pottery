import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { categories as staticCategories } from '../data/productData';

/**
 * Firestore 'categories' 컬렉션을 실시간으로 구독합니다.
 * Firestore에 데이터가 없으면 productData.js의 정적 데이터를 사용합니다.
 */
export function useCategories() {
  const [categories, setCategories] = useState(staticCategories);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'categories'),
      (snapshot) => {
        if (!snapshot.empty) {
          const firestoreCats = snapshot.docs.map(doc => doc.data());
          const firestoreIds  = new Set(firestoreCats.map(c => c.id));
          // Firestore에 없는 정적 카테고리도 함께 표시
          const missing = staticCategories.filter(c => !firestoreIds.has(c.id));
          const merged  = [...firestoreCats, ...missing]
            .map(cat => {
              // 정적 데이터를 base로, Firestore 데이터로 override
              const staticCat = staticCategories.find(s => s.id === cat.id);
              return {
                ...(staticCat ?? {}),
                ...cat,
                order: staticCat?.order ?? cat.order ?? 99,
              };
            })
            .sort((a, b) => a.order - b.order);
          setCategories(merged);
        }
        // 비어있으면 정적 데이터 유지
        setLoading(false);
      },
      () => {
        // Firestore 연결 실패 시 정적 데이터 유지
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return { categories, loading };
}
