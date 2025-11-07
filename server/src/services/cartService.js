export const calculateCartTotals = (cart) => {
  const items = cart.items.map((item) => {
    const price = item.productId.price;
    const qty = item.qty;
    const lineTotal = price * qty;

    return {
      id: item.productId._id,
      productId: item.productId._id,
      name: item.productId.name,
      price: price,
      qty: qty,
      lineTotal: lineTotal,
      image: item.productId.image,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const tax = Math.round(subtotal * 0.1); // 10% tax
  const total = subtotal + tax;

  return {
    items,
    subtotal,
    tax,
    total,
  };
}