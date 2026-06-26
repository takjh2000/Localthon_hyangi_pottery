import { useState } from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Test from './pages/Test';
import Result from './pages/Result';
import ProductDetail from './pages/ProductDetail';
import QRPage from './pages/QR';
import Admin from './pages/Admin';

/* 헤더가 포함된 공통 레이아웃 */
function PublicLayout({ lang, setLang }) {
  return (
    <>
      <Header lang={lang} setLang={setLang} />
      <Outlet />
    </>
  );
}

export default function App() {
  const [lang, setLang] = useState('ko');

  return (
    <BrowserRouter>
      <Routes>
        {/* 헤더 없는 단독 페이지 */}
        <Route path="/admin" element={<Admin />} />
        <Route path="/test" element={<Test lang={lang} />} />
        <Route path="/result" element={<Result lang={lang} />} />
        <Route path="/products/:categoryId" element={<ProductDetail lang={lang} />} />

        {/* 일반 페이지 — 헤더 포함 */}
        <Route element={<PublicLayout lang={lang} setLang={setLang} />}>
          <Route path="/" element={<><Home lang={lang} /><Footer lang={lang} /></>} />
          <Route path="/qr" element={<QRPage lang={lang} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
