import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import ProductDetail from "./ProductDetail";
import PostDetail from "./PostDetail";
import Cart from "./Cart";
import Checkout from "./Checkout";
import CustomerRegister from "./CustomerRegister";
import CustomerLogin from "./CustomerLogin";
import "./App.css";

const API_URL = "https://localhost:7192";

function HomePage() {
    const [posts, setPosts] = useState([]);
    const [products, setProducts] = useState([]);
    const [cartCount, setCartCount] = useState(0);
    const [searchText, setSearchText] = useState("");

    const [selectedHotCategory, setSelectedHotCategory] = useState("Tất cả");
    const [selectedGoodCategory, setSelectedGoodCategory] = useState("Tất cả");

    const [hotStart, setHotStart] = useState(0);
    const [goodStart, setGoodStart] = useState(0);

    useEffect(() => {
        fetch(`${API_URL}/api/posts`)
            .then((res) => res.json())
            .then((data) => setPosts(data))
            .catch((err) => console.error("Lỗi gọi API bài viết:", err));

        fetch(`${API_URL}/api/products`)
            .then((res) => res.json())
            .then((data) => setProducts(data))
            .catch((err) => console.error("Lỗi gọi API sản phẩm:", err));

        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(totalQuantity);
    }, []);

    const productCategories = [
        "Tất cả",
        ...new Set(
            products
                .map((item) => item.categoryProductName)
                .filter((name) => name && name.trim() !== "")
        ),
    ];

    const removeVietnameseTones = (text) => {
        return (text || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    };

    const searchedProducts = products.filter((item) => {
        const keyword = removeVietnameseTones(searchText);

        if (keyword === "") {
            return true;
        }

        const productName = removeVietnameseTones(item.name);
        const categoryName = removeVietnameseTones(item.categoryProductName);

        return (
            productName.includes(keyword) ||
            categoryName.includes(keyword)
        );
    });

    const filterByCategory = (list, category) => {
        if (category === "Tất cả") {
            return list;
        }

        return list.filter((item) => item.categoryProductName === category);
    };

    const hotFilteredProducts = filterByCategory(searchedProducts, selectedHotCategory);

    const hotProducts = hotFilteredProducts.slice(hotStart, hotStart + 5);

    const saleProducts = searchedProducts
        .filter((item) => Number(item.price) <= 100000)
        .slice(0, 5);

    const goodFilteredProducts = filterByCategory(
        searchedProducts.filter((item) => Number(item.price) > 100000),
        selectedGoodCategory
    );

    const displayedGoodProducts = goodFilteredProducts.slice(goodStart, goodStart + 6);

    const handleHotPrev = () => {
        setHotStart((prev) => {
            if (hotFilteredProducts.length <= 5) return 0;

            return prev - 5 < 0
                ? Math.max(hotFilteredProducts.length - 5, 0)
                : prev - 5;
        });
    };

    const handleHotNext = () => {
        setHotStart((prev) => {
            if (hotFilteredProducts.length <= 5) return 0;

            return prev + 5 >= hotFilteredProducts.length ? 0 : prev + 5;
        });
    };

    const handleGoodPrev = () => {
        setGoodStart((prev) => {
            if (goodFilteredProducts.length <= 6) return 0;

            return prev - 6 < 0
                ? Math.max(goodFilteredProducts.length - 6, 0)
                : prev - 6;
        });
    };

    const handleGoodNext = () => {
        setGoodStart((prev) => {
            if (goodFilteredProducts.length <= 6) return 0;

            return prev + 6 >= goodFilteredProducts.length ? 0 : prev + 6;
        });
    };

    const changeHotCategory = (category) => {
        setSelectedHotCategory(category);
        setHotStart(0);
    };

    const changeGoodCategory = (category) => {
        setSelectedGoodCategory(category);
        setGoodStart(0);
    };   

    const ProductMiniCard = ({ item }) => (
        <div className="product-mini-card">
            <Link to={`/product/${item.id}`} className="product-mini-image">
                <img
                    src={
                        item.imageUrl
                            ? `${API_URL}${item.imageUrl}`
                            : "https://via.placeholder.com/300x200"
                    }
                    alt={item.name}
                />
            </Link>

            <div className="product-mini-info">
                <h3>{item.name}</h3>

                <p className="product-mini-category">
                    {item.categoryProductName || "Linh kiện IoT"}
                </p>

                <p className="product-mini-price">
                    {Number(item.price).toLocaleString("vi-VN")}đ
                </p>

                <Link className="product-mini-link" to={`/product/${item.id}`}>
                    Xem chi tiết
                </Link>
            </div>
        </div>
    );

    return (
        <div className="home-page">
            <div className="site-container">
                <header className="shop-header">
                    <div className="header-main">
                        <Link to="/" className="shop-logo">
                            <span className="logo-main">NhuY</span>
                            <span className="logo-sub">SmartHome</span>
                        </Link>

                        <div className="search-box no-select">
                            <input
                                type="text"
                                placeholder="Tìm Arduino, ESP32, cảm biến, module..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />

                            <button type="button">
                                🔍
                            </button>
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
                        <Link to="/" className="active">Trang chủ</Link>
                        <a href="#products">Sản phẩm</a>
                        <a href="#sale">Sale linh kiện</a>
                        <a href="#posts">Tin tức IoT</a>
                        <a href="#footer">Liên hệ</a>

                        <div className="menu-hotline">
                            ☎ Hotline: 0909.000.000
                        </div>
                    </nav>
                </header>
            </div>

            <main className="main-wrapper">
                <div className="site-container">
                    <section className="hero-banner">
                        <div className="hero-text">
                            <span className="hero-small-title">
                                Shop linh kiện điện tử & IoT
                            </span>

                            <h1>
                                Linh kiện Arduino, cảm biến và thiết bị IoT cho sinh viên
                            </h1>

                            <p>
                                Cung cấp mạch Arduino, ESP32, cảm biến, module relay,
                                đèn thông minh và động cơ nhỏ phục vụ học tập, nghiên cứu
                                và làm đồ án IoT.
                            </p>

                            <div className="hero-buttons">
                                <a href="#products">Xem sản phẩm</a>
                                <a href="#posts" className="outline-btn">
                                    Xem bài viết
                                </a>
                            </div>
                        </div>

                        <div className="hero-image-box">
                            <img
                                src={`${API_URL}/img/iot-banner.jpg`}
                                alt="Linh kiện điện tử và IoT"
                            />
                        </div>
                    </section>
                </div>

                <section className="service-strip">
                    <div className="service-item">
                        <div className="service-icon">🚚</div>
                        <h4>Giao linh kiện nhanh</h4>
                        <p>Hỗ trợ giao hàng tận nơi</p>
                    </div>

                    <div className="service-item">
                        <div className="service-icon">💳</div>
                        <h4>Thanh toán COD</h4>
                        <p>Nhận hàng rồi thanh toán</p>
                    </div>

                    <div className="service-item">
                        <div className="service-icon">🎓</div>
                        <h4>Hỗ trợ sinh viên</h4>
                        <p>Tư vấn chọn linh kiện đồ án</p>
                    </div>

                    <div className="service-item">
                        <div className="service-icon">🛠</div>
                        <h4>Bảo hành kỹ thuật</h4>
                        <p>Đổi trả khi có lỗi linh kiện</p>
                    </div>
                </section>

                <section className="product-section" id="products">
                    <div className="section-head">
                        <div>
                            <span className="head-line"></span>
                            <h2>Sản phẩm hot</h2>
                        </div>

                        <div className="section-control">
                            <button type="button" className="arrow-btn" onClick={handleHotPrev}>
                                ←
                            </button>

                            <div className="product-tabs">
                                {productCategories.map((category) => (
                                    <button
                                        key={category}
                                        type="button"
                                        className={selectedHotCategory === category ? "active" : ""}
                                        onClick={() => changeHotCategory(category)}
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>

                            <button type="button" className="arrow-btn" onClick={handleHotNext}>
                                →
                            </button>
                        </div>
                    </div>

                    <div className="product-mini-grid">
                        {hotProducts.length > 0 ? (
                            hotProducts.map((item) => (
                                <ProductMiniCard key={item.id} item={item} />
                            ))
                        ) : (
                            <p className="empty-product-text">
                                Chưa có sản phẩm thuộc danh mục này.
                            </p>
                        )}
                    </div>

                    <div className="view-all-wrap">
                        <Link to="/products/hot" className="view-all-btn">
                            Xem toàn bộ sản phẩm hot
                        </Link>
                    </div>
                </section>

                

                <section className="sale-section" id="sale">
                    <div className="sale-inner">
                        <div className="section-head white-head">
                            <div>
                                <span className="head-line"></span>
                                <h2>Sale đồng giá - Đừng lo về giá</h2>
                            </div>
                        </div>

                        <div className="sale-banner">
                            <div>
                                <span>Mini IoT Collection</span>
                                <h3>Linh kiện giá tốt cho sinh viên làm đồ án</h3>
                                <p>Arduino, cảm biến, relay, module điện tử giá dễ tiếp cận.</p>
                            </div>
                        </div>

                        <div className="sale-product-row">
                            {saleProducts.map((item) => (
                                <ProductMiniCard key={item.id} item={item} />
                            ))}
                        </div>

                        <div className="view-all-wrap">
                            <Link to="/products/sale" className="view-all-btn orange-btn">
                                Xem toàn bộ sản phẩm sale
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="product-section">
                    <div className="section-head">
                        <div>
                            <span className="head-line"></span>
                            <h2>Sản phẩm giá tốt</h2>
                        </div>

                        <div className="section-control">
                            <button type="button" className="arrow-btn" onClick={handleGoodPrev}>
                                ←
                            </button>

                            <div className="product-tabs">
                                {productCategories.map((category) => (
                                    <button
                                        key={category}
                                        type="button"
                                        className={selectedGoodCategory === category ? "active" : ""}
                                        onClick={() => changeGoodCategory(category)}
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>

                            <button type="button" className="arrow-btn" onClick={handleGoodNext}>
                                →
                            </button>
                        </div>
                    </div>

                    <div className="good-price-layout">
                        <div className="good-price-large">
                            {displayedGoodProducts[0] && (
                                <ProductMiniCard item={displayedGoodProducts[0]} />
                            )}
                        </div>

                        <div className="good-price-grid">
                            {displayedGoodProducts.slice(1).map((item) => (
                                <ProductMiniCard key={item.id} item={item} />
                            ))}
                        </div>
                    </div>
                </section>

                <section className="news-section" id="posts">
                    <div className="section-head">
                        <div>
                            <span className="head-line"></span>
                            <h2>Tin tức công nghệ</h2>
                        </div>
                    </div>

                    <div className="news-grid">
                        {posts.map((item) => (
                            <div className="news-card" key={item.id}>
                                <Link to={`/post/${item.id}`} className="news-img">
                                    <img
                                        src={`${API_URL}${item.imageUrl}`}
                                        alt={item.title}
                                    />
                                </Link>

                                <div className="news-body">
                                    <p className="news-date">
                                        📅 {new Date(item.createdDate).toLocaleDateString("vi-VN")}
                                    </p>

                                    <h3>{item.title}</h3>

                                    <p className="news-category">
                                        Danh mục: {item.categoryName}
                                    </p>

                                    <Link className="read-more" to={`/post/${item.id}`}>
                                        Xem thêm →
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <footer className="alena-footer" id="footer">
                <div className="newsletter-bar">
                    <h3>Nhập thông tin khuyến mãi từ chúng tôi</h3>

                    <div className="newsletter-form">
                        <input type="email" placeholder="Nhập email của bạn" />
                        <button type="button">Gửi</button>
                    </div>
                </div>

                <div className="footer-main">
                    <div className="footer-col footer-brand">
                        <h2>
                            NhuY<span>SmartHome</span>
                        </h2>

                        <p className="brand-desc">
                            Shop linh kiện điện tử, Arduino, cảm biến và thiết bị IoT
                            phục vụ sinh viên làm đồ án, học tập và nghiên cứu.
                        </p>

                        <p>📍 TP. Hồ Chí Minh</p>
                        <p>🕘 Giờ làm việc: 8:00 - 22:00</p>
                        <p>☎ Hotline: <b>0909.000.000</b></p>
                    </div>

                    <div className="footer-col">
                        <h4>Về chúng tôi</h4>
                        <Link to="/">Trang chủ</Link>
                        <Link to="/products">Sản phẩm</Link>
                        <Link to="/news">Tin tức công nghệ</Link>
                        <Link to="/contact">Liên hệ</Link>
                    </div>

                    <div className="footer-col">
                        <h4>Hỗ trợ khách hàng</h4>
                        <Link to="/info/huong-dan-mua-hang">Hướng dẫn mua hàng</Link>
                        <Link to="/info/chinh-sach-bao-hanh">Chính sách bảo hành</Link>
                        <Link to="/info/chinh-sach-doi-tra">Chính sách đổi trả</Link>
                        <Link to="/info/ho-tro-sinh-vien">Hỗ trợ sinh viên</Link>
                    </div>
                </div>

                <div className="footer-bottom">
                    © 2026 NhuY SmartHome. All Rights Reserved.
                </div>
            </footer>
        </div>
    );
}


function ProductListPage({ title, type }) {
    const [searchText, setSearchText] = useState("");
    const [products, setProducts] = useState([]);
    const [cartCount, setCartCount] = useState(0);

    useEffect(() => {
        fetch(`${API_URL}/api/products`)
            .then((res) => res.json())
            .then((data) => setProducts(data))
            .catch((err) => console.error("Lỗi gọi API sản phẩm:", err));

        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(totalQuantity);
    }, []);

    const searchedProducts = products.filter((item) => {
        const keyword = searchText.toLowerCase().trim();

        if (keyword === "") {
            return true;
        }

        return (
            item.name?.toLowerCase().includes(keyword) ||
            item.description?.toLowerCase().includes(keyword) ||
            item.categoryProductName?.toLowerCase().includes(keyword)
        );
    });

    let displayProducts = searchedProducts;

    if (type === "sale") {
        displayProducts = searchedProducts.filter((item) => Number(item.price) <= 100000);
    }

    if (type === "hot") {
        displayProducts = searchedProducts.slice(0, 12);
    }

    return (
        <div className="home-page">
            <div className="site-container">
                <header className="shop-header">
                    <div className="header-main">
                        <Link to="/" className="shop-logo">
                            <span className="logo-main">NhuY</span>
                            <span className="logo-sub">SmartHome</span>
                        </Link>

                        <div className="search-box no-select">
                            <input
                                type="text"
                                placeholder="Tìm Arduino, ESP32, cảm biến, module..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />

                            <button
                                type="button"
                                onClick={() => {
                                    document.getElementById("products")?.scrollIntoView({
                                        behavior: "smooth",
                                    });
                                }}
                            >
                                🔍
                            </button>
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
                        <Link to="/">Trang chủ</Link>
                        <Link to="/products" className={type === "all" ? "active" : ""}>
                            Sản phẩm
                        </Link>
                        <Link to="/products/hot" className={type === "hot" ? "active" : ""}>
                            Sản phẩm hot
                        </Link>
                        <Link to="/products/sale" className={type === "sale" ? "active" : ""}>
                            Sale linh kiện
                        </Link>
                        <Link to="/news">Tin tức công nghệ</Link>
                        <Link to="/contact">Liên hệ</Link>

                        <div className="menu-hotline">
                            ☎ Hotline: 0909.000.000
                        </div>
                    </nav>
                </header>
            </div>

            <section className="list-page-hero">
                <div className="list-page-hero-inner">
                    <div>
                        <span>Shop linh kiện điện tử & IoT</span>
                        <h1>{title}</h1>
                        <p>
                            Tổng hợp các sản phẩm Arduino, ESP32, cảm biến,
                            module relay và linh kiện thực hành dành cho sinh viên.
                        </p>
                    </div>

                    <img
                        src={`${API_URL}/img/iot-hero.jpg`}
                        alt="Linh kiện IoT"
                    />
                </div>
            </section>

            <section className="service-strip list-service-strip">
                <div className="service-item">
                    <div className="service-icon">🚚</div>
                    <h4>Giao linh kiện nhanh</h4>
                    <p>Hỗ trợ giao hàng tận nơi</p>
                </div>

                <div className="service-item">
                    <div className="service-icon">💳</div>
                    <h4>Thanh toán COD</h4>
                    <p>Nhận hàng rồi thanh toán</p>
                </div>

                <div className="service-item">
                    <div className="service-icon">🎓</div>
                    <h4>Hỗ trợ sinh viên</h4>
                    <p>Tư vấn chọn linh kiện đồ án</p>
                </div>

                <div className="service-item">
                    <div className="service-icon">🛠</div>
                    <h4>Bảo hành kỹ thuật</h4>
                    <p>Đổi trả khi có lỗi linh kiện</p>
                </div>
            </section>

            <main className="product-list-page">
                <div className="product-list-container">
                    <div className="detail-breadcrumb">
                        <Link to="/">Trang chủ</Link>
                        <span>/</span>
                        <b>{title}</b>
                    </div>

                    <div className="product-list-title">
                        <span></span>
                        <h1>{title}</h1>
                        <p>
                            Danh sách linh kiện điện tử, Arduino, cảm biến và module IoT.
                        </p>
                    </div>

                    <div className="alena-product-grid">
                        {displayProducts.map((item) => (
                            <div className="alena-product-card" key={item.id}>
                                <Link to={`/product/${item.id}`} className="alena-product-image">
                                    <img
                                        src={
                                            item.imageUrl
                                                ? `${API_URL}${item.imageUrl}`
                                                : "https://via.placeholder.com/300x200"
                                        }
                                        alt={item.name}
                                    />
                                </Link>

                                <div className="alena-product-info">
                                    <Link to={`/product/${item.id}`}>
                                        <h3>{item.name}</h3>
                                    </Link>

                                    <p>{item.categoryProductName || "Linh kiện IoT"}</p>

                                    <strong>
                                        {Number(item.price).toLocaleString("vi-VN")}đ
                                    </strong>

                                    <Link className="alena-detail-link" to={`/product/${item.id}`}>
                                        Xem chi tiết
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            <footer className="alena-footer" id="footer">
                <div className="newsletter-bar">
                    <h3>Nhập thông tin khuyến mãi từ chúng tôi</h3>

                    <div className="newsletter-form">
                        <input type="email" placeholder="Nhập email của bạn" />
                        <button type="button">Gửi</button>
                    </div>
                </div>

                <div className="footer-main">
                    <div className="footer-col footer-brand">
                        <h2>
                            NhuY<span>SmartHome</span>
                        </h2>

                        <p className="brand-desc">
                            Shop linh kiện điện tử, Arduino, cảm biến và thiết bị IoT
                            phục vụ sinh viên làm đồ án, học tập và nghiên cứu.
                        </p>

                        <p>📍 TP. Hồ Chí Minh</p>
                        <p>🕘 Giờ làm việc: 8:00 - 22:00</p>
                        <p>☎ Hotline: <b>0909.000.000</b></p>
                    </div>

                    <div className="footer-col">
                        <h4>Về chúng tôi</h4>
                        <Link to="/">Trang chủ</Link>
                        <Link to="/products">Sản phẩm</Link>
                        <Link to="/news">Tin tức công nghệ</Link>
                        <Link to="/contact">Liên hệ</Link>
                    </div>

                    <div className="footer-col">
                        <h4>Hỗ trợ khách hàng</h4>
                        <Link to="/info/huong-dan-mua-hang">Hướng dẫn mua hàng</Link>
                        <Link to="/info/chinh-sach-bao-hanh">Chính sách bảo hành</Link>
                        <Link to="/info/chinh-sach-doi-tra">Chính sách đổi trả</Link>
                        <Link to="/info/ho-tro-sinh-vien">Hỗ trợ sinh viên</Link>
                    </div>
                </div>

                <div className="footer-bottom">
                    © 2026 NhuY SmartHome. All Rights Reserved.
                </div>
            </footer>
        </div>
    );
}

function NewsPage() {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        fetch(`${API_URL}/api/posts`)
            .then((res) => res.json())
            .then((data) => setPosts(data))
            .catch((err) => console.error("Lỗi gọi API bài viết:", err));
    }, []);

    return (
        <div className="product-list-page">
            <div className="product-list-container">
                <Link to="/" className="breadcrumb-link">
                    ← Quay lại trang chủ
                </Link>

                <div className="product-list-title">
                    <span></span>
                    <h1>Tin tức công nghệ</h1>
                    <p>Các bài viết về IoT, Arduino, cảm biến và thiết bị thông minh.</p>
                </div>

                <div className="news-grid">
                    {posts.map((item) => (
                        <div className="news-card" key={item.id}>
                            <Link to={`/post/${item.id}`} className="news-img">
                                <img src={`${API_URL}${item.imageUrl}`} alt={item.title} />
                            </Link>

                            <div className="news-body">
                                <p className="news-date">
                                    📅 {new Date(item.createdDate).toLocaleDateString("vi-VN")}
                                </p>

                                <h3>{item.title}</h3>

                                <p className="news-category">
                                    Danh mục: {item.categoryName}
                                </p>

                                <Link className="read-more" to={`/post/${item.id}`}>
                                    Xem thêm →
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function ContactPage() {
    return (
        <div className="info-page">
            <div className="info-card">
                <Link to="/" className="breadcrumb-link">
                    ← Quay lại trang chủ
                </Link>

                <h1>Liên hệ</h1>

                <p><b>Shop:</b> NhuY SmartHome</p>
                <p><b>Hotline:</b> 0909.000.000</p>
                <p><b>Email:</b> support@nhuysmart.home</p>
                <p><b>Địa chỉ:</b> TP. Hồ Chí Minh</p>

                <p>
                    Shop chuyên cung cấp linh kiện điện tử, Arduino, cảm biến,
                    module relay, ESP32 và thiết bị IoT phục vụ sinh viên làm đồ án.
                </p>
            </div>
        </div>
    );
}

function InfoPage({ title, content }) {
    return (
        <div className="info-page">
            <div className="info-card">
                <Link to="/" className="breadcrumb-link">
                    ← Quay lại trang chủ
                </Link>

                <h1>{title}</h1>

                {content.map((line, index) => (
                    <p key={index}>{line}</p>
                ))}
            </div>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<HomePage />} />

                <Route path="/products" element={<ProductListPage title="Tất cả sản phẩm" type="all" />} />
                <Route path="/products/hot" element={<ProductListPage title="Sản phẩm hot" type="hot" />} />
                <Route path="/products/sale" element={<ProductListPage title="Sản phẩm sale" type="sale" />} />

                <Route path="/news" element={<NewsPage />} />
                <Route path="/contact" element={<ContactPage />} />

                <Route
                    path="/info/huong-dan-mua-hang"
                    element={
                        <InfoPage
                            title="Hướng dẫn mua hàng"
                            content={[
                                "Khách hàng chọn sản phẩm cần mua, bấm xem chi tiết và thêm vào giỏ hàng.",
                                "Sau đó vào giỏ hàng, chọn sản phẩm cần thanh toán và điền thông tin nhận hàng.",
                                "Shop sẽ liên hệ xác nhận đơn hàng trước khi giao."
                            ]}
                        />
                    }
                />

                <Route
                    path="/info/chinh-sach-bao-hanh"
                    element={
                        <InfoPage
                            title="Chính sách bảo hành"
                            content={[
                                "Các sản phẩm linh kiện điện tử được hỗ trợ kiểm tra lỗi kỹ thuật.",
                                "Sản phẩm lỗi do nhà cung cấp sẽ được hỗ trợ đổi trả theo tình trạng thực tế.",
                                "Không bảo hành sản phẩm cháy nổ do đấu sai nguồn hoặc sử dụng sai hướng dẫn."
                            ]}
                        />
                    }
                />

                <Route
                    path="/info/chinh-sach-doi-tra"
                    element={
                        <InfoPage
                            title="Chính sách đổi trả"
                            content={[
                                "Khách hàng kiểm tra sản phẩm khi nhận hàng.",
                                "Sản phẩm còn nguyên tình trạng, chưa hàn nối hoặc làm hỏng có thể được hỗ trợ đổi trả.",
                                "Thời gian hỗ trợ đổi trả áp dụng theo từng loại linh kiện."
                            ]}
                        />
                    }
                />

                <Route
                    path="/info/ho-tro-sinh-vien"
                    element={
                        <InfoPage
                            title="Hỗ trợ sinh viên"
                            content={[
                                "Shop hỗ trợ tư vấn chọn linh kiện Arduino, ESP32, cảm biến và module IoT.",
                                "Phù hợp cho sinh viên làm đồ án môn học, thực hành điện tử và dự án nhà thông minh.",
                                "Có thể tư vấn combo linh kiện theo đề tài thực tế."
                            ]}
                        />
                    }
                />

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