
import { useEffect, useState } from "react";
import {
    Link,
    useNavigate,
} from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import API_URL from "./config";

import "./App.css";

function Cart() {
    const navigate = useNavigate();

    const [cart, setCart] =
        useState([]);

    const [
        selectedProductIds,
        setSelectedProductIds,
    ] = useState([]);

    useEffect(() => {
        try {
            const savedCart =
                JSON.parse(
                    localStorage.getItem("cart")
                ) || [];

            const validCart =
                Array.isArray(savedCart)
                    ? savedCart
                    : [];

            setCart(validCart);

            // Mặc định chọn tất cả sản phẩm.
            setSelectedProductIds(
                validCart.map((item) =>
                    Number(item.id)
                )
            );
        } catch (error) {
            console.error(
                "Lỗi đọc giỏ hàng:",
                error
            );

            setCart([]);
            setSelectedProductIds([]);
        }
    }, []);

    const saveCart = (newCart) => {
        setCart(newCart);

        localStorage.setItem(
            "cart",
            JSON.stringify(newCart)
        );

        // Loại bỏ những ID đã bị xóa khỏi giỏ hàng.
        setSelectedProductIds(
            (currentIds) =>
                currentIds.filter(
                    (selectedId) =>
                        newCart.some(
                            (item) =>
                                Number(item.id) ===
                                Number(selectedId)
                        )
                )
        );
    };

    const increaseQuantity = (id) => {
        const newCart = cart.map(
            (item) =>
                Number(item.id) ===
                Number(id)
                    ? {
                          ...item,
                          quantity:
                              Number(
                                  item.quantity ||
                                      0
                              ) + 1,
                      }
                    : item
        );

        saveCart(newCart);
    };

    const decreaseQuantity = (id) => {
        const newCart = cart
            .map((item) =>
                Number(item.id) ===
                Number(id)
                    ? {
                          ...item,
                          quantity:
                              Number(
                                  item.quantity ||
                                      0
                              ) - 1,
                      }
                    : item
            )
            .filter(
                (item) =>
                    Number(item.quantity) >
                    0
            );

        saveCart(newCart);
    };

    const removeItem = (id) => {
        const confirmed =
            window.confirm(
                "Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?"
            );

        if (!confirmed) {
            return;
        }

        const newCart = cart.filter(
            (item) =>
                Number(item.id) !==
                Number(id)
        );

        saveCart(newCart);
    };

    const handleSelectProduct = (
        productId
    ) => {
        const normalizedId =
            Number(productId);

        setSelectedProductIds(
            (currentIds) => {
                const isSelected =
                    currentIds.some(
                        (id) =>
                            Number(id) ===
                            normalizedId
                    );

                if (isSelected) {
                    return currentIds.filter(
                        (id) =>
                            Number(id) !==
                            normalizedId
                    );
                }

                return [
                    ...currentIds,
                    normalizedId,
                ];
            }
        );
    };


    const getCartImage = (item) => {
        if (!item.imageUrl) {
            return "/img/default-product.jpg";
        }

        if (
            item.imageUrl.startsWith(
                "http://"
            ) ||
            item.imageUrl.startsWith(
                "https://"
            )
        ) {
            return item.imageUrl;
        }

        return `${ API_URL }${ item.imageUrl } `;
    };

    const selectedCartItems =
        cart.filter((item) =>
            selectedProductIds.some(
                (id) =>
                    Number(id) ===
                    Number(item.id)
            )
        );

    const totalAmount =
        selectedCartItems.reduce(
            (sum, item) =>
                sum +
                Number(item.price || 0) *
                    Number(
                        item.quantity || 0
                    ),
            0
        );

    const goCheckout = () => {
        if (cart.length === 0) {
            alert(
                "Giỏ hàng đang trống."
            );
            return;
        }

        if (
            selectedCartItems.length === 0
        ) {
            alert(
                "Vui lòng chọn ít nhất một sản phẩm để thanh toán."
            );
            return;
        }

        localStorage.setItem(
            "checkoutCart",
            JSON.stringify(
                selectedCartItems
            )
        );

        navigate("/checkout");
    };

    return (
        <div className="cart-page">
            <Header />

            <main className="cart-page-main">
                <div className="cart-container">
                    <div className="cart-breadcrumb">
                        <Link to="/">
                            Trang chủ
                        </Link>

                        <span>›</span>

                        <strong>
                            Giỏ hàng
                        </strong>
                    </div>

                    <h1>Giỏ hàng</h1>

                    {cart.length === 0 ? (
                        <div className="cart-empty-box">
                            <h2>
                                Giỏ hàng đang trống
                            </h2>

                            <p>
                                Bạn chưa có sản phẩm
                                nào trong giỏ hàng.
                            </p>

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
                                    <strong>{cart.length}</strong>{" "}
                                    sản phẩm
                                </div>

                                <div className="cart-table">
                                    <div className="cart-row cart-head">
                                        <div className="cart-select-column">
                                            Chọn
                                        </div>

                                        <div>Sản phẩm</div>
                                        <div>Đơn giá</div>
                                        <div>Số lượng</div>
                                        <div>Thành tiền</div>
                                    </div>

                                    {cart.map((item) => {
                                        const isSelected =
                                            selectedProductIds.some(
                                                (id) =>
                                                    Number(id) ===
                                                    Number(item.id)
                                            );

                                        return (
                                            <div
                                                className={`cart-row cart-item-row ${isSelected
                                                        ? "cart-row-selected"
                                                        : ""
                                                    }`}
                                                key={item.id}
                                            >
                                                {/* Cột 1: Chọn */}
                                                <div className="cart-select-column">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() =>
                                                            handleSelectProduct(
                                                                item.id
                                                            )
                                                        }
                                                        aria-label={`Chọn ${item.name}`}
                                                    />
                                                </div>

                                                {/* Cột 2: Sản phẩm */}
                                                <div className="cart-product-column">
                                                    <Link
                                                        to={`/product/${item.id}`}
                                                        className="cart-image-link"
                                                    >
                                                        <img
                                                            src={getCartImage(item)}
                                                            alt={
                                                                item.name ||
                                                                "Sản phẩm"
                                                            }
                                                            onError={(event) => {
                                                                event.currentTarget.onerror =
                                                                    null;

                                                                event.currentTarget.src =
                                                                    "/img/default-product.jpg";
                                                            }}
                                                        />
                                                    </Link>

                                                    <div className="cart-product-detail">
                                                        <Link
                                                            to={`/product/${item.id}`}
                                                            className="cart-product-name"
                                                        >
                                                            {item.name}
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            className="cart-remove-button"
                                                            onClick={() =>
                                                                removeItem(item.id)
                                                            }
                                                        >
                                                            Xóa
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Cột 3: Đơn giá */}
                                                <div className="cart-price">
                                                    {Number(
                                                        item.price || 0
                                                    ).toLocaleString("vi-VN")}
                                                    đ
                                                </div>

                                                {/* Cột 4: Số lượng */}
                                                <div className="cart-quantity">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            decreaseQuantity(
                                                                item.id
                                                            )
                                                        }
                                                    >
                                                        −
                                                    </button>

                                                    <span>
                                                        {Number(
                                                            item.quantity || 1
                                                        )}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            increaseQuantity(
                                                                item.id
                                                            )
                                                        }
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                {/* Cột 5: Thành tiền */}
                                                <div className="cart-total">
                                                    {(
                                                        Number(
                                                            item.price || 0
                                                        ) *
                                                        Number(
                                                            item.quantity || 0
                                                        )
                                                    ).toLocaleString(
                                                        "vi-VN"
                                                    )}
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
                                            {totalAmount.toLocaleString(
                                                "vi-VN"
                                            )}
                                            đ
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

