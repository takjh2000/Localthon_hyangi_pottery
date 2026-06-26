/**
 * Cloudinary URL에 고화질 변환 파라미터를 삽입합니다.
 *
 * q_auto:best — Cloudinary 자동 품질 중 최고 단계 (거의 무손실 수준)
 * f_auto      — WebP 지원 브라우저는 WebP, 미지원 시 원본 포맷 유지
 *
 * Cloudinary가 아닌 URL(Blob, 외부 CDN 등)은 그대로 반환합니다.
 */
export function hqUrl(url) {
  if (!url || !url.includes('res.cloudinary.com')) return url;
  // 이미 변환 파라미터가 있으면 중복 삽입 방지
  if (url.includes('/upload/q_')) return url;
  return url.replace('/upload/', '/upload/q_auto:best,f_auto/');
}
