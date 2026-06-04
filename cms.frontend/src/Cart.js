import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./App.css";

function Cart() {
    const [cart, setCart] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
        setCart(savedCart);
    }, []);

    const saveCart = (newCart) => {
        setCart(newCart);
        localStorage.setItem("cart", JSON.stringify(newCart));
    };

    const toggleSelect = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter((itemId) => itemId !== id));
        } else {
            setSelectedIds([...selectedIds, id]);
        }
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === cart.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(cart.map((item) => item.id));
        }
    };

    const updateQuantity = (id, quantity) => {
        const newQuantity = Number(quantity);

        if (newQuantity <= 0) {
            return;
        }

        const newCart = cart.map((item) =>
            item.id === id ? { ...item, quantity: newQuantity } : item
        );

        saveCart(newCart);
    };

    const removeItem = (id) => {
        const newCart = cart.filter((item) => item.id !== id);
        saveCart(newCart);
        setSelectedIds(selectedIds.filter((itemId) => itemId !== id));
    };

    const selectedItems = cart.filter((item) => selectedIds.includes(item.id));

    const selectedTotal = selectedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const thanhToanSanPhamDaChon = () => {
        if (selectedItems.length === 0) {
            alert("Bạn chưa chọn sản phẩm nào để thanh toán");
            return;
        }

        localStorage.setItem("checkoutCart", JSON.stringify(selectedItems));
        navigate("/checkout");
    };

    return (
        <div className="container">
            <div className="cart-page">
                <Link className="back-link" to="/">
                    ← Quay lại trang chủ
                </Link>

                <h1>GIỎ HÀNG</h1>

                {cart.length === 0 ? (
                    <p>Giỏ hàng đang trống.</p>
                ) : (
                    <>
                        <table className="cart-table">
                            <thead>
                                <tr>
                                    <th>
                                        <input
                                            type="checkbox"
                                            checked={
                                                cart.length > 0 &&
                                                selectedIds.length === cart.length
                                            }
                                            onChange={toggleSelectAll}
                                        />
                                    </th>
                                    <th>Ảnh</th>
                                    <th>Sản phẩm</th>
                                    <th>Giá</th>
                                    <th>Số lượng</th>
                                    <th>Thành tiền</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {cart.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(item.id)}
                                                onChange={() => toggleSelect(item.id)}
                                            />
                                        </td>

                                        <td>
                                            <img
                                                src={
                                                    item.imageUrl
                                                        ? "https://localhost:7192" +
                                                        item.imageUrl
                                                        : "https://via.placeholder.com/120"
                                                }
                                                alt={item.name}
                                            />
                                        </td>

                                        <td>
                                            <span className="cart-product-name">
                                                {item.name}
                                            </span>
                                        </td>

                                        <td>
                                            {Number(item.price).toLocaleString("vi-VN")} đ
                                        </td>

                                        <td>
                                            <input
                                                className="quantity-input"
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) =>
                                                    updateQuantity(item.id, e.target.value)
                                                }
                                            />
                                        </td>

                                        <td>
                                            {Number(
                                                item.price * item.quantity
                                            ).toLocaleString("vi-VN")}{" "}
                                            đ
                                        </td>

                                        <td>
                                            <button
                                                className="delete-button"
                                                onClick={() => removeItem(item.id)}
                                            >
                                                Xóa
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="cart-summary">
                            <p>
                                Đã chọn: <b>{selectedItems.length}</b> sản phẩm
                            </p>

                            <h2>
                                Tổng tiền sản phẩm đã chọn:{" "}
                                {Number(selectedTotal).toLocaleString("vi-VN")} đ
                            </h2>

                            <button
                                className="checkout-main-button"
                                onClick={thanhToanSanPhamDaChon}
                            >
                                Thanh toán sản phẩm đã chọn
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default Cart;