import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import productService from "../services/productService";
import blogService from "../services/blogService";
import BlogCategoryList from "../components/BlogCategoryList";
import Footer from "../components/Footer";
import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import HeroBanner from "../components/HeroBanner";
import LatestProducts from "../components/LatestProducts";
import BestSellerProducts from "../components/BestSellerProducts";
import CategoryMenu from "../components/CategoryMenu";

const API_URL = "https://localhost:7192";

function HomePage() {
    const [posts, setPosts] = useState([]);
    const [products, setProducts] = useState([]);
        
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [loadingPosts, setLoadingPosts] = useState(true);

    const [productError, setProductError] = useState("");
    const [postError, setPostError] = useState("");

    const [selectedHotCategory, setSelectedHotCategory] =
        useState("Tất cả");

    const [selectedGoodCategory, setSelectedGoodCategory] =
        useState("Tất cả");

    const [hotCategoryStart, setHotCategoryStart] = useState(0);
    const [goodCategoryStart, setGoodCategoryStart] = useState(0);

    const [searchText, setSearchText] = useState("");

    const [currentPostPage, setCurrentPostPage] =
        useState(1);

    const postsPerPage = 6;

    useEffect(() => {
        const loadPosts = async () => {
            try {
                setLoadingPosts(true);
                setPostError("");

                const data =
                    await blogService.getAllPosts();

                setPosts(
                    Array.isArray(data)
                        ? data
                        : []
                );
            } catch (error) {
                console.error(
                    "Lỗi gọi API bài viết:",
                    error
                );

                setPostError(
                    "Không thể tải danh sách bài viết."
                );
            } finally {
                setLoadingPosts(false);
            }
        };

        const loadProducts = async () => {
            try {
                setLoadingProducts(true);
                setProductError("");

                const data =
                    await productService.getAllProducts();

                setProducts(
                    Array.isArray(data)
                        ? data
                        : []
                );
            } catch (error) {
                console.error(
                    "Lỗi gọi API sản phẩm:",
                    error
                );

                setProductError(
                    "Không thể tải danh sách sản phẩm."
                );
            } finally {
                setLoadingProducts(false);
            }
        };

        loadPosts();
        loadProducts();
    }, []);

    const productCategories = [
        "Tất cả",
        ...new Set(
            products
                .map(
                    (item) =>
                        item.categoryProductName
                )
                .filter(
                    (name) =>
                        name &&
                        String(name).trim() !== ""
                )
        ),
    ];

    const visibleHotCategories =
        productCategories.slice(
            hotCategoryStart,
            hotCategoryStart + 4
        );

    const visibleGoodCategories =
        productCategories.slice(
            goodCategoryStart,
            goodCategoryStart + 4
        );

    const searchedProducts = products.filter(
        (item) => {
            const keyword = searchText
                .trim()
                .toLowerCase();

            if (!keyword) {
                return true;
            }

            const productName = String(
                item.name || ""
            ).toLowerCase();

            const productDescription = String(
                item.description || ""
            ).toLowerCase();

            return (
                productName.includes(keyword) ||
                productDescription.includes(keyword)
            );
        }
    );

    const goodProducts = searchedProducts.filter(
        (item) => {
            if (
                !selectedGoodCategory ||
                selectedGoodCategory === "Tất cả"
            ) {
                return true;
            }

            return (
                String(
                    item.categoryProductName || ""
                ) === String(selectedGoodCategory)
            );
        }
    );

    const displayedGoodProducts =
        goodProducts.slice(0, 6);

    const hotProducts = searchedProducts
        .filter((item) => {
            const isHotProduct =
                item.isHot === true;

            const matchesCategory =
                !selectedHotCategory ||
                selectedHotCategory === "Tất cả" ||
                String(
                    item.categoryProductName || ""
                ) === String(selectedHotCategory);

            return (
                isHotProduct &&
                matchesCategory
            );
        })
        .slice(0, 5);
    const saleProducts = searchedProducts
        .filter(
            (item) => item.isSale === true
        )
        .slice(0, 5);

    const changeHotCategory = (category) => {
        setSelectedHotCategory(category);
    };

    const changeGoodCategory = (category) => {
        setSelectedGoodCategory(category);
    };

    const handleHotCategoryPrev = () => {
        setHotCategoryStart((prev) => {
            if (productCategories.length <= 4) {
                return 0;
            }

            return prev - 1 < 0
                ? productCategories.length - 4
                : prev - 1;
        });
    };

    const handleHotCategoryNext = () => {
        setHotCategoryStart((prev) => {
            if (productCategories.length <= 4) {
                return 0;
            }

            return prev + 4 >=
                productCategories.length
                ? 0
                : prev + 1;
        });
    };

    const handleGoodCategoryPrev = () => {
        setGoodCategoryStart((prev) => {
            if (productCategories.length <= 4) {
                return 0;
            }

            return prev - 1 < 0
                ? productCategories.length - 4
                : prev - 1;
        });
    };

    const handleGoodCategoryNext = () => {
        setGoodCategoryStart((prev) => {
            if (productCategories.length <= 4) {
                return 0;
            }

            return prev + 4 >=
                productCategories.length
                ? 0
                : prev + 1;
        });
    };

    const ProductMiniCard = ({ item }) => {
        // 1. Kiểm tra an toàn: Nếu không có item, không vẽ gì cả
        if (!item) return null;

        return (
            <div className="product-mini-card">
                <Link
                    to={`/product/${item.id}`}
                    className="alena-product-image"
                >
                    <img
                        src={
                            item.imageUrl
                                ? `${API_URL}${item.imageUrl}`
                                : "/img/default-product.jpg"
                        }
                        alt={item.name || "Sản phẩm"}
                        onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src =
                                "/img/default-product.jpg";
                        }}
                    />
                </Link>

                <div className="product-mini-info">
                    <h3>{item.name || "Sản phẩm không tên"}</h3>

                    <Link
                        className="product-mini-link"
                        to={`/product/${item.id || '#'}`}
                    >
                        Xem chi tiết
                    </Link>
                </div>
            </div>
        );
    };
    const totalPostPages = Math.ceil(
        posts.length / postsPerPage
    );

    const postStartIndex =
        (currentPostPage - 1) * postsPerPage;

    const currentHomePosts = posts.slice(
        postStartIndex,
        postStartIndex + postsPerPage
    );

    const changePostPage = (pageNumber) => {
        if (
            pageNumber < 1 ||
            pageNumber > totalPostPages
        ) {
            return;
        }

        setCurrentPostPage(pageNumber);

        const postSection =
            document.getElementById("posts");

        if (postSection) {
            postSection.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
    };



    return (
        <div className="home-page">
            <Header
                searchText={searchText}
                setSearchText={setSearchText}
            />
            <main className="main-wrapper">
                <HeroBanner />
                <CategoryMenu />
                <LatestProducts />
                <BestSellerProducts />
              

                <section className="service-strip">
                    <div className="service-item">
                        <div className="service-icon">🚚</div>
                        <h4>Giao linh kiện nhanh</h4>
                        <p>Hỗ trợ giao hàng tận nơi</p>
                    </div>

                    <div className="service-item">
                        <div className="service-icon">💳</div>
                        <h4>Thanh toán COD</h4>
                        <p>Nhận hàng rồi thanh toán</p>
                    </div>

                    <div className="service-item">
                        <div className="service-icon">🎓</div>
                        <h4>Hỗ trợ sinh viên</h4>
                        <p>Tư vấn chọn linh kiện đồ án</p>
                    </div>

                    <div className="service-item">
                        <div className="service-icon">🛠</div>
                        <h4>Bảo hành kỹ thuật</h4>
                        <p>Đổi trả khi có lỗi linh kiện</p>
                    </div>
                </section>

                <section
                    className="product-section"
                    id="products"
                >
                    <div className="section-head">
                        <div>
                            <span className="head-line"></span>
                            <h2>Sản phẩm hot</h2>
                        </div>

                        <div className="section-control">
                            <button
                                type="button"
                                className="arrow-btn"
                                onClick={handleHotCategoryPrev}
                            >
                                ←
                            </button>

                            <div className="product-tabs">
                                {visibleHotCategories.map(
                                    (category) => (
                                        <button
                                            key={category}
                                            type="button"
                                            className={
                                                selectedHotCategory === category
                                                    ? "active"
                                                    : ""
                                            }
                                            onClick={() => changeHotCategory(category)}
                                        >
                                            {category}
                                        </button>
                                    )
                                )}
                            </div>

                            <button
                                type="button"
                                className="arrow-btn"
                                onClick={handleHotCategoryNext}
                            >
                                →
                            </button>
                        </div>
                    </div>

                    {loadingProducts && (
                        <p className="loading-text">
                            Đang tải sản phẩm...
                        </p>
                    )}

                    {productError && (
                        <p className="error-text">
                            {productError}
                        </p>
                    )}

                    {!loadingProducts && !productError && (
                        <>
                            <div className="product-mini-grid">
                                {/* THÊM KIỂM TRA Array.isArray(hotProducts) Ở ĐÂY */}
                                {Array.isArray(hotProducts) && hotProducts.length > 0 ? (
                                    hotProducts.map((item) => (
                                        <ProductCard
                                            key={item.id}
                                            product={item}
                                        />
                                    ))
                                ) : (
                                    <p className="empty-product-text">
                                        Chưa có sản phẩm hot thuộc danh mục này.
                                    </p>
                                )}
                            </div>

                            <div className="view-all-wrap">
                                <Link to="/products/hot" className="view-all-btn">
                                    Xem toàn bộ sản phẩm hot
                                </Link>
                            </div>
                        </>
                    )}
                </section>

                <section
                    className="sale-section"
                    id="sale"
                >
                    <div className="sale-inner">
                        <div className="section-head white-head">
                            <div>
                                <span className="head-line"></span>
                                <h2>Sale linh kiện</h2>
                            </div>
                        </div>

                        <div className="sale-banner">
                            <div>
                                <span>Mini IoT Collection</span>
                                <h3>Linh kiện giá tốt cho sinh viên làm đồ án</h3>
                                <p>Chỉ những sản phẩm được Admin hoặc Editor chọn Sale mới xuất hiện tại đây.</p>
                            </div>
                        </div>

                        {!loadingProducts &&
                            !productError && (
                                <>
                                    <div className="sale-product-row">
                                        {saleProducts.length > 0 ? (
                                            saleProducts.map(
                                                (item) => (
                                                    <ProductCard
                                                        key={item.id}
                                                        product={item}
                                                    />
                                                )
                                            )
                                        ) : (
                                            <p className="empty-product-text">
                                                Chưa có sản phẩm sale.
                                            </p>
                                        )}
                                    </div>

                                    <div className="view-all-wrap">
                                        <Link
                                            to="/products/sale"
                                            className="view-all-btn orange-btn"
                                        >
                                            Xem toàn bộ sản phẩm sale
                                        </Link>
                                    </div>
                                </>
                            )}
                    </div>
                </section>

                <section className="product-section">
                    <div className="section-head">
                        <div>
                            <span className="head-line"></span>
                            <h2>Sản phẩm giá tốt</h2>
                        </div>

                        <div className="section-control">
                            <button
                                type="button"
                                className="arrow-btn"
                                onClick={handleGoodCategoryPrev}
                            >
                                ←
                            </button>

                            <div className="product-tabs">
                                {visibleGoodCategories.map(
                                    (category) => (
                                        <button
                                            key={category}
                                            type="button"
                                            className={
                                                selectedGoodCategory === category
                                                    ? "active"
                                                    : ""
                                            }
                                            onClick={() => changeGoodCategory(category)}
                                        >
                                            {category}
                                        </button>
                                    )
                                )}
                            </div>

                            <button
                                type="button"
                                className="arrow-btn"
                                onClick={handleGoodCategoryNext}
                            >
                                →
                            </button>
                        </div>
                    </div>

                    {!loadingProducts &&
                        !productError && (
                            <>
                                <div className="good-price-layout">
                                    <div className="good-price-large">
                                        {displayedGoodProducts[0] ? (
                                            <ProductMiniCard
                                                item={displayedGoodProducts[0]}
                                            />
                                        ) : (
                                            <p className="empty-product-text">
                                                Chưa có sản phẩm.
                                            </p>
                                        )}
                                    </div>

                                    <div className="good-price-grid">
                                        {displayedGoodProducts
                                            .slice(1)
                                            .map(
                                                (item) => (
                                                    <ProductCard
                                                        key={item.id}
                                                        product={item}
                                                    />
                                                )
                                            )}
                                    </div>
                                </div>

                                <div className="view-all-wrap">
                                    <Link
                                        to="/products/good"
                                        className="view-all-btn"
                                    >
                                        Xem toàn bộ sản phẩm
                                    </Link>
                                </div>
                            </>
                        )}
                </section>

                <section
                    className="product-section"
                    id="posts"
                >
                    <div className="section-head">
                        <div>
                            <span className="head-line"></span>
                            <h2>Tin tức công nghệ</h2>
                        </div>
                    </div>

                    {loadingPosts && (
                        <p className="loading-text">
                            Đang tải bài viết...
                        </p>
                    )}

                    {postError && (
                        <p className="error-text">
                            {postError}
                        </p>
                    )}

                    {!loadingPosts &&
                        !postError && (
                            <>
                                {currentHomePosts.length > 0 ? (
                                    <div className="news-grid">
                                        {currentHomePosts.map(
                                            (item) => (
                                                <div
                                                    className="news-card"
                                                    key={item.id}
                                                >
                                                    <Link
                                                        to={`/post/${item.id}`}
                                                        className="news-img"
                                                    >
                                                        <img
                                                            src={
                                                                item.imageUrl
                                                                    ? `${API_URL}${item.imageUrl}`
                                                                    : "/img/default-product.jpg"
                                                            }
                                                            alt={
                                                                item.title ||
                                                                "Bài viết"
                                                            }
                                                            onError={(
                                                                event
                                                            ) => {
                                                                event.currentTarget.onerror =
                                                                    null;

                                                                event.currentTarget.src =
                                                                    "/img/default-product.jpg";
                                                            }}
                                                        />
                                                    </Link>

                                                    <div className="news-body">
                                                        <p className="news-date">
                                                            📅{" "}
                                                            {item.createdDate
                                                                ? new Date(
                                                                    item.createdDate
                                                                ).toLocaleDateString(
                                                                    "vi-VN"
                                                                )
                                                                : "Đang cập nhật"}
                                                        </p>

                                                        <h3>
                                                            <Link
                                                                to={`/post/${item.id}`}
                                                                className="news-title-link"
                                                            >
                                                                {item.title ||
                                                                    "Bài viết chưa có tiêu đề"}
                                                            </Link>
                                                        </h3>

                                                        <p className="news-category">
                                                            Danh mục:{" "}
                                                            {item.categoryName ||
                                                                "Tin tức công nghệ"}
                                                        </p>

                                                        <Link
                                                            to={`/post/${item.id}`}
                                                            className="news-read-more"
                                                        >
                                                            Xem thêm →
                                                        </Link>
                                                    </div>
                                                </div>
                                            )
                                        )}
                                    </div>
                                ) : (
                                    <p className="empty-news-text">
                                        Chưa có bài viết nào.
                                    </p>
                                )}

                                {totalPostPages > 1 && (
                                    <div className="home-news-pagination">
                                        <button
                                            type="button"
                                            disabled={
                                                currentPostPage === 1
                                            }
                                            onClick={() =>
                                                changePostPage(
                                                    currentPostPage - 1
                                                )
                                            }
                                        >
                                            ← Trước
                                        </button>

                                        {Array.from(
                                            {
                                                length:
                                                    totalPostPages,
                                            },
                                            (_, index) =>
                                                index + 1
                                        ).map(
                                            (pageNumber) => (
                                                <button
                                                    type="button"
                                                    key={
                                                        pageNumber
                                                    }
                                                    className={
                                                        currentPostPage ===
                                                            pageNumber
                                                            ? "active"
                                                            : ""
                                                    }
                                                    onClick={() =>
                                                        changePostPage(
                                                            pageNumber
                                                        )
                                                    }
                                                >
                                                    {pageNumber}
                                                </button>
                                            )
                                        )}

                                        <button
                                            type="button"
                                            disabled={
                                                currentPostPage ===
                                                totalPostPages
                                            }
                                            onClick={() =>
                                                changePostPage(
                                                    currentPostPage + 1
                                                )
                                            }
                                        >
                                            Sau →
                                        </button>
                                    </div>
                                )}
                            </>
                        )}

                    <div className="view-all-wrap">
                        <Link
                            to="/news"
                            className="view-all-btn"
                        >
                            Xem toàn bộ tin tức
                        </Link>
                    </div>
                </section>


                <BlogCategoryList />
            </main>
            <Footer />
        </div>
    );
}

export default HomePage;