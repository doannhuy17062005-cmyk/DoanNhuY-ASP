
import { useEffect, useState } from "react";
import {
    NavLink,
    useNavigate,
} from "react-router-dom";

import axiosClient from "../api/axiosClient";

function Header() {
    const navigate = useNavigate();

    const [customer, setCustomer] =
        useState(null);

    useEffect(() => {
        const savedCustomer =
            localStorage.getItem("customer");

        if (!savedCustomer) {
            setCustomer(null);
            return;
        }

        try {
            const parsedCustomer =
                JSON.parse(savedCustomer);

            const customerData =
                parsedCustomer?.data ??
                parsedCustomer;

            setCustomer(customerData);
        } catch (error) {
            console.error(
                "Lỗi đọc thông tin khách hàng:",
                error
            );

            localStorage.removeItem(
                "customer"
            );

            setCustomer(null);
        }
    }, []);

    const handleLogout = async () => {
        try {
            await axiosClient.post(
                "/Customers/logout"
            );
        } catch (error) {
            console.error(
                "Lỗi gọi API đăng xuất:",
                error
            );
        } finally {
            localStorage.removeItem(
                "customer"
            );

            setCustomer(null);

            alert("Đăng xuất thành công!");

            navigate("/login");
        }
    };

    const getLinkClass = ({
        isActive,
    }) => {
        return isActive ? "active" : "";
    };
    const customerName =
        customer?.fullName ||
        customer?.FullName ||
        customer?.email ||
        "";

    return (
        <header className="common-header">
            <TopBar />

            <div className="common-header-main">
                <NavLink
                    to="/"
                    className="common-logo"
                >
                    NhuY
                    <span>SmartHome</span>
                </NavLink>

                <div className="common-search">
                    <input
                        type="text"
                        placeholder="Tìm Arduino, ESP32, cảm biến, module..."
                    />

                    <button type="button">
                        🔍
                    </button>
                </div>

                <div className="common-header-actions">
                    {customer ? (
                        <div className="customer-account">
                            <span className="customer-welcome">
                                👤 Xin chào,{" "}
                                <strong>{customerName}</strong>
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

                    <NavLink
                        to="/cart"
                        className="common-cart-link"
                    >
                        🛒
                    </NavLink>
                </div>
            </div>

            <nav className="common-navigation">
                <NavLink
                    to="/"
                    end
                    className={getLinkClass}
                >
                    Trang chủ
                </NavLink>

                <NavLink
                    to="/products"
                    end
                    className={getLinkClass}
                >
                    Cửa hàng
                </NavLink>

                <NavLink
                    to="/products/hot"
                    className={getLinkClass}
                >
                    Sản phẩm hot
                </NavLink>

                <NavLink
                    to="/products/sale"
                    className={getLinkClass}
                >
                    Sale linh kiện
                </NavLink>

                <NavLink
                    to="/news"
                    className={getLinkClass}
                >
                    Tin tức công nghệ
                </NavLink>

                <NavLink
                    to="/contact"
                    className={getLinkClass}
                >
                    Liên hệ
                </NavLink>

                <span className="common-hotline">
                    ☎ Hotline: 0909.000.000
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
                    ✉ nhuyisupport@gmail.com
                </span>
            </div>
        </div>
    );
}

export default Header;
