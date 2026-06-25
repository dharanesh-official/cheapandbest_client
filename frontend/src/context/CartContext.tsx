import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
  inventory: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: { id: number; name: string; price: number; image_url: string; inventory: number }, quantity: number) => { success: boolean; message: string };
  updateQuantity: (productId: number, quantity: number) => { success: boolean; message: string };
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Load cart from local storage on startup
  useEffect(() => {
    const storedCart = localStorage.getItem('salon_cart');
    if (storedCart) {
      try {
        setCart(JSON.parse(storedCart));
      } catch (e) {
        console.error('Failed to parse cart from localStorage:', e);
      }
    }
  }, []);

  // Save cart to local storage when it changes
  useEffect(() => {
    localStorage.setItem('salon_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (
    product: { id: number; name: string; price: number; image_url: string; inventory: number },
    quantity: number
  ) => {
    let success = false;
    let message = '';

    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(item => item.id === product.id);

      if (existingItemIndex > -1) {
        const existingItem = prevCart[existingItemIndex];
        const newQuantity = existingItem.quantity + quantity;

        if (newQuantity > product.inventory) {
          success = false;
          message = `Cannot add more items. Only ${product.inventory} available in stock.`;
          return prevCart;
        }

        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex] = {
          ...existingItem,
          quantity: newQuantity
        };
        success = true;
        message = `Added ${quantity} more ${product.name} to cart.`;
        return updatedCart;
      } else {
        if (quantity > product.inventory) {
          success = false;
          message = `Only ${product.inventory} items available in stock.`;
          return prevCart;
        }

        success = true;
        message = `Added ${product.name} to cart.`;
        return [
          ...prevCart,
          {
            id: product.id,
            name: product.name,
            price: product.price,
            image_url: product.image_url,
            quantity: quantity,
            inventory: product.inventory
          }
        ];
      }
    });

    return { success, message };
  };

  const updateQuantity = (productId: number, quantity: number) => {
    let success = false;
    let message = '';

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === productId);
      if (!existingItem) return prevCart;

      if (quantity <= 0) {
        // Remove item if quantity is set to 0 or less
        success = true;
        message = 'Item removed from cart.';
        return prevCart.filter(item => item.id !== productId);
      }

      if (quantity > existingItem.inventory) {
        success = false;
        message = `Cannot set quantity to ${quantity}. Only ${existingItem.inventory} available in stock.`;
        return prevCart;
      }

      success = true;
      message = 'Cart updated.';
      return prevCart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      );
    });

    return { success, message };
  };

  const removeFromCart = (productId: number) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
