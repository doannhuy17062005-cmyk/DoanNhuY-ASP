
import { useEffect, useState } from "react";

const API_URL = "https://localhost:7192";

export default function HeroBanner() {
    const [banners, setBanners] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetch(`${API_URL}/api/Advertisements`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(
                        "Không thể tải danh sách banner"
                    );
                }

                return response.json();
            })
            .then((data) => {
                const bannerData =
                    Array.isArray(data) ? data : [];

                setBanners(bannerData);
                setCurrentIndex(0);
                setError("");
            })
            .catch((fetchError) => {
                console.error(
                    "Lỗi tải banner:",
                    fetchError
                );

                setBanners([]);
                setError(
                    "Không thể tải banner từ hệ thống."
                );
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        if (banners.length <= 1) {
            return undefined;
        }

        const timer = setInterval(() => {
            setCurrentIndex((current) =>
                current === banners.length - 1
                    ? 0
                    : current + 1
            );
        }, 5000);

        return () => {
            clearInterval(timer);
        };
    }, [banners.length]);

    const previousBanner = () => {
        if (banners.length <= 1) {
            return;
        }

        setCurrentIndex((current) =>
            current === 0
                ? banners.length - 1
                : current - 1
        );
    };

    const nextBanner = () => {
        if (banners.length <= 1) {
            return;
        }

        setCurrentIndex((current) =>
            current === banners.length - 1
                ? 0
                : current + 1
        );
    };

    if (loading) {
        return (
            <section className="hero-banner">
                <div className="hero-loading">
                    Đang tải banner...
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="hero-banner">
                <div className="hero-loading">
                    {error}
                </div>
            </section>
        );
    }

    if (banners.length === 0) {
        return null;
    }

    const banner = banners[currentIndex];

    return (
        <section className="hero-banner">
            {banners.length > 1 && (
                <button
                    type="button"
                    className="hero-arrow hero-arrow-left"
                    onClick={previousBanner}
                    aria-label="Xem banner trước"
                >
                    ‹
                </button>
            )}

            <div className="hero-content">
                <span className="hero-label">
                    Banner nổi bật
                </span>

                <h1>{banner.title}</h1>

                {banner.description && (
                    <p>{banner.description}</p>
                )}
            </div>

            <div className="hero-image-box">
                {banner.imageUrl ? (
                    <img
                        src={`${ API_URL }${ banner.imageUrl } `}
                        alt={banner.title}
                        onError={(event) => {
                            event.currentTarget.src =
                                "/img/default-product.jpg";
                        }}
                    />
                ) : (
                    <div className="hero-image-empty">
                        Chưa có ảnh banner
                    </div>
                )}
            </div>

            {banners.length > 1 && (
                <button
                    type="button"
                    className="hero-arrow hero-arrow-right"
                    onClick={nextBanner}
                    aria-label="Xem banner tiếp theo"
                >
                    ›
                </button>
            )}

            {banners.length > 1 && (
                <div className="hero-dots">
                    {banners.map((item, index) => (
                        <button
                            type="button"
                            key={item.id}
                            className={
                                index === currentIndex
                                    ? "hero-dot active"
                                    : "hero-dot"
                            }
                            onClick={() =>
                                setCurrentIndex(index)
                            }
                            aria-label={
                                `Chuyển đến banner ${ index + 1 } `
                            }
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

