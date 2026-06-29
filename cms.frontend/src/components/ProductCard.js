import {
    Link,
    useNavigate,
} from "react-router-dom";

import API_URL from "../config";

function ProductCard({ product }) {
    const navigate = useNavigate();

    const getProductPrice = () => {
        if (
            product.isSale === true &&
            product.salePrice !== null &&
            product.salePrice !== undefined
        ) {
            return Number(
                product.salePrice
            );
        }

        return Number(
            product.price || 0
        );
    };

    const getProductImage = () => {
        if (!product.imageUrl) {
            return "/img/default-product.jpg";
        }

        if (
            product.imageUrl.startsWith(
                "http://"
            ) ||
            product.imageUrl.startsWith(
                "https://"
            )
        ) {
            return product.imageUrl;
        }

        return `${API_URL}${product.imageUrl}`;
    };

    const handleBuyNow = () => {
        try {
            const cart =
                JSON.parse(
                    localStorage.getItem(
                        "cart"
                    )
                ) || [];

            const existingProduct =
                cart.find(
                    (item) =>
                        Number(item.id) ===
                        Number(product.id)
                );

            if (existingProduct) {
                existingProduct.quantity =
                    Number(
                        existingProduct.quantity ||
                        0
                    ) + 1;
            } else {
                cart.push({
                    id: product.id,
                    name: product.name,
                    price:
                        getProductPrice(),
                    imageUrl:
                        product.imageUrl,
                    quantity: 1,
                });
            }

            localStorage.setItem(
                "cart",
                JSON.stringify(cart)
            );

            navigate("/cart");
        } catch (error) {
            console.error(
                "Lỗi thêm sản phẩm vào giỏ hàng:",
                error
            );

            alert(
                "Không thể thêm sản phẩm vào giỏ hàng."
            );
        }
    };

    return (
        <article className="product-card-common">
            <Link
                to={`/product/${product.id}`}
                className="product-card-common-image"
            >
                <img
                    src={getProductImage()}
                    alt={
                        product.name ||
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

            <h3 className="product-card-common-name">
                {product.name}
            </h3>

            <p className="product-card-common-price">
                {getProductPrice().toLocaleString(
                    "vi-VN"
                )}
                đ
            </p>

            <div className="product-card-common-actions">
                <button
                    type="button"
                    onClick={handleBuyNow}
                >
                    Mua ngay
                </button>

                <Link
                    to={`/product/${product.id}`}
                >
                    Xem chi tiết
                </Link>
            </div>
        </article>
    );
}

export default ProductCard;