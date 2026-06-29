import { useEffect, useState } from "react";
import productService from "../services/productService";
import ProductCard from "./ProductCard";

function BestSellerProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadBestSellers = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await productService.getBestSellers();
                setProducts(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Lỗi tải sản phẩm bán chạy:", error);
                setProducts([]);
                setError("Không thể tải sản phẩm bán chạy.");
            } finally {
                setLoading(false);
            }
        };

        loadBestSellers();
    }, []);

    return (
        <section className="best-seller-section">
            <div className="best-seller-heading">
                <div>
                    <span className="best-seller-label">Được yêu thích</span>
                    <h2>SẢN PHẨM HOT / BÁN CHẠY</h2>
                    <p>Top 3 sản phẩm được khách hàng mua nhiều nhất.</p>
                </div>
            </div>

            {loading ? (
                <p className="best-seller-status">Đang tải sản phẩm bán chạy...</p>
            ) : error ? (
                <p className="best-seller-status error">{error}</p>
            ) : products.length > 0 ? (
                <div className="best-seller-grid">
                    {products.map((product, index) => (
                        <div className="best-seller-item" key={product.id}>
                            <span className="best-seller-rank">Top {index + 1}</span>
                            <ProductCard product={product} />

                            <div className="best-seller-sold">
                                🔥 Đã bán {product.totalSold || 0} sản phẩm
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="best-seller-status">
                    Chưa có dữ liệu bán hàng để thống kê.
                </p>
            )}
        </section>
    );
}

export default BestSellerProducts;