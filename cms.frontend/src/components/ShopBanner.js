import {
    useEffect,
    useState,
} from "react";
import { Link } from "react-router-dom";

import productService from "../services/productService";
import API_URL from "../config";

function ShopBanner() {
    const [slides, setSlides] =
        useState([]);

    const [currentSlide, setCurrentSlide] =
        useState(0);

    const [loading, setLoading] =
        useState(true);

    useEffect(() => {
        const loadBannerProducts =
            async () => {
                try {
                    const data =
                        await productService
                            .getAllProducts();

                    const productList =
                        Array.isArray(data)
                            ? data
                            : [];

                    const hotProducts =
                        productList.filter(
                            (item) =>
                                item.isHot ===
                                true
                        );

                    const bannerProducts =
                        hotProducts.length > 0
                            ? hotProducts.slice(
                                0,
                                5
                            )
                            : productList.slice(
                                0,
                                5
                            );

                    setSlides(
                        bannerProducts
                    );
                } catch (error) {
                    console.error(
                        "Lỗi tải banner:",
                        error
                    );

                    setSlides([]);
                } finally {
                    setLoading(false);
                }
            };

        loadBannerProducts();
    }, []);

    useEffect(() => {
        if (slides.length <= 1) {
            return undefined;
        }

        const intervalId =
            window.setInterval(() => {
                setCurrentSlide(
                    (currentIndex) =>
                        (currentIndex +
                            1) %
                        slides.length
                );
            }, 4000);

        return () =>
            window.clearInterval(
                intervalId
            );
    }, [slides.length]);

    const getProductImage = (
        product
    ) => {
        if (!product?.imageUrl) {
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

    const handlePrevious = () => {
        if (slides.length === 0) {
            return;
        }

        setCurrentSlide(
            (currentIndex) =>
                currentIndex === 0
                    ? slides.length - 1
                    : currentIndex - 1
        );
    };

    const handleNext = () => {
        if (slides.length === 0) {
            return;
        }

        setCurrentSlide(
            (currentIndex) =>
                (currentIndex + 1) %
                slides.length
        );
    };

    if (loading) {
        return (
            <div className="site-container">
                <div className="shop-banner-loading">
                    Đang tải sản phẩm nổi bật...
                </div>
            </div>
        );
    }

    if (slides.length === 0) {
        return null;
    }

    const currentProduct =
        slides[currentSlide];

    return (
        <div className="site-container">
            <section className="shop-banner">
                <button
                    type="button"
                    className="shop-banner-arrow shop-banner-arrow-left"
                    onClick={
                        handlePrevious
                    }
                >
                    ‹
                </button>

                <div className="shop-banner-content">
                    <span className="shop-banner-label">
                        Sản phẩm nổi bật
                    </span>

                    <h1>
                        {currentProduct.name}
                    </h1>

                    <p>
                        {currentProduct.description ||
                            "Khám phá linh kiện điện tử và thiết bị IoT dành cho học tập, nghiên cứu và làm đồ án."}
                    </p>

                    <div className="shop-banner-buttons">
                        <Link
                            to={`/product/${currentProduct.id}`}
                            className="shop-banner-main-button"
                        >
                            Xem chi tiết
                        </Link>

                        <Link
                            to="/products"
                            className="shop-banner-outline-button"
                        >
                            Xem cửa hàng
                        </Link>
                    </div>
                </div>

                <div className="shop-banner-image">
                    <img
                        key={
                            currentProduct.id
                        }
                        src={getProductImage(
                            currentProduct
                        )}
                        alt={
                            currentProduct.name
                        }
                        onError={(event) => {
                            event.currentTarget.onerror =
                                null;

                            event.currentTarget.src =
                                "/img/default-product.jpg";
                        }}
                    />
                </div>

                <button
                    type="button"
                    className="shop-banner-arrow shop-banner-arrow-right"
                    onClick={handleNext}
                >
                    ›
                </button>

                <div className="shop-banner-dots">
                    {slides.map(
                        (
                            product,
                            index
                        ) => (
                            <button
                                type="button"
                                key={
                                    product.id
                                }
                                className={
                                    currentSlide ===
                                        index
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    setCurrentSlide(
                                        index
                                    )
                                }
                            />
                        )
                    )}
                </div>
            </section>
        </div>
    );
}

export default ShopBanner;