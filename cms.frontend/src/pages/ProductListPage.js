
import { useEffect, useState } from "react";
import productService from "../services/productService";
import priceRangeService from "../services/priceRangeService";
import ShopBanner from "../components/ShopBanner";
import Footer from "../components/Footer";
import Header from "../components/Header";
import ProductCard from "../components/ProductCard";

function ProductListPage({ title, type, API_URL }) {
    const [products, setProducts] = useState([]);
    const [priceRanges, setPriceRanges] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [selectedPriceRange, setSelectedPriceRange] = useState("");
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    const productsPerPage = 8;
    

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoadingProducts(true);

                const [productData, priceRangeData] = await Promise.all([
                    productService.getAllProducts(),
                    priceRangeService.getAll()
                ]);

                setProducts(
                    Array.isArray(productData)
                        ? productData
                        : []
                );

                setPriceRanges(
                    Array.isArray(priceRangeData)
                        ? priceRangeData
                        : []
                );
            } catch (error) {
                console.error("Lỗi tải dữ liệu:", error);
                setProducts([]);
                setPriceRanges([]);
            } finally {
                setLoadingProducts(false);
            }
        };

        loadData();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [type, searchText, selectedPriceRange]);

    const filteredProducts = products.filter((item) => {
        const keyword = searchText
            .trim()
            .toLowerCase();

        const matchSearch = String(item.name || "")
            .toLowerCase()
            .includes(keyword);

        const selectedRange = priceRanges.find(
            (range) =>
                String(range.id) ===
                String(selectedPriceRange)
        );

        let matchPrice = true;

        if (selectedRange) {
            const productPrice = Number(
                item.isSale === true &&
                item.salePrice !== null &&
                item.salePrice !== undefined
                    ? item.salePrice
                    : item.price || 0
            );

            const minPrice = Number(
                selectedRange.minPrice || 0
            );

            const maxPrice =
                selectedRange.maxPrice === null ||
                selectedRange.maxPrice === undefined
                    ? null
                    : Number(selectedRange.maxPrice);

            matchPrice =
                productPrice >= minPrice &&
                (
                    maxPrice === null ||
                    productPrice <= maxPrice
                );
        }

        let matchType = true;

        if (type === "hot") {
            matchType = item.isHot === true;
        }

        if (type === "sale") {
            matchType = item.isSale === true;
        }

        return (
            matchSearch &&
            matchPrice &&
            matchType
        );
    });

    const totalPages = Math.ceil(
        filteredProducts.length / productsPerPage
    );

    const startIndex =
        (currentPage - 1) * productsPerPage;

    const currentProducts = filteredProducts.slice(
        startIndex,
        startIndex + productsPerPage
    );

    const changePage = (pageNumber) => {
        if (
            pageNumber < 1 ||
            pageNumber > totalPages
        ) {
            return;
        }

        setCurrentPage(pageNumber);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

return (
    <div className="home-page">
        <Header />
        <ShopBanner />

        <main
            className="product-list-page"
            id="product-list"
        >
            <h2>{title}</h2>

            <div className="product-filter-bar">
                <input
                    type="text"
                    placeholder="Tìm kiếm sản phẩm..."
                    value={searchText}
                    onChange={(event) => {
                        setSearchText(
                            event.target.value
                        );

                        setCurrentPage(1);
                    }}
                />

                <select
                    value={selectedPriceRange}
                    onChange={(event) => {
                        setSelectedPriceRange(
                            event.target.value
                        );

                        setCurrentPage(1);
                    }}
                >
                    <option value="">
                        Tất cả khoảng giá
                    </option>

                    {priceRanges.map((range) => (
                        <option
                            key={range.id}
                            value={range.id}
                        >
                            {range.name}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={() => {
                        setSearchText("");
                        setSelectedPriceRange("");
                        setCurrentPage(1);
                    }}
                >
                    Xóa bộ lọc
                </button>
            </div>

            <div className="product-grid">
                {loadingProducts ? (
                    <p>Đang tải sản phẩm...</p>
                ) : currentProducts.length > 0 ? (
                    currentProducts.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))
                ) : (
                    <p className="empty-product-text">
                        Không tìm thấy sản phẩm nào.
                    </p>
                )}
            </div>

            {!loadingProducts &&
                totalPages > 1 && (
                    <div className="pagination">
                        <button
                            type="button"
                            disabled={
                                currentPage === 1
                            }
                            onClick={() =>
                                changePage(
                                    currentPage - 1
                                )
                            }
                        >
                            ← Trước
                        </button>

                        {Array.from(
                            {
                                length: totalPages
                            },
                            (_, index) =>
                                index + 1
                        ).map((pageNumber) => (
                            <button
                                type="button"
                                key={pageNumber}
                                className={
                                    currentPage ===
                                    pageNumber
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    changePage(
                                        pageNumber
                                    )
                                }
                            >
                                {pageNumber}
                            </button>
                        ))}

                        <button
                            type="button"
                            disabled={
                                currentPage ===
                                totalPages
                            }
                            onClick={() =>
                                changePage(
                                    currentPage + 1
                                )
                            }
                        >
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
