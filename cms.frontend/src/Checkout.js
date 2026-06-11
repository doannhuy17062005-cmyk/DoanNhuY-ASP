import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./App.css";

const API_URL = "https://localhost:7192";

function Checkout() {
    const [checkoutItems, setCheckoutItems] = useState([]);
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        password: "",
        paymentMethod: "Thanh toán khi nhận hàng",
        note: "",
    });

    useEffect(() => {
        const buyNowCart = JSON.parse(localStorage.getItem("checkoutCart")) || [];
        const normalCart = JSON.parse(localStorage.getItem("cart")) || [];

        if (buyNowCart.length > 0) {
            setCheckoutItems(buyNowCart);
        } else {
            setCheckoutItems(normalCart);
        }
    }, []);

    const totalMoney = checkoutItems.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    );

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (
            !formData.fullName ||
            !formData.email ||
            !formData.phone ||
            !formData.address
        ) {
            alert("Vui lòng nhập đầy đủ thông tin khách hàng");
            return;
        }

        alert("Đặt hàng thành công! Shop sẽ liên hệ xác nhận đơn hàng.");

        localStorage.removeItem("checkoutCart");
        localStorage.removeItem("cart");
        setCheckoutItems([]);
    };

    return (
        <div className="checkout-page">
            <div className="checkout-container">
                <Link to="/cart" className="checkout-back-link">
                    ← Quay lại giỏ hàng
                </Link>

                <div className="checkout-title">
                    <span></span>
                    <h1>Thanh toán</h1>
                    <p>Vui lòng kiểm tra đơn hàng và nhập thông tin nhận hàng.</p>
                </div>

                <div className="checkout-layout">
                    <form className="checkout-form-card" onSubmit={handleSubmit}>
                        <h2>Thông tin khách hàng</h2>

                        <div className="form-row">
                            <label>Họ tên</label>
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                placeholder="Nhập họ tên người nhận"
                            />
                        </div>

                        <div className="form-row">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Nhập email"
                            />
                        </div>

                        <div className="form-row">
                            <label>Số điện thoại</label>
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Nhập số điện thoại"
                            />
                        </div>

                        <div className="form-row">
                            <label>Địa chỉ nhận hàng</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Nhập địa chỉ giao hàng"
                            />
                        </div>

                        <div className="form-row">
                            <label>Mật khẩu</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Có thể bỏ trống nếu không đăng ký tài khoản"
                            />
                        </div>

                        <div className="form-row">
                            <label>Phương thức thanh toán</label>
                            <select
                                name="paymentMethod"
                                value={formData.paymentMethod}
                                onChange={handleChange}
                            >
                                <option>Thanh toán khi nhận hàng</option>
                                <option>Chuyển khoản ngân hàng</option>
                                <option>Ví điện tử</option>
                            </select>
                        </div>

                        <div className="form-row">
                            <label>Ghi chú</label>
                            <textarea
                                name="note"
                                value={formData.note}
                                onChange={handleChange}
                                rows="4"
                                placeholder="Ghi chú thêm cho đơn hàng..."
                            ></textarea>
                        </div>

                        <button type="submit" className="checkout-submit-btn">
                            Xác nhận thanh toán
                        </button>
                    </form>

                    <div className="checkout-order-card">
                        <h2>Đơn hàng</h2>

                        {checkoutItems.length > 0 ? (
                            <>
                                <div className="checkout-items">
                                    {checkoutItems.map((item) => (
                                        <div className="checkout-item" key={item.id}>
                                            <img
                                                src={
                                                    item.imageUrl
                                                        ? `${API_URL}${item.imageUrl}`
                                                        : "https://via.placeholder.com/100"
                                                }
                                                alt={item.name}
                                            />

                                            <div className="checkout-item-info">
                                                <h3>{item.name}</h3>
                                                <p>Số lượng: {item.quantity}</p>
                                                <strong>
                                                    {Number(item.price).toLocaleString("vi-VN")} đ
                                                </strong>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="checkout-total-box">
                                    <div>
                                        <span>Tạm tính</span>
                                        <b>{totalMoney.toLocaleString("vi-VN")} đ</b>
                                    </div>

                                    <div>
                                        <span>Phí vận chuyển</span>
                                        <b>Miễn phí</b>
                                    </div>

                                    <div className="checkout-final-total">
                                        <span>Tổng tiền</span>
                                        <b>{totalMoney.toLocaleString("vi-VN")} đ</b>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="empty-checkout">
                                <p>Chưa có sản phẩm nào trong đơn hàng.</p>
                                <Link to="/products">Tiếp tục mua hàng</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Checkout;