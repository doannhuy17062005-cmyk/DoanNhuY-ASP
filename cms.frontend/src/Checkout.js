import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./App.css";

function Checkout() {
    const [cart, setCart] = useState([]);
    const [message, setMessage] = useState("");

    const [customer, setCustomer] = useState({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        password: "",
    });

    const [paymentMethod, setPaymentMethod] = useState("Thanh toán khi nhận hàng");
    const [note, setNote] = useState("");

    useEffect(() => {
        const checkoutCart = JSON.parse(localStorage.getItem("checkoutCart")) || [];
        setCart(checkoutCart);
    }, []);

    const handleChangeCustomer = (e) => {
        setCustomer({
            ...customer,
            [e.target.name]: e.target.value,
        });
    };

    const totalAmount = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const thanhToan = (e) => {
        e.preventDefault();

        if (cart.length === 0) {
            setMessage("Giỏ hàng đang trống");
            return;
        }

        const requestData = {
            fullName: customer.fullName,
            email: customer.email,
            phone: customer.phone,
            address: customer.address,
            password: customer.password,
            paymentMethod: paymentMethod,
            note: note,
            items: cart.map((item) => ({
                productId: item.id,
                quantity: item.quantity,
            })),
        };

        fetch("https://localhost:7192/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(requestData),
        })
            .then(async (res) => {
                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.message || "Thanh toán thất bại");
                }

                return data;
            })
            .then((data) => {
                setMessage(
                    `Thanh toán thành công. Mã đơn hàng: ${data.orderId}. Tổng tiền: ${Number(
                        data.totalAmount
                    ).toLocaleString("vi-VN")} đ`
                );

                const oldCart = JSON.parse(localStorage.getItem("cart")) || [];
                const checkoutCart = JSON.parse(localStorage.getItem("checkoutCart")) || [];

                const checkoutIds = checkoutCart.map((item) => item.id);

                const remainingCart = oldCart.filter(
                    (item) => !checkoutIds.includes(item.id)
                );

                localStorage.setItem("cart", JSON.stringify(remainingCart));
                localStorage.removeItem("checkoutCart");

                setCart([]);

            })
            .catch((err) => {
                setMessage("Lỗi: " + err.message);
            });
    };

    return (
        <div className="container">
            <div className="checkout-page">
                <Link className="back-link" to="/cart">
                    ← Quay lại giỏ hàng
                </Link>

                <h1>THANH TOÁN</h1>

                {cart.length === 0 ? (
                    <p>Giỏ hàng đang trống.</p>
                ) : (
                    <div className="checkout-layout">
                        <form className="checkout-form" onSubmit={thanhToan}>
                            <h2>Thông tin khách hàng</h2>

                            <div>
                                <label>Họ tên</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={customer.fullName}
                                    onChange={handleChangeCustomer}
                                    required
                                />
                            </div>

                            <div>
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={customer.email}
                                    onChange={handleChangeCustomer}
                                    required
                                />
                            </div>

                            <div>
                                <label>Số điện thoại</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={customer.phone}
                                    onChange={handleChangeCustomer}
                                    required
                                />
                            </div>

                            <div>
                                <label>Địa chỉ</label>
                                <input
                                    type="text"
                                    name="address"
                                    value={customer.address}
                                    onChange={handleChangeCustomer}
                                    required
                                />
                            </div>

                            <div>
                                <label>Mật khẩu</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={customer.password}
                                    onChange={handleChangeCustomer}
                                    required
                                />
                            </div>

                            <div>
                                <label>Phương thức thanh toán</label>
                                <select
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                >
                                    <option>Thanh toán khi nhận hàng</option>
                                    <option>Chuyển khoản ngân hàng</option>
                                    <option>Ví điện tử</option>
                                </select>
                            </div>

                            <div>
                                <label>Ghi chú</label>
                                <textarea
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                ></textarea>
                            </div>

                            <button type="submit">Xác nhận thanh toán</button>
                        </form>

                        <div className="checkout-summary">
                            <h2>Đơn hàng</h2>

                            {cart.map((item) => (
                                <div className="checkout-item" key={item.id}>
                                    <span>
                                        {item.name} x {item.quantity}
                                    </span>

                                    <b>
                                        {Number(item.price * item.quantity).toLocaleString(
                                            "vi-VN"
                                        )}{" "}
                                        đ
                                    </b>
                                </div>
                            ))}

                            <hr />

                            <h2>
                                Tổng tiền: {Number(totalAmount).toLocaleString("vi-VN")} đ
                            </h2>
                        </div>
                    </div>
                )}

                {message && <p className="message">{message}</p>}
            </div>
        </div>
    );
}

export default Checkout;