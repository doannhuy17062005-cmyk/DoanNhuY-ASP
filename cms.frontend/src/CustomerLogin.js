import { useState } from "react";
import { Link } from "react-router-dom";
import "./App.css";

function CustomerLogin() {
    const [loginData, setLoginData] = useState({
        email: "",
        password: "",
    });

    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        setLoginData({
            ...loginData,
            [e.target.name]: e.target.value,
        });
    };

    const dangNhap = (e) => {
        e.preventDefault();

        fetch("https://localhost:7192/api/Auth/CustomerLogin", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(loginData),
        })
            .then(async (res) => {
                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.message || "Đăng nhập thất bại");
                }

                return data;
            })
            .then((data) => {
                localStorage.setItem("customer", JSON.stringify(data));

                setMessage("Đăng nhập thành công. Xin chào " + data.fullName);

                setLoginData({
                    email: "",
                    password: "",
                });
            })
            .catch((err) => {
                setMessage("Lỗi: " + err.message);
            });
    };

    return (
        <div className="container">
            <div className="auth-page">
                <Link className="back-link" to="/">
                    ← Quay lại trang chủ
                </Link>

                <h1>ĐĂNG NHẬP KHÁCH HÀNG</h1>

                <form className="auth-form" onSubmit={dangNhap}>
                    <div>
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={loginData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Mật khẩu</label>
                        <input
                            type="password"
                            name="password"
                            value={loginData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit">Đăng nhập</button>

                    <p className="auth-link">
                        Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
                    </p>
                </form>

                {message && <p className="message">{message}</p>}
            </div>
        </div>
    );
}

export default CustomerLogin;