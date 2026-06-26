
import { useState } from "react";
import {
    Link,
    useNavigate,
} from "react-router-dom";

import axiosClient from "./api/axiosClient";
import "./App.css";

function CustomerRegister() {
    const navigate = useNavigate();

    const [fullName, setFullName] =
        useState("");

    const [email, setEmail] =
        useState("");

    const [phone, setPhone] =
        useState("");

    const [address, setAddress] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();

        const registerData = {
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            address: address.trim(),
            password: password.trim(),
        };

        if (
            registerData.fullName === "" ||
            registerData.email === "" ||
            registerData.phone === "" ||
            registerData.password === ""
        ) {
            alert(
                "Vui lòng nhập đầy đủ họ tên, email, số điện thoại và mật khẩu."
            );
            return;
        }

        if (!registerData.email.includes("@")) {
            alert("Email không hợp lệ.");
            return;
        }

        if (registerData.password.length < 6) {
            alert(
                "Mật khẩu phải có ít nhất 6 ký tự."
            );
            return;
        }

        try {
            setIsSubmitting(true);

            const response =
                await axiosClient.post(
                    "/Customers/register",
                    registerData
                );

            const result =
                response?.data ?? response;

            console.log(
                "Kết quả đăng ký:",
                result
            );

            alert(
                result?.message ||
                "Đăng ký thành công! Vui lòng đăng nhập."
            );

            navigate("/login");
        } catch (error) {
            console.error(
                "Lỗi đăng ký:",
                error
            );

            const errorMessage =
                error?.response?.data?.message ||
                error?.message ||
                "Đăng ký thất bại.";

            alert(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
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
                        Đăng ký tài khoản
                    </strong>
                </div>

                <div className="auth-card">
                    <h1>Đăng ký</h1>

                    <p>
                        Đã có tài khoản,{" "}
                        <Link to="/login">
                            đăng nhập tại đây
                        </Link>
                    </p>

                    <form onSubmit={handleRegister}>
                        <input
                            type="text"
                            placeholder="Họ tên"
                            value={fullName}
                            autoComplete="name"
                            onChange={(e) =>
                                setFullName(
                                    e.target.value
                                )
                            }
                        />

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
                            type="text"
                            placeholder="Số điện thoại"
                            value={phone}
                            autoComplete="tel"
                            onChange={(e) =>
                                setPhone(
                                    e.target.value
                                )
                            }
                        />

                        <input
                            type="text"
                            placeholder="Địa chỉ"
                            value={address}
                            autoComplete="street-address"
                            onChange={(e) =>
                                setAddress(
                                    e.target.value
                                )
                            }
                        />

                        <input
                            type="password"
                            placeholder="Mật khẩu"
                            value={password}
                            autoComplete="new-password"
                            onChange={(e) =>
                                setPassword(
                                    e.target.value
                                )
                            }
                        />

                        <button
                            type="submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting
                                ? "Đang đăng ký..."
                                : "Đăng ký"}
                        </button>
                    </form>
                </div>
            </main>

            <AuthFooter />
        </div>
    );
}

function AuthHeader() {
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
                    <span>👤</span>

                    <Link to="/login">
                        Đăng nhập
                    </Link>

                    <span>/</span>

                    <Link to="/register">
                        Đăng ký
                    </Link>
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
            `Bạn đã gửi email nhận khuyến mãi thành công: ${ subscribeEmail } `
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
                        <span>
                            SmartHome
                        </span>
                    </h2>

                    <p>
                        Shop linh kiện điện tử,
                        Arduino, cảm biến và thiết
                        bị IoT phục vụ sinh viên
                        làm đồ án, học tập và
                        nghiên cứu.
                    </p>

                    <p>
                        📍 TP. Hồ Chí Minh
                    </p>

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

                    <Link to="/shopping-guide">
                        Hướng dẫn mua hàng
                    </Link>

                    <Link to="/warranty">
                        Chính sách bảo hành
                    </Link>

                    <Link to="/returns">
                        Chính sách đổi trả
                    </Link>

                    <Link to="/student-support">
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

export default CustomerRegister;
