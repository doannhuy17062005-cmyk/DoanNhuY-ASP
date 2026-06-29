import { useEffect, useState } from "react";
import productService from "../services/productService";
import ProductCard from "./ProductCard";

function LatestProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadLatestProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await productService.getLatestProducts();
                setProducts(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Lỗi tải sản phẩm mới nhất:", error);
                setProducts([]);
                setError("Không thể tải sản phẩm mới nhất.");
            } finally {
                setLoading(false);
            }
        };

        loadLatestProducts();
    }, []);

    return (
        <section className="latest-products-section">
            <div className="latest-products-header">
                <div>
                    <span className="latest-products-label">Sản phẩm mới</span>
                    <h2>SẢN PHẨM MỚI NHẤT</h2>
                    <p>Khám phá các linh kiện và thiết bị vừa được cập nhật.</p>
                </div>
            </div>

            {loading ? (
                <p className="latest-products-status">Đang tải sản phẩm mới nhất...</p>
            ) : error ? (
                <p className="latest-products-status error">{error}</p>
            ) : products.length > 0 ? (
                <div className="latest-products-grid">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <p className="latest-products-status">Chưa có sản phẩm mới.</p>
            )}
        </section>
    );
}

export default LatestProducts;