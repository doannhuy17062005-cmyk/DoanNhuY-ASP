import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import productService from "../services/productService";
import HeroBanner from "../components/HeroBanner";
import Footer from "../components/Footer";
import Header from "../components/Header";
import ProductCard from "../components/ProductCard";

function ProductListPage({ title, type }) {
    const [searchParams] = useSearchParams();

    const keywordFromUrl = searchParams.get("keyword")?.trim() || "";
    const categoryIdFromUrl = searchParams.get("categoryId") || "";

    const [products, setProducts] = useState([]);
    const [searchText, setSearchText] = useState(keywordFromUrl);
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    const productsPerPage = 8;

    const invalidPriceRange =
        minPrice !== "" &&
        maxPrice !== "" &&
        Number(minPrice) > Number(maxPrice);

    useEffect(() => {
        setSearchText(keywordFromUrl);
    }, [keywordFromUrl]);

    useEffect(() => {
        if (invalidPriceRange) {
            setProducts([]);
            setLoadingProducts(false);
            return;
        }

        const timer = setTimeout(async () => {
            try {
                setLoadingProducts(true);

                const params = {
                    keyword: searchText.trim() || undefined,
                    categoryId: categoryIdFromUrl || undefined,
                    type: type === "all" ? undefined : type,
                    minPrice: minPrice !== "" ? Number(minPrice) : undefined,
                    maxPrice: maxPrice !== "" ? Number(maxPrice) : undefined
                };

                const productData = await productService.filterProducts(params);

                setProducts(Array.isArray(productData) ? productData : []);
                setCurrentPage(1);
            } catch (error) {
                console.error("Lỗi lọc sản phẩm:", error);
                setProducts([]);
            } finally {
                setLoadingProducts(false);
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [searchText, categoryIdFromUrl, type, minPrice, maxPrice, invalidPriceRange]);

    const totalPages = Math.ceil(products.length / productsPerPage);
    const startIndex = (currentPage - 1) * productsPerPage;
    const currentProducts = products.slice(startIndex, startIndex + productsPerPage);

    const changePage = (pageNumber) => {
        if (pageNumber < 1 || pageNumber > totalPages) return;

        setCurrentPage(pageNumber);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const clearFilters = () => {
        setSearchText("");
        setMinPrice("");
        setMaxPrice("");
        setCurrentPage(1);
    };

    const pageTitle = keywordFromUrl
        ? `Kết quả tìm kiếm: "${keywordFromUrl}"`
        : categoryIdFromUrl
            ? "Sản phẩm theo danh mục"
            : title;

    return (
        <div className="home-page">
            <Header />
            <HeroBanner />

            <main className="product-list-page" id="product-list">
                <h2>{pageTitle}</h2>

                <div className="product-filter-bar">
                    <input
                        type="text"
                        placeholder="Tìm kiếm sản phẩm..."
                        value={searchText}
                        onChange={(event) => setSearchText(event.target.value)}
                    />

                    <div className="price-input-group">
                        <div className="price-input-box">
                            <label>Đơn giá Min</label>
                            <input
                                type="number"
                                min="0"
                                step="1000"
                                value={minPrice}
                                placeholder="Từ giá"
                                onChange={(event) => setMinPrice(event.target.value)}
                            />
                        </div>

                        <span className="price-separator">—</span>

                        <div className="price-input-box">
                            <label>Đơn giá Max</label>
                            <input
                                type="number"
                                min="0"
                                step="1000"
                                value={maxPrice}
                                placeholder="Đến giá"
                                onChange={(event) => setMaxPrice(event.target.value)}
                            />
                        </div>
                    </div>

                    <button type="button" onClick={clearFilters}>Xóa bộ lọc</button>
                </div>

                {invalidPriceRange && (
                    <p className="price-filter-error">
                        Đơn giá Min không được lớn hơn Đơn giá Max.
                    </p>
                )}

                <div className="product-grid">
                    {loadingProducts ? (
                        <p>Đang tải sản phẩm...</p>
                    ) : currentProducts.length > 0 ? (
                        currentProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))
                    ) : (
                                <div className="empty-product-state">
                                    <img
                                        src="https://localhost:7192/img/no-product-found.png"
                                        alt="Không tìm thấy sản phẩm"
                                        className="empty-product-image"
                                    />
                                    <p className="empty-product-text">
                                        Không tìm thấy sản phẩm nào phù hợp với tiêu chí của bạn
                                    </p>
                                </div>
                    )}
                </div>

                {!loadingProducts && totalPages > 1 && (
                    <div className="pagination">
                        <button type="button" disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)}>
                            ← Trước
                        </button>

                        {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                            <button
                                type="button"
                                key={pageNumber}
                                className={currentPage === pageNumber ? "active" : ""}
                                onClick={() => changePage(pageNumber)}
                            >
                                {pageNumber}
                            </button>
                        ))}

                        <button type="button" disabled={currentPage === totalPages} onClick={() => changePage(currentPage + 1)}>
                            Sau →
                        </button>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}

export default ProductListPage;