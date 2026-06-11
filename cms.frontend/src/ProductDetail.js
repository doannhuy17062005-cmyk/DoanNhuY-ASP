import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./App.css";

const API_URL = "https://localhost:7192";

function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [error, setError] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [openTab, setOpenTab] = useState("detail");

    useEffect(() => {
        fetch(`${API_URL}/api/products/${id}`)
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

        fetch(`${API_URL}/api/products`)
            .then((res) => res.json())
            .then((data) => {
                setRelatedProducts(data);
            })
            .catch((err) => console.error("Lỗi gọi API sản phẩm liên quan:", err));
    }, [id]);

    const themVaoGioHang = () => {
        if (!product) {
            return;
        }

        const cart = JSON.parse(localStorage.getItem("cart")) || [];

        const existItem = cart.find((item) => item.id === product.id);

        if (existItem) {
            existItem.quantity += quantity;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
                quantity: quantity,
            });
        }

        localStorage.setItem("cart", JSON.stringify(cart));

        alert(`Đã thêm ${product.name} vào giỏ hàng`);
    };

    const muaNgay = () => {
        if (!product) {
            return;
        }

        const checkoutItem = [
            {
                id: product.id,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
                quantity: quantity,
            },
        ];

        localStorage.setItem("checkoutCart", JSON.stringify(checkoutItem));

        navigate("/checkout");
    };

    const giamSoLuong = () => {
        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    };

    const tangSoLuong = () => {
        setQuantity(quantity + 1);
    };

    if (error) {
        return (
            <div className="product-detail-page">
                <div className="product-detail-container">
                    <Link className="breadcrumb-link" to="/">
                        ← Quay lại trang chủ
                    </Link>

                    <div className="detail-error-box">
                        <h2>{error}</h2>
                        <p>Sản phẩm này có thể đã bị xóa hoặc không tồn tại trong hệ thống.</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="product-detail-page">
                <div className="product-detail-container">
                    <div className="detail-loading-box">
                        <h2>Đang tải chi tiết sản phẩm...</h2>
                    </div>
                </div>
            </div>
        );
    }

    const productImage = product.imageUrl
        ? `${API_URL}${product.imageUrl}`
        : "https://via.placeholder.com/600x500";

    const sameCategoryProducts = relatedProducts
        .filter(
            (item) =>
                item.id !== product.id &&
                item.categoryProductName === product.categoryProductName
        )
        .slice(0, 4);

    const displayRelatedProducts =
        sameCategoryProducts.length > 0
            ? sameCategoryProducts
            : relatedProducts.filter((item) => item.id !== product.id).slice(0, 4);

    return (
        <div className="product-detail-page">
            <div className="product-detail-container">
                <div className="detail-breadcrumb">
                    <Link to="/">Trang chủ</Link>
                    <span>/</span>
                    <Link to="/products">Sản phẩm</Link>
                    <span>/</span>
                    <b>{product.name}</b>
                </div>

                <section className="alena-detail-layout">
                    <div className="alena-detail-left">
                        <div className="main-product-image">
                            <img src={productImage} alt={product.name} />
                        </div>

                        <div className="product-thumb-row">
                            <img src={productImage} alt={product.name} />
                            <img src={productImage} alt={product.name} />
                            <img src={productImage} alt={product.name} />
                        </div>
                    </div>

                    <div className="alena-detail-right">
                        <h1>{product.name}</h1>

                        <p className="product-code">
                            Mã sản phẩm: <span>SP{product.id}</span>
                        </p>

                        <div className="detail-price">
                            {Number(product.price).toLocaleString("vi-VN")}đ
                        </div>

                        <div className="detail-benefit">
                            <div className="benefit-icon">🚚</div>
                            <div>
                                <h4>Miễn phí vận chuyển</h4>
                                <p>Áp dụng cho đơn hàng đủ điều kiện.</p>
                            </div>
                        </div>

                        <div className="detail-benefit">
                            <div className="benefit-icon">🛠</div>
                            <div>
                                <h4>Hỗ trợ kỹ thuật</h4>
                                <p>Tư vấn chọn linh kiện phù hợp cho đồ án IoT.</p>
                            </div>
                        </div>

                        <div className="detail-benefit">
                            <div className="benefit-icon">📦</div>
                            <div>
                                <h4>Tồn kho</h4>
                                <p>Còn {product.stockQuantity} sản phẩm.</p>
                            </div>
                        </div>

                        <div className="detail-category">
                            Danh mục: <b>{product.categoryProductName || "Linh kiện IoT"}</b>
                        </div>

                        <div className="quantity-box">
                            <span>Số lượng:</span>

                            <div className="quantity-control">
                                <button type="button" onClick={giamSoLuong}>
                                    -
                                </button>

                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={(e) =>
                                        setQuantity(Math.max(1, Number(e.target.value)))
                                    }
                                />

                                <button type="button" onClick={tangSoLuong}>
                                    +
                                </button>
                            </div>
                        </div>

                        <div className="detail-button-group">
                            <button className="buy-now-button" onClick={muaNgay}>
                                Mua ngay
                            </button>

                            <button className="add-to-cart-outline" onClick={themVaoGioHang}>
                                Thêm vào giỏ hàng
                            </button>
                        </div>

                        <div className="detail-accordion">
                            <div
                                className="accordion-title"
                                onClick={() => setOpenTab(openTab === "detail" ? "" : "detail")}
                            >
                                <span>Thông tin chi tiết sản phẩm</span>
                                <b>{openTab === "detail" ? "-" : "+"}</b>
                            </div>

                            {openTab === "detail" && (
                                <div className="accordion-content">
                                    <p>
                                        {product.name} là sản phẩm thuộc nhóm{" "}
                                        <b>{product.categoryProductName || "linh kiện IoT"}</b>, phù hợp cho sinh viên
                                        học tập, thực hành điện tử, lập trình Arduino, ESP32 và xây dựng các mô hình
                                        nhà thông minh cơ bản.
                                    </p>
                                    <p>
                                        Sản phẩm có thể sử dụng trong các bài thực hành như điều khiển thiết bị,
                                        thu thập dữ liệu cảm biến, mô phỏng hệ thống tự động hoặc làm đồ án môn học.
                                    </p>
                                </div>
                            )}

                            <div
                                className="accordion-title"
                                onClick={() => setOpenTab(openTab === "material" ? "" : "material")}
                            >
                                <span>Chất liệu / linh kiện</span>
                                <b>{openTab === "material" ? "-" : "+"}</b>
                            </div>

                            {openTab === "material" && (
                                <div className="accordion-content">
                                    <p>
                                        Sản phẩm được chọn lọc theo nhu cầu học tập và thực hành IoT. Tùy từng loại,
                                        linh kiện có thể bao gồm mạch điều khiển, cảm biến, module điện tử, dây kết nối
                                        hoặc phụ kiện hỗ trợ lắp ráp mạch.
                                    </p>
                                    <p>
                                        Khi sử dụng, sinh viên cần kiểm tra đúng điện áp, đúng chân kết nối và đọc kỹ
                                        thông số kỹ thuật để tránh làm hỏng linh kiện.
                                    </p>
                                </div>
                            )}

                            <div
                                className="accordion-title"
                                onClick={() => setOpenTab(openTab === "review" ? "" : "review")}
                            >
                                <span>Đánh giá khách hàng</span>
                                <b>{openTab === "review" ? "-" : "+"}</b>
                            </div>

                            {openTab === "review" && (
                                <div className="accordion-content">
                                    <p>
                                        Sản phẩm phù hợp cho sinh viên mới bắt đầu học Arduino, ESP32 và IoT.
                                        Dễ sử dụng, dễ kết nối và có thể áp dụng vào nhiều bài thực hành khác nhau.
                                    </p>
                                    <p>
                                        Gợi ý đánh giá: sản phẩm đúng mô tả, hình ảnh rõ ràng, giá phù hợp và có thể
                                        dùng tốt cho đồ án học phần.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                <section className="product-description-box">
                    <h2>Mô tả sản phẩm</h2>

                    <p>
                        {product.description ||
                            "Sản phẩm linh kiện điện tử phù hợp cho học tập, thực hành Arduino, ESP32 và các dự án IoT cơ bản."}
                    </p>
                </section>

                <section className="related-products-section">
                    <div className="section-head">
                        <div>
                            <span className="head-line"></span>
                            <h2>Sản phẩm cùng loại</h2>
                        </div>
                    </div>

                    <div className="related-products-grid">
                        {displayRelatedProducts.map((item) => (
                            <div className="related-product-card" key={item.id}>
                                <Link to={`/product/${item.id}`}>
                                    <img
                                        src={
                                            item.imageUrl
                                                ? `${API_URL}${item.imageUrl}`
                                                : "https://via.placeholder.com/300x200"
                                        }
                                        alt={item.name}
                                    />
                                </Link>

                                <h3>{item.name}</h3>

                                <p>
                                    {Number(item.price).toLocaleString("vi-VN")}đ
                                </p>

                                <Link className="related-link" to={`/product/${item.id}`}>
                                    Xem chi tiết
                                </Link>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

export default ProductDetail;