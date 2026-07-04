import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { getCartQuantity } from "../utils/cartUtils";

function Header() {
    const navigate = useNavigate();

    const [customer, setCustomer] = useState(null);
    const [keyword, setKeyword] = useState("");
    const [cartQuantity, setCartQuantity] = useState(0);

    useEffect(() => {
        const savedCustomer = localStorage.getItem("customer");

        if (savedCustomer) {
            try {
                setCustomer(JSON.parse(savedCustomer));
            } catch (error) {
                console.error("Lỗi đọc customer từ localStorage:", error);
                localStorage.removeItem("customer");
            }
        }
    }, []);

    useEffect(() => {
        const updateCartQuantity = () => {
            setCartQuantity(getCartQuantity());
        };

        updateCartQuantity();

        window.addEventListener("cartUpdated", updateCartQuantity);
        window.addEventListener("storage", updateCartQuantity);

        return () => {
            window.removeEventListener("cartUpdated", updateCartQuantity);
            window.removeEventListener("storage", updateCartQuantity);
        };
    }, []);

    const handleSearch = (event) => {
        event.preventDefault();

        const searchValue = keyword.trim();

        if (!searchValue) {
            navigate("/products");
            return;
        }

        navigate(`/products?keyword=${encodeURIComponent(searchValue)}`);
    };

    const handleLogout = async () => {
        try {
            await axiosClient.post("/Customers/logout");
        } catch (error) {
            console.error("Lỗi gọi API đăng xuất:", error);
        } finally {
            localStorage.removeItem("customer");
            setCustomer(null);
            alert("Đăng xuất thành công!");
            navigate("/login");
        }
    };

    const getLinkClass = ({ isActive }) => {
        return isActive ? "active" : "";
    };

    const customerName =
        customer?.fullName ||
        customer?.FullName ||
        customer?.name ||
        customer?.customerName ||
        customer?.email ||
        "Khách hàng";

    return (
        <header className="common-header">
            <TopBar />

            <div className="common-header-main">
                <NavLink to="/" className="common-logo">
                    NhuY<span>SmartHome</span>
                </NavLink>

                <form className="common-search" onSubmit={handleSearch}>
                    <input
                        type="text"
                        value={keyword}
                        placeholder="Tìm Arduino, ESP32, cảm biến, module..."
                        onChange={(event) => setKeyword(event.target.value)}
                    />

                    <button type="submit" aria-label="Tìm kiếm">
                        🔍
                    </button>
                </form>

                <div className="common-header-actions">
                    {customer ? (
                        <div className="customer-account">
                            <span className="customer-welcome">
                                👤 Xin chào, <strong>{customerName}</strong>
                            </span>

                            <button
                                type="button"
                                className="customer-logout-button"
                                onClick={handleLogout}
                            >
                                Đăng xuất
                            </button>
                        </div>
                    ) : (
                        <NavLink to="/login">
                            👤 Đăng nhập
                        </NavLink>
                    )}

                    <NavLink to="/cart" className="common-cart-link">
                        <span className="cart-icon">🛒</span>

                        {cartQuantity > 0 && (
                            <span className="cart-badge">
                                {cartQuantity > 99 ? "99+" : cartQuantity}
                            </span>
                        )}
                    </NavLink>
                </div>
            </div>

            <nav className="common-navigation">
                <NavLink to="/" end className={getLinkClass}>
                    Trang chủ
                </NavLink>

                <NavLink to="/products" end className={getLinkClass}>
                    Cửa hàng
                </NavLink>

                <NavLink to="/products/hot" className={getLinkClass}>
                    Sản phẩm hot
                </NavLink>

                <NavLink to="/products/sale" className={getLinkClass}>
                    Sale linh kiện
                </NavLink>

                <NavLink to="/news" className={getLinkClass}>
                    Tin tức công nghệ
                </NavLink>

                <NavLink to="/contact" className={getLinkClass}>
                    Liên hệ
                </NavLink>

                <span className="common-hotline">
                    ☎ Hotline: 0364897706
                </span>
            </nav>
        </header>
    );
}

function TopBar() {
    return (
        <div className="common-top-bar">
            <div className="common-top-bar-content">
                <span className="top-bar-hotline">
                    ☎ Hotline: 0364897706
                </span>

                <span className="top-bar-email">
                    ✉ doannhuy17062005@gmail.com
                </span>
            </div>
        </div>
    );
}

export default Header;