import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import ProductDetail from "./ProductDetail";
import PostDetail from "./PostDetail";
import Cart from "./Cart";
import Checkout from "./Checkout";
import CustomerRegister from "./CustomerRegister";
import CustomerLogin from "./CustomerLogin";
import "./App.css";

function HomePage() {
    const [posts, setPosts] = useState([]);
    const [products, setProducts] = useState([]);
    const [cartCount, setCartCount] = useState(0);

    useEffect(() => {
        fetch("https://localhost:7192/api/posts")
            .then((res) => res.json())
            .then((data) => setPosts(data))
            .catch((err) => console.error("Lỗi gọi API bài viết:", err));

        fetch("https://localhost:7192/api/products")
            .then((res) => res.json())
            .then((data) => setProducts(data))
            .catch((err) => console.error("Lỗi gọi API sản phẩm:", err));

        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(totalQuantity);
    }, []);

    return (
        <div>
            <header className="shop-header">
                <div className="header-main">
                    <Link to="/" className="shop-logo">
                        <span className="logo-main">NhuY</span>
                        <span className="logo-sub">SmartHome</span>
                    </Link>
                    <div className="search-box">
                        <select>
                            <option>Tất cả</option>
                            <option>Arduino</option>
                            <option>Cảm biến</option>
                            <option>Module IoT</option>
                        </select>

                        <input type="text" placeholder="Tìm sản phẩm bạn mong muốn" />

                        <button type="button">🔍</button>
                    </div>

                    <div className="header-actions">
                        <Link to="/login" className="login-link">
                            👤 Đăng nhập / Đăng ký
                        </Link>

                        <Link to="/cart" className="cart-icon">
                            🛒
                            <span>{cartCount}</span>
                        </Link>
                    </div>
                </div>

                <nav className="category-menu">
                    <Link to="/" className="active">
                        Trang chủ
                    </Link>

                    <a href="#posts">Tin tức</a>

                    <a href="#products">Sản phẩm</a>

                    <Link to="/cart">Giỏ hàng</Link>
                </nav>
            </header>

            <main className="main-wrapper">
                <section className="hero-banner">
                    <div className="hero-text">
                        <span className="hero-small-title">Shop linh kiện điện tử & IoT</span>

                        <h1>Linh kiện Arduino, cảm biến và thiết bị IoT cho sinh viên</h1>

                        <p>
                            Cung cấp mạch Arduino, ESP32, cảm biến, module relay, đèn thông minh
                            và động cơ nhỏ phục vụ học tập, nghiên cứu và làm đồ án IoT.
                        </p>
                    </div>

                    <div className="hero-image-box">
                        <img
                            src="https://localhost:7192/img/iot-banner.jpg"
                            alt="Sản phẩm công nghệ"
                        />
                    </div>
                </section>

                <section className="section-block" id="posts">
                    <div className="section-title">
                        <h2>Danh sách bài viết</h2>
                        <p>Các bài viết được lấy trực tiếp từ WebAPI ASP.NET Core.</p>
                    </div>

                    <div className="grid center-grid">
                        {posts.map((item) => (
                            <div className="card" key={item.id}>
                                <img
                                    src={"https://localhost:7192" + item.imageUrl}
                                    alt={item.title}
                                />

                                <div className="card-body">
                                    <h3>{item.title}</h3>

                                    <p>
                                        <b>Danh mục:</b> {item.categoryName}
                                    </p>

                                    <p>
                                        <b>Ngày đăng:</b>{" "}
                                        {new Date(item.createdDate).toLocaleDateString("vi-VN")}
                                    </p>

                                    <Link className="detail-button" to={`/post/${item.id}`}>
                                        Xem chi tiết bài viết
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="section-block" id="products">
                    <div className="section-title">
                        <h2>Danh sách sản phẩm</h2>
                        <p>Sản phẩm có tồn kho, giá bán và danh mục rõ ràng.</p>
                    </div>

                    <div className="grid center-grid">
                        {products.map((item) => (
                            <div className="card" key={item.id}>
                                <img
                                    src={
                                        item.imageUrl
                                            ? "https://localhost:7192" + item.imageUrl
                                            : "https://via.placeholder.com/300x200"
                                    }
                                    alt={item.name}
                                />

                                <div className="card-body">
                                    <h3>{item.name}</h3>

                                    <p className="description">{item.description}</p>

                                    <p>
                                        <b>Giá:</b>{" "}
                                        <span className="price-text">
                                            {Number(item.price).toLocaleString("vi-VN")} đ
                                        </span>
                                    </p>

                                    <p>
                                        <b>Tồn kho:</b> {item.stockQuantity}
                                    </p>

                                    <p>
                                        <b>Danh mục:</b> {item.categoryProductName}
                                    </p>

                                    <Link className="detail-button" to={`/product/${item.id}`}>
                                        Xem chi tiết sản phẩm
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/post/:id" element={<PostDetail />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/register" element={<CustomerRegister />} />
                <Route path="/login" element={<CustomerLogin />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;