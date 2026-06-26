
import { useEffect, useState } from "react";
import {
    Link,
    useNavigate,
    useParams
} from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import API_URL from "./config";
import ProductCard from "./components/ProductCard";
function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [allProducts, setAllProducts] = useState([]);
    const [error, setError] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [openTab, setOpenTab] = useState("detail");

    useEffect(() => {
        fetch(`${API_URL}/api/products/${id}`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(
                        "Không tìm thấy sản phẩm"
                    );
                }

                return response.json();
            })
            .then((data) => {
                setProduct(data);
                setError("");
            })
            .catch((err) => {
                setProduct(null);
                setError(err.message);
            });

        fetch(`${API_URL}/api/products`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(
                        "Không thể tải sản phẩm liên quan"
                    );
                }

                return response.json();
            })
            .then((data) => {
                setAllProducts(
                    Array.isArray(data)
                        ? data
                        : []
                );
            })
            .catch((err) => {
                console.error(
                    "Lỗi gọi API sản phẩm liên quan:",
                    err
                );

                setAllProducts([]);
            });
    }, [id]);

    const getProductPrice = (item) => {
        if (
            item?.isSale === true &&
            item?.salePrice !== null &&
            item?.salePrice !== undefined
        ) {
            return Number(item.salePrice);
        }

        return Number(item?.price || 0);
    };

    const getProductImage = (item) => {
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

    const saveToCart = () => {
        if (!product) {
            return;
        }

        const cart =
            JSON.parse(
                localStorage.getItem("cart")
            ) || [];

        const existingItem = cart.find(
            (item) =>
                Number(item.id) ===
                Number(product.id)
        );

        if (existingItem) {
            existingItem.quantity =
                Number(existingItem.quantity || 0) +
                Number(quantity);
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: getProductPrice(product),
                imageUrl: product.imageUrl,
                quantity: Number(quantity)
            });
        }

        localStorage.setItem(
            "cart",
            JSON.stringify(cart)
        );
    };

    const themVaoGioHang = () => {
        try {
            saveToCart();

            alert(
                `Đã thêm ${ product.name } vào giỏ hàng.`
            );
        } catch (err) {
            console.error(
                "Lỗi thêm vào giỏ hàng:",
                err
            );

            alert(
                "Không thể thêm sản phẩm vào giỏ hàng."
            );
        }
    };

    const muaNgay = () => {
        try {
            saveToCart();
            navigate("/cart");
        } catch (err) {
            console.error("Lỗi mua ngay:", err);

            alert(
                "Không thể thêm sản phẩm vào giỏ hàng."
            );
        }
    };

    const giamSoLuong = () => {
        setQuantity((currentQuantity) =>
            Math.max(1, currentQuantity - 1)
        );
    };

    const tangSoLuong = () => {
        setQuantity(
            (currentQuantity) =>
                currentQuantity + 1
        );
    };

    if (error) {
        return (
            <div className="product-detail-page">
                <Header />

                <main className="product-detail-container">
                    <Link
                        className="breadcrumb-link"
                        to="/products"
                    >
                        ← Quay lại cửa hàng
                    </Link>

                    <div className="detail-error-box">
                        <h2>{error}</h2>

                        <p>
                            Sản phẩm có thể đã bị xóa
                            hoặc không tồn tại trong hệ thống.
                        </p>
                    </div>
                </main>

                <Footer />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="product-detail-page">
                <Header />

                <main className="product-detail-container">
                    <div className="detail-loading-box">
                        <h2>
                            Đang tải chi tiết sản phẩm...
                        </h2>
                    </div>
                </main>

                <Footer />
            </div>
        );
    }

    const sameCategoryProducts =
        allProducts.filter(
            (item) =>
                Number(item.id) !==
                    Number(product.id) &&
                Number(item.categoryProductId) ===
                    Number(product.categoryProductId)
        );

    const productNameWords = String(
        product.name || ""
    )
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter((word) => word.length >= 3);

    const similarNameProducts =
        allProducts.filter((item) => {
            if (
                Number(item.id) ===
                Number(product.id)
            ) {
                return false;
            }

            if (
                Number(item.categoryProductId) ===
                Number(product.categoryProductId)
            ) {
                return false;
            }

            const itemName = String(
                item.name || ""
            ).toLowerCase();

            return productNameWords.some(
                (word) =>
                    itemName.includes(word)
            );
        });

    const relatedProducts = [
        ...sameCategoryProducts,
        ...similarNameProducts
    ]
        .filter(
            (item, index, array) =>
                array.findIndex(
                    (other) =>
                        Number(other.id) ===
                        Number(item.id)
                ) === index
        )
        .slice(0, 4);

    return (
        <div className="product-detail-page">
            <Header />

            <main className="product-detail-container">
                <div className="detail-breadcrumb">
                    <Link to="/">Trang chủ</Link>

                    <span>/</span>

                    <Link to="/products">
                        Cửa hàng
                    </Link>

                    <span>/</span>

                    <b>{product.name}</b>
                </div>

                <section className="alena-detail-layout">
                    <div className="alena-detail-left">
                        <div className="main-product-image">
                            <img
                                src={getProductImage(product)}
                                alt={product.name}
                                onError={(event) => {
                                    event.currentTarget.onerror =
                                        null;

                                    event.currentTarget.src =
                                        "/img/default-product.jpg";
                                }}
                            />
                        </div>

                        <div className="product-thumb-row">
                            <img
                                src={getProductImage(product)}
                                alt={product.name}
                            />

                            <img
                                src={getProductImage(product)}
                                alt={product.name}
                            />

                            <img
                                src={getProductImage(product)}
                                alt={product.name}
                            />
                        </div>
                    </div>

                    <div className="alena-detail-right">
                        <h1>{product.name}</h1>

                        <p className="product-code">
                            Mã sản phẩm:{" "}
                            <span>SP{product.id}</span>
                        </p>

                        <div className="detail-price">
                            {getProductPrice(
                                product
                            ).toLocaleString("vi-VN")}
                            đ
                        </div>

                        <div className="detail-benefit">
                            <div className="benefit-icon">
                                🚚
                            </div>

                            <div>
                                <h4>
                                    Miễn phí vận chuyển
                                </h4>

                                <p>
                                    Áp dụng cho đơn hàng
                                    đủ điều kiện.
                                </p>
                            </div>
                        </div>

                        <div className="detail-benefit">
                            <div className="benefit-icon">
                                🛠
                            </div>

                            <div>
                                <h4>
                                    Hỗ trợ kỹ thuật
                                </h4>

                                <p>
                                    Tư vấn chọn linh kiện
                                    phù hợp cho đồ án IoT.
                                </p>
                            </div>
                        </div>

                        <div className="detail-benefit">
                            <div className="benefit-icon">
                                📦
                            </div>

                            <div>
                                <h4>Tồn kho</h4>

                                <p>
                                    Còn{" "}
                                    {product.stockQuantity ||
                                        0}{" "}
                                    sản phẩm.
                                </p>
                            </div>
                        </div>

                        <div className="detail-category">
                            Danh mục:{" "}
                            <b>
                                {product.categoryProductName ||
                                    "Linh kiện IoT"}
                            </b>
                        </div>

                        <div className="quantity-box">
                            <span>Số lượng:</span>

                            <div className="quantity-control">
                                <button
                                    type="button"
                                    onClick={giamSoLuong}
                                >
                                    -
                                </button>

                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={(event) =>
                                        setQuantity(
                                            Math.max(
                                                1,
                                                Number(
                                                    event.target
                                                        .value
                                                ) || 1
                                            )
                                        )
                                    }
                                />

                                <button
                                    type="button"
                                    onClick={tangSoLuong}
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        <div className="detail-button-group">
                            <button
                                type="button"
                                className="buy-now-button"
                                onClick={muaNgay}
                            >
                                Mua ngay
                            </button>

                            <button
                                type="button"
                                className="add-to-cart-outline"
                                onClick={themVaoGioHang}
                            >
                                Thêm vào giỏ hàng
                            </button>
                        </div>

                        <div className="detail-accordion">
                            <div
                                className="accordion-title"
                                onClick={() =>
                                    setOpenTab(
                                        openTab === "detail"
                                            ? ""
                                            : "detail"
                                    )
                                }
                            >
                                <span>
                                    Thông tin chi tiết sản phẩm
                                </span>

                                <b>
                                    {openTab === "detail"
                                        ? "-"
                                        : "+"}
                                </b>
                            </div>

                            {openTab === "detail" && (
                                <div className="accordion-content">
                                    <p>
                                        {product.name} thuộc
                                        nhóm{" "}
                                        <b>
                                            {product.categoryProductName ||
                                                "linh kiện IoT"}
                                        </b>
                                        , phù hợp cho học tập,
                                        thực hành điện tử và
                                        xây dựng đồ án IoT.
                                    </p>
                                </div>
                            )}

                            <div
                                className="accordion-title"
                                onClick={() =>
                                    setOpenTab(
                                        openTab === "material"
                                            ? ""
                                            : "material"
                                    )
                                }
                            >
                                <span>
                                    Chất liệu / linh kiện
                                </span>

                                <b>
                                    {openTab === "material"
                                        ? "-"
                                        : "+"}
                                </b>
                            </div>

                            {openTab === "material" && (
                                <div className="accordion-content">
                                    <p>
                                        Cần kiểm tra đúng điện áp,
                                        chân kết nối và thông số kỹ
                                        thuật trước khi sử dụng.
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

                    {relatedProducts.length > 0 ? (
                        <div className="related-products-grid">
                            {relatedProducts.map((item) => (
                                <ProductCard
                                    key={item.id}
                                    product={item}
                                />
                            ))}
                        </div>
                    ) : (
                        <p>Chưa có sản phẩm cùng loại.</p>
                    )}
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default ProductDetail;
