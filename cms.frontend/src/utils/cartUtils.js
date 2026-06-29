const CART_KEY = "cart";

export const getCart = () => {
    try {
        const data = JSON.parse(localStorage.getItem(CART_KEY));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Lỗi đọc giỏ hàng:", error);
        return [];
    }
};

export const saveCart = (cart) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event("cartUpdated"));
};

export const getCartQuantity = () => {
    return getCart().reduce((total, item) => total + Number(item.quantity || 0), 0);
};

export const addProductToCart = (product, quantity) => {
    const cart = getCart();
    const existingItem = cart.find((item) => Number(item.id) === Number(product.id));

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.isSale && product.salePrice ? product.salePrice : product.price,
            imageUrl: product.imageUrl,
            stockQuantity: product.stockQuantity,
            quantity: quantity
        });
    }

    saveCart(cart);
};