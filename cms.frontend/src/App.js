import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";

import ProductDetail from "./ProductDetail";
import PostDetail from "./PostDetail";
import Cart from "./Cart";
import Checkout from "./Checkout";
import CustomerRegister from "./CustomerRegister";
import CustomerLogin from "./CustomerLogin";
import ContactPage from "./ContactPage";
import HomePage from "./pages/HomePage";
import ProductListPage from "./pages/ProductListPage";
import NewsPage from "./pages/NewsPage";
import InfoPage from "./pages/InfoPage";

import "./App.css";

const API_URL = "https://localhost:7192";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<HomePage API_URL={API_URL} />} />

                <Route path="/products" element={<ProductListPage title="Toàn bộ sản phẩm" type="all" API_URL={API_URL} />} />
                <Route path="/products/hot" element={<ProductListPage title="Sản phẩm hot" type="hot" API_URL={API_URL} />} />
                <Route path="/products/sale" element={<ProductListPage title="Sale linh kiện" type="sale" API_URL={API_URL} />} />

                <Route path="/product/:id" element={<ProductDetail API_URL={API_URL} />} />
                <Route path="/post/:id" element={<PostDetail />} />

                <Route path="/news" element={<NewsPage />} />
                <Route path="/contact" element={<ContactPage API_URL={API_URL} />} />

                <Route path="/info/huong-dan-mua-hang" element={<InfoPage type="guide" />} />
                <Route path="/info/chinh-sach-bao-hanh" element={<InfoPage type="warranty" />} />
                <Route path="/info/ho-tro-sinh-vien" element={<InfoPage type="student" />} />

                <Route path="/info/chinh-sach-doi-tra" element={<Navigate to="/info/chinh-sach-bao-hanh" replace />} />

                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/register" element={<CustomerRegister />} />
                <Route path="/login" element={<CustomerLogin />} />

                <Route
                    path="*"
                    element={
                        <div style={{ padding: "80px", textAlign: "center" }}>
                            <h2>Không tìm thấy trang</h2>
                            <Link to="/">Quay lại trang chủ</Link>
                        </div>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;