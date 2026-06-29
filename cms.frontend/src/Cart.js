
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import API_URL from "./config";
import { saveCart } from "./utils/cartUtils";
import "./App.css";
import "./Cart.css";

function Cart() {
    const navigate = useNavigate();

    const [cart, setCart] = useState([]);
    const [selectedProductIds, setSelectedProductIds] = useState([]);

    useEffect(() => {
        try {
            const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
            const validCart = Array.isArray(savedCart) ? savedCart : [];

            setCart(validCart);
            setSelectedProductIds(validCart.map((item) => Number(item.id)));
        } catch (error) {
            console.error("Lỗi đọc giỏ hàng:", error);
            setCart([]);
            setSelectedProductIds([]);
        }
    }, []);

    const updateCart = (newCart) => {
        setCart(newCart);
        saveCart(newCart);

        setSelectedProductIds((currentIds) =>
            currentIds.filter((selectedId) =>
                newCart.some(
                    (item) => Number(item.id) === Number(selectedId)
                )
            )
        );
    };

    const increaseQuantity = (id) => {
        let exceededStock = false;

        const newCart = cart.map((item) => {
            if (Number(item.id) !== Number(id)) {
                return item;
            }

            const currentQuantity = Number(item.quantity || 0);
            const stockQuantity = Number(item.stockQuantity || 0);

            if (stockQuantity <= 0 || currentQuantity >= stockQuantity) {
                exceededStock = true;
                return item;
            }

            return {
                ...item,
                quantity: currentQuantity + 1
            };
        });

        if (exceededStock) {
            alert("Số lượng sản phẩm trong kho không đủ!");
            return;
        }

        updateCart(newCart);
    };

    const decreaseQuantity = (id) => {
        const newCart = cart.map((item) => {
            if (Number(item.id) !== Number(id)) {
                return item;
            }

            return {
                ...item,
                quantity: Math.max(1, Number(item.quantity || 1) - 1)
            };
        });

        updateCart(newCart);
    };

    const removeItem = (id) => {
        const confirmed = window.confirm(
            "Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?"
        );

        if (!confirmed) {
            return;
        }

        const newCart = cart.filter(
            (item) => Number(item.id) !== Number(id)
        );

        updateCart(newCart);
    };

    const handleSelectProduct = (productId) => {
        const normalizedId = Number(productId);

        setSelectedProductIds((currentIds) => {
            const isSelected = currentIds.some(
                (id) => Number(id) === normalizedId
            );

            if (isSelected) {
                return currentIds.filter(
                    (id) => Number(id) !== normalizedId
                );
            }

            return [...currentIds, normalizedId];
        });
    };

    const getCartImage = (item) => {
        if (!item?.imageUrl) {
            return "/img/default-product.jpg";
        }

        if (
            item.imageUrl.startsWith("http://") ||
            item.imageUrl.startsWith("https://")
        ) {
            return item.imageUrl;
        }

        return `${ API_URL }${ item.imageUrl } `;
    };

    const selectedCartItems = cart.filter((item) =>
        selectedProductIds.some(
            (id) => Number(id) === Number(item.id)
        )
    );

    const totalAmount = selectedCartItems.reduce(
        (sum, item) =>
            sum +
            Number(item.price || 0) *
                Number(item.quantity || 0),
        0
    );

    const goCheckout = () => {
        if (cart.length === 0) {
            alert("Giỏ hàng đang trống.");
            return;
        }

        if (selectedCartItems.length === 0) {
            alert("Vui lòng chọn ít nhất một sản phẩm để thanh toán.");
            return;
        }

        localStorage.setItem(
            "checkoutCart",
            JSON.stringify(selectedCartItems)
        );

        navigate("/checkout");
    };

    return (
        <div className="cart-page">
            <Header />

            <main className="cart-page-main">
                <div className="cart-container">
                    <div className="cart-breadcrumb">
                        <Link to="/">Trang chủ</Link>
                        <span>›</span>
                        <strong>Giỏ hàng</strong>
                    </div>

                    <h1>Giỏ hàng</h1>

                    {cart.length === 0 ? (
                        <div className="cart-empty-box">
                            <h2>Giỏ hàng đang trống</h2>

                            <p>Bạn chưa có sản phẩm nào trong giỏ hàng.</p>

                            <Link
                                to="/products"
                                className="continue-shopping-btn"
                            >
                                Tiếp tục mua hàng
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="cart-count">
                                Giỏ hàng của bạn hiện có{" "}
                                <strong>{cart.length}</strong> sản phẩm
                            </div>

                                <div className="shopping-cart-table">
                                    <div className="shopping-cart-row shopping-cart-header">
                                        <div>Chọn</div>
                                        <div>Sản phẩm</div>
                                        <div>Đơn giá</div>
                                        <div>Số lượng</div>
                                        <div>Thành tiền</div>
                                    </div>

                                    {cart.map((item) => {
                                        const isSelected = selectedProductIds.some(
                                            (id) => Number(id) === Number(item.id)
                                        );

                                        return (
                                            <div
                                                className={`shopping-cart-row shopping-cart-item ${isSelected ? "shopping-cart-item-selected" : ""
                                                    }`}
                                                key={item.id}
                                            >
                                                <div className="shopping-cart-select">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() => handleSelectProduct(item.id)}
                                                        aria-label={`Chọn ${item.name}`}
                                                    />
                                                </div>

                                                <div className="shopping-cart-product">
                                                    <Link
                                                        to={`/product/${item.id}`}
                                                        className="shopping-cart-image"
                                                    >
                                                        <img
                                                            src={getCartImage(item)}
                                                            alt={item.name || "Sản phẩm"}
                                                            onError={(event) => {
                                                                event.currentTarget.onerror = null;
                                                                event.currentTarget.src =
                                                                    "/img/default-product.jpg";
                                                            }}
                                                        />
                                                    </Link>

                                                    <div className="shopping-cart-product-info">
                                                        <Link
                                                            to={`/product/${item.id}`}
                                                            className="shopping-cart-product-name"
                                                        >
                                                            {item.name}
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            className="shopping-cart-remove"
                                                            onClick={() => removeItem(item.id)}
                                                        >
                                                            Xóa
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="shopping-cart-price">
                                                    {Number(item.price || 0).toLocaleString("vi-VN")}đ
                                                </div>

                                                <div className="shopping-cart-quantity">
                                                    <button
                                                        type="button"
                                                        onClick={() => decreaseQuantity(item.id)}
                                                        disabled={Number(item.quantity || 1) <= 1}
                                                    >
                                                        −
                                                    </button>

                                                    <span>{Number(item.quantity || 1)}</span>

                                                    <button
                                                        type="button"
                                                        onClick={() => increaseQuantity(item.id)}
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <div className="shopping-cart-total">
                                                    {(
                                                        Number(item.price || 0) *
                                                        Number(item.quantity || 0)
                                                    ).toLocaleString("vi-VN")}
                                                    đ
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                            <div className="cart-summary">
                                <div className="cart-selected-summary">
                                    Đã chọn:{" "}
                                    <strong>
                                        {selectedCartItems.length}
                                    </strong>{" "}
                                    sản phẩm
                                </div>

                                <div className="cart-summary-total">
                                    <span>Tổng tiền:</span>

                                    <strong>
                                        {totalAmount.toLocaleString("vi-VN")}đ
                                    </strong>
                                </div>

                                <button
                                    type="button"
                                    onClick={goCheckout}
                                    disabled={
                                        selectedCartItems.length === 0
                                    }
                                >
                                    Thanh toán
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}

export default Cart;

