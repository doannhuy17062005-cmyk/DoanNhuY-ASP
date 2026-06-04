import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./App.css";

function ProductDetail() {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        fetch(`https://localhost:7192/api/products/${id}`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Không tìm thấy sản phẩm");
                }

                return res.json();
            })
            .then((data) => {
                setProduct(data);
            })
            .catch((err) => {
                setError(err.message);
            });
    }, [id]);

    const themVaoGioHang = () => {
        if (!product) {
            return;
        }

        const cart = JSON.parse(localStorage.getItem("cart")) || [];

        const existItem = cart.find((item) => item.id === product.id);

        if (existItem) {
            existItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
                quantity: 1,
            });
        }

        localStorage.setItem("cart", JSON.stringify(cart));
        alert("Đã thêm sản phẩm vào giỏ hàng");
    };

    if (error) {
        return (
            <div className="container">
                <div className="detail-page">
                    <h2>{error}</h2>

                    <Link className="back-link" to="/">
                        ← Quay lại trang chủ
                    </Link>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container">
                <div className="detail-page">
                    <h2>Đang tải chi tiết sản phẩm...</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="detail-page">
                <Link className="back-link" to="/">
                    ← Quay lại danh sách sản phẩm
                </Link>

                <div className="product-detail-layout">
                    <div>
                        <img
                            className="detail-image"
                            src={"https://localhost:7192" + product.imageUrl}
                            alt={product.name}
                        />
                    </div>

                    <div className="detail-info">
                        <h1>{product.name}</h1>

                        <p>
                            <b>Mô tả:</b> {product.description}
                        </p>

                        <div className="price-box">
                            Giá: {Number(product.price).toLocaleString("vi-VN")} đ
                        </div>

                        <p>
                            <span className="stock-badge">
                                Tồn kho: {product.stockQuantity}
                            </span>
                        </p>

                        <p>
                            <span className="category-badge">
                                Danh mục: {product.categoryProductName}
                            </span>
                        </p>

                        <div className="detail-actions">
                            <button className="add-cart-button" onClick={themVaoGioHang}>
                                Thêm vào giỏ hàng
                            </button>

                            <Link className="checkout-button" to="/cart">
                                Xem giỏ hàng
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;