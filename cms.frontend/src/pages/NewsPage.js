
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import blogService from "../services/blogService";
import API_URL from "../config";
import ShopBanner from "../components/ShopBanner";

function NewsPage() {
    const [posts, setPosts] = useState([]);
    const [loadingPosts, setLoadingPosts] =
        useState(true);

    const [postError, setPostError] =
        useState("");

    const [searchText, setSearchText] =
        useState("");

    const [selectedCategory, setSelectedCategory] =
        useState("Tất cả");

    const [currentPage, setCurrentPage] = useState(1);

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
                    "Lỗi tải bài viết:",
                    error
                );

                setPostError(
                    "Không thể tải danh sách bài viết."
                );

                setPosts([]);
            } finally {
                setLoadingPosts(false);
            }
        };

        loadPosts();
    }, []);

    const categories = [
        "Tất cả",
        ...new Set(
            posts
                .map(
                    (post) =>
                        post.categoryName
                )
                .filter(
                    (name) =>
                        name &&
                        String(name).trim() !== ""
                )
        )
    ];

    const filteredPosts = posts.filter(
        (post) => {
            const keyword = searchText
                .trim()
                .toLowerCase();

            const postTitle = String(
                post.title || ""
            ).toLowerCase();

            const categoryName = String(
                post.categoryName || ""
            );

            const matchSearch =
                postTitle.includes(keyword);

            const matchCategory =
                selectedCategory === "Tất cả" ||
                categoryName === selectedCategory;

            return (
                matchSearch &&
                matchCategory
            );
        }
    );

    const totalPages = Math.ceil(
        filteredPosts.length /
        postsPerPage
    );

    const startIndex =
        (currentPage - 1) *
        postsPerPage;

    const currentPosts =
        filteredPosts.slice(
            startIndex,
            startIndex + postsPerPage
        );

    const featuredPosts =
        posts.slice(0, 5);

    const getPostImage = (post) => {
        if (!post.imageUrl) {
            return "/img/default-product.jpg";
        }

        if (
            post.imageUrl.startsWith("http://") ||
            post.imageUrl.startsWith("https://")
        ) {
            return post.imageUrl;
        }

        return `${ API_URL }${ post.imageUrl } `;
    };

    const changeCategory = (category) => {
        setSelectedCategory(category);
        setCurrentPage(1);
    };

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
        <div className="news-page">
            <Header />
            <ShopBanner />

            <main className="news-page-main">

                <div className="news-search-bar">
                    <input
                        type="text"
                        placeholder="Tìm kiếm bài viết..."
                        value={searchText}
                        onChange={(event) => {
                            setSearchText(
                                event.target.value
                            );

                            setCurrentPage(1);
                        }}
                    />

                    <button
                        type="button"
                        onClick={() => {
                            setSearchText("");
                            setSelectedCategory(
                                "Tất cả"
                            );
                            setCurrentPage(1);
                        }}
                    >
                        Xóa bộ lọc
                    </button>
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
                        <div className="news-page-layout">
                            <aside className="news-sidebar">
                                <div className="news-sidebar-box">
                                    <h2>
                                        Danh mục tin tức
                                    </h2>

                                    <div className="news-category-list">
                                        {categories.map(
                                            (category) => (
                                                <button
                                                    key={category}
                                                    type="button"
                                                    className={
                                                        selectedCategory ===
                                                        category
                                                            ? "active"
                                                            : ""
                                                    }
                                                    onClick={() =>
                                                        changeCategory(
                                                            category
                                                        )
                                                    }
                                                >
                                                    <span>
                                                        {category}
                                                    </span>

                                                    <span>
                                                        ›
                                                    </span>
                                                </button>
                                            )
                                        )}
                                    </div>
                                </div>

                                <div className="news-sidebar-box">
                                    <h2>
                                        Tin tức nổi bật
                                    </h2>

                                    <div className="featured-news-list">
                                        {featuredPosts.map(
                                            (post) => (
                                                <Link
                                                    key={post.id}
                                                    to={`/post/${post.id}`}
                                                    className="featured-news-item"
                                                >
                                                    <img
                                                        src={getPostImage(
                                                            post
                                                        )}
                                                        alt={
                                                            post.title ||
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

                                                    <div>
                                                        <h3>
                                                            {
                                                                post.title
                                                            }
                                                        </h3>

                                                        <p>
                                                            {post.createdDate
                                                                ? new Date(
                                                                      post.createdDate
                                                                  ).toLocaleDateString(
                                                                      "vi-VN"
                                                                  )
                                                                : "Đang cập nhật"}
                                                        </p>
                                                    </div>
                                                </Link>
                                            )
                                        )}
                                    </div>
                                </div>
                            </aside>

                            <section className="news-list-section">
                                <div className="news-list-heading">
                                    <div>
                                        <span className="news-head-line"></span>

                                        <h2>
                                            Bài viết mới
                                        </h2>
                                    </div>

                                    <p>
                                        {
                                            filteredPosts.length
                                        }{" "}
                                        bài viết
                                    </p>
                                </div>

                            {currentPosts.length > 0 ? (
                                <div className="technology-news-grid">
                                    {currentPosts.map((post) => (
                                        <article
                                            key={post.id}
                                            className="technology-news-card"
                                        >
                                            <Link
                                                to={`/post/${post.id}`}
                                                className="technology-news-image"
                                            >
                                                <img
                                                    src={getPostImage(post)}
                                                    alt={post.title || "Bài viết"}
                                                    onError={(event) => {
                                                        event.currentTarget.onerror = null;
                                                        event.currentTarget.src =
                                                            "/img/default-product.jpg";
                                                    }}
                                                />
                                            </Link>

                                            <div className="technology-news-body">
                                                <span className="technology-news-category">
                                                    {post.categoryName ||
                                                        "Tin tức công nghệ"}
                                                </span>

                                                <h3>
                                                    <Link to={`/post/${post.id}`}>
                                                        {post.title}
                                                    </Link>
                                                </h3>

                                                <p className="technology-news-date">
                                                    📅{" "}
                                                    {post.createdDate
                                                        ? new Date(
                                                            post.createdDate
                                                        ).toLocaleDateString("vi-VN")
                                                        : "Đang cập nhật"}
                                                </p>

                                                <p className="technology-news-description">
                                                    Khám phá nội dung, kiến thức và hướng
                                                    dẫn chi tiết trong bài viết này.
                                                </p>

                                                <Link
                                                    to={`/post/${post.id}`}
                                                    className="technology-news-more"
                                                >
                                                    Xem thêm →
                                                </Link>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <p className="empty-news-text">
                                    Không tìm thấy bài viết phù hợp.
                                </p>
                            )}

                            {totalPages > 1 && (
                                <div className="news-pagination">
                                    <button
                                        type="button"
                                        disabled={currentPage === 1}
                                        onClick={() =>
                                            changePage(currentPage - 1)
                                        }
                                    >
                                        ← Trước
                                    </button>

                                    {Array.from(
                                        { length: totalPages },
                                        (_, index) => index + 1
                                    ).map((pageNumber) => (
                                        <button
                                            type="button"
                                            key={pageNumber}
                                            className={
                                                currentPage === pageNumber
                                                    ? "active"
                                                    : ""
                                            }
                                            onClick={() =>
                                                changePage(pageNumber)
                                            }
                                        >
                                            {pageNumber}
                                        </button>
                                    ))}

                                    <button
                                        type="button"
                                        disabled={currentPage === totalPages}
                                        onClick={() =>
                                            changePage(currentPage + 1)
                                        }
                                    >
                                        Sau →
                                    </button>
                                </div>
                            )}
                            </section>
                        </div>
                    )}
            </main>

            <Footer />
        </div>
    );
}

export default NewsPage;
