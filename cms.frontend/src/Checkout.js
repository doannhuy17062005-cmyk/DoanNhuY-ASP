import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import "./App.css";
import Header from "./components/Header";

const API_URL = "https://localhost:7192";

function Checkout() {
    const navigate = useNavigate();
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
    const [isSubmitting, setIsSubmitting] =
        useState(false);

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

    const handleSubmit = async (e) => {
        e.preventDefault();

        const missingFields = [];

        if (!formData.fullName.trim()) {
            missingFields.push("Họ tên");
        }

        if (!formData.email.trim()) {
            missingFields.push("Email");
        }

        if (!formData.phone.trim()) {
            missingFields.push("Số điện thoại");
        }

        if (!formData.address.trim()) {
            missingFields.push(
                "Địa chỉ nhận hàng"
            );
        }

        if (missingFields.length > 0) {
            alert(
                "Vui lòng nhập các thông tin sau:\n- " +
                missingFields.join("\n- ")
            );
            return;
        }

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            !emailRegex.test(
                formData.email.trim()
            )
        ) {
            alert(
                "Email không đúng định dạng. Ví dụ: example@gmail.com"
            );
            return;
        }

        const phoneRegex =
            /^0[0-9]{9}$/;

        if (
            !phoneRegex.test(
                formData.phone.trim()
            )
        ) {
            alert(
                "Số điện thoại không hợp lệ. Vui lòng nhập đúng 10 số và bắt đầu bằng số 0."
            );
            return;
        }

        if (formData.address.trim().length < 5) {
            alert(
                "Địa chỉ nhận hàng quá ngắn. Vui lòng nhập địa chỉ cụ thể hơn."
            );
            return;
        }

        if (checkoutItems.length === 0) {
            alert(
                "Đơn hàng không có sản phẩm."
            );
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await fetch(
                `${API_URL}/api/Orders`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json",
                    },
                    body: JSON.stringify({
                        fullName:
                            formData.fullName.trim(),
                        email:
                            formData.email.trim(),
                        phone:
                            formData.phone.trim(),
                        address:
                            formData.address.trim(),
                        paymentMethod:
                            formData.paymentMethod,
                        note:
                            formData.note.trim(),
                        items: checkoutItems.map(
                            (item) => ({
                                productId: item.id,
                                quantity:
                                    item.quantity,
                                unitPrice:
                                    item.price,
                            })
                        ),
                    }),
                }
            );

            const result =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    "Không thể tạo đơn hàng."
                );
            }

            alert(
                result.message ||
                "Đặt hàng thành công! Thông tin đơn hàng đã được gửi đến email của bạn."
            );
            localStorage.removeItem("cart");

            navigate("/");
        } catch (error) {
            console.error(
                "Lỗi đặt hàng:",
                error
            );

            alert(
                error.message ||
                "Đặt hàng thất bại."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="checkout-page">
            <Header />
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
                            <label>Phương thức thanh toán</label>
                            <select
                                name="paymentMethod"
                                value={formData.paymentMethod}
                                onChange={handleChange}
                            >
                                <option>Thanh toán khi nhận hàng</option>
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

                        <button
                            type="submit"
                            className="checkout-submit-btn"
                            disabled={
                                isSubmitting ||
                                checkoutItems.length === 0
                            }
                        >
                            {isSubmitting
                                ? "Đang xử lý..."
                                : "Xác nhận thanh toán"}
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