import { useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "./api/axiosClient";
import "./App.css";

function CustomerLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async (event) => {
        event.preventDefault();

        try {
            const result = await axiosClient.post(
                "/Customers/login",
                {
                    email: email.trim(),
                    password: password
                }
            );

            console.log(
                "Dữ liệu API đăng nhập:",
                result
            );

            /*
                Có project axios trả dữ liệu nằm trong result.data,
                có project axiosClient đã trả thẳng data.
                Nên mình bắt cả 2 trường hợp cho chắc.
            */
            const responseData = result.data || result;

            const customerData =
                responseData.customer ||
                responseData.data ||
                responseData;

            const customerName =
                customerData.fullName ||
                customerData.name ||
                customerData.customerName ||
                customerData.username ||
                customerData.email ||
                email.trim() ||
                "Khách hàng";

            const saveCustomer = {
                ...customerData,
                fullName: customerName
            };

            localStorage.setItem(
                "customer",
                JSON.stringify(saveCustomer)
            );

            alert(
                `Đăng nhập thành công! Xin chào ${customerName}`
            );

            // Đăng nhập xong chuyển thẳng vô trang Cửa hàng
            window.location.href = "/products";
        } catch (error) {
            console.error(
                "Lỗi đăng nhập:",
                error
            );

            const message =
                error.response?.data?.message ||
                "Email hoặc mật khẩu không đúng.";

            alert(message);
        }
    };

    const handleForgotPassword = () => {
        if (email.trim() === "") {
            alert(
                "Vui lòng nhập email trước khi dùng chức năng quên mật khẩu."
            );
            return;
        }

        alert(
            `Yêu cầu lấy lại mật khẩu cho email ${email} đã được ghi nhận. Vui lòng liên hệ quản trị viên để được hỗ trợ.`
        );
    };

    return (
        <div className="auth-page">
            <AuthHeader />

            <main className="auth-container">
                <div className="auth-breadcrumb">
                    <Link to="/">
                        Trang chủ
                    </Link>

                    <span>›</span>

                    <strong>
                        Đăng nhập tài khoản
                    </strong>
                </div>

                <div className="auth-card">
                    <h1>Đăng nhập</h1>

                    <p>
                        Nếu bạn chưa có tài khoản,{" "}
                        <Link to="/register">
                            đăng ký tại đây
                        </Link>
                    </p>

                    <form onSubmit={handleLogin}>
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            autoComplete="email"
                            onChange={(e) =>
                                setEmail(
                                    e.target.value
                                )
                            }
                        />

                        <input
                            type="password"
                            placeholder="Mật khẩu"
                            value={password}
                            autoComplete="current-password"
                            onChange={(e) =>
                                setPassword(
                                    e.target.value
                                )
                            }
                        />

                        <button type="submit">
                            Đăng nhập
                        </button>
                    </form>

                    <button
                        type="button"
                        className="auth-forgot-button"
                        onClick={handleForgotPassword}
                    >
                        Quên mật khẩu
                    </button>
                </div>
            </main>

            <AuthFooter />
        </div>
    );
}

function AuthHeader() {
    const customerText =
        localStorage.getItem("customer");

    const customer = customerText
        ? JSON.parse(customerText)
        : null;

    const handleLogout = () => {
        localStorage.removeItem("customer");
        window.location.href = "/products";
    };

    return (
        <header className="auth-header">
            <div className="auth-header-main">
                <Link
                    to="/"
                    className="shop-logo"
                >
                    <span className="logo-main">
                        NhuY
                    </span>

                    <span className="logo-sub">
                        SmartHome
                    </span>
                </Link>

                <div className="auth-search-box">
                    <input
                        type="text"
                        placeholder="Tìm sản phẩm bạn mong muốn"
                    />

                    <button type="button">
                        🔍
                    </button>
                </div>

                <div className="login-register-links">
                    {customer ? (
                        <>
                            <span>👤</span>

                            <span>
                                Xin chào, {customer.fullName}
                            </span>

                            <span>/</span>

                            <button
                                type="button"
                                className="logout-link-button"
                                onClick={handleLogout}
                            >
                                Đăng xuất
                            </button>
                        </>
                    ) : (
                        <>
                            <span>👤</span>

                            <Link to="/login">
                                Đăng nhập
                            </Link>

                            <span>/</span>

                            <Link to="/register">
                                Đăng ký
                            </Link>
                        </>
                    )}
                </div>

                <Link
                    to="/cart"
                    className="auth-cart"
                >
                    🛒
                </Link>
            </div>

            <nav className="auth-menu">
                <Link to="/">
                    Trang chủ
                </Link>

                <Link to="/products">
                    Cửa hàng
                </Link>

                <Link to="/products/hot">
                    Sản phẩm hot
                </Link>

                <Link to="/products/sale">
                    Sale linh kiện
                </Link>

                <Link to="/news">
                    Tin tức IoT
                </Link>

                <Link to="/contact">
                    Liên hệ
                </Link>

                <span>
                    ☎ Hotline: 0909.000.000
                </span>
            </nav>
        </header>
    );
}

function AuthFooter() {
    const [
        emailSubscribe,
        setEmailSubscribe,
    ] = useState("");

    const handleSubscribe = () => {
        const subscribeEmail =
            emailSubscribe.trim();

        if (subscribeEmail === "") {
            alert(
                "Vui lòng nhập email để nhận thông tin khuyến mãi."
            );
            return;
        }

        if (!subscribeEmail.includes("@")) {
            alert(
                "Email không hợp lệ. Vui lòng nhập đúng định dạng email."
            );
            return;
        }

        alert(
            `Bạn đã gửi email nhận khuyến mãi thành công: ${subscribeEmail}`
        );

        setEmailSubscribe("");
    };

    return (
        <footer className="auth-footer">
            <div className="auth-newsletter">
                <strong>
                    Nhận thông tin khuyến mãi
                    từ chúng tôi
                </strong>

                <div>
                    <input
                        type="email"
                        placeholder="Nhập email của bạn"
                        value={emailSubscribe}
                        autoComplete="email"
                        onChange={(e) =>
                            setEmailSubscribe(
                                e.target.value
                            )
                        }
                    />

                    <button
                        type="button"
                        onClick={handleSubscribe}
                    >
                        Gửi
                    </button>
                </div>
            </div>

            <div className="auth-footer-main">
                <div>
                    <h2>
                        NhuY{" "}
                        <span>SmartHome</span>
                    </h2>

                    <p>
                        Shop linh kiện điện tử,
                        Arduino, cảm biến và thiết
                        bị IoT phục vụ sinh viên
                        làm đồ án, học tập và
                        nghiên cứu.
                    </p>

                    <p>📍 TP. Hồ Chí Minh</p>

                    <p>
                        🕒 Giờ làm việc:
                        08:00 - 22:00
                    </p>

                    <p>
                        ☎ Hotline:
                        0909.000.000
                    </p>
                </div>

                <div>
                    <h4>Về chúng tôi</h4>

                    <Link to="/">
                        Trang chủ
                    </Link>

                    <Link to="/products">
                        Sản phẩm
                    </Link>

                    <Link to="/news">
                        Tin tức công nghệ
                    </Link>

                    <Link to="/contact">
                        Liên hệ
                    </Link>
                </div>

                <div>
                    <h4>
                        Hỗ trợ khách hàng
                    </h4>

                    <Link to="/info/huong-dan-mua-hang">
                        Hướng dẫn mua hàng
                    </Link>

                    <Link to="/info/chinh-sach-bao-hanh">
                        Chính sách bảo hành
                    </Link>

                    <Link to="/info/chinh-sach-doi-tra">
                        Chính sách đổi trả
                    </Link>

                    <Link to="/info/ho-tro-sinh-vien">
                        Hỗ trợ sinh viên
                    </Link>
                </div>
            </div>

            <div className="detail-footer-bottom">
                © 2026 NhuY SmartHome.
                All Rights Reserved.
            </div>
        </footer>
    );
}

export default CustomerLogin;