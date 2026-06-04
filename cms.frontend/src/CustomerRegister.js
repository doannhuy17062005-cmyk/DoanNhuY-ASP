import { useState } from "react";
import { Link } from "react-router-dom";
import "./App.css";

function CustomerRegister() {
    const [customer, setCustomer] = useState({
        fullName: "",
        email: "",
        password: "",
        phone: "",
        address: "",
    });

    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        setCustomer({
            ...customer,
            [e.target.name]: e.target.value,
        });
    };

    const dangKy = (e) => {
        e.preventDefault();

        fetch("https://localhost:7192/api/Auth/CustomerRegister", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(customer),
        })
            .then(async (res) => {
                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.message || "Đăng ký thất bại");
                }

                return data;
            })
            .then((data) => {
                setMessage("Đăng ký thành công. Mã khách hàng: " + data.customerId);

                setCustomer({
                    fullName: "",
                    email: "",
                    password: "",
                    phone: "",
                    address: "",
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

                <h1>ĐĂNG KÝ KHÁCH HÀNG</h1>

                <form className="auth-form" onSubmit={dangKy}>
                    <div>
                        <label>Họ tên</label>
                        <input
                            type="text"
                            name="fullName"
                            value={customer.fullName}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={customer.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Mật khẩu</label>
                        <input
                            type="password"
                            name="password"
                            value={customer.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Số điện thoại</label>
                        <input
                            type="text"
                            name="phone"
                            value={customer.phone}
                            onChange={handleChange}
                        />
                    </div>

                    <div>
                        <label>Địa chỉ</label>
                        <input
                            type="text"
                            name="address"
                            value={customer.address}
                            onChange={handleChange}
                        />
                    </div>

                    <button type="submit">Đăng ký</button>

                    <p className="auth-link">
                        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
                    </p>
                </form>

                {message && <p className="message">{message}</p>}
            </div>
        </div>
    );
}

export default CustomerRegister;