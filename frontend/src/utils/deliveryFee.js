export const FREE_DELIVERY_THRESHOLD = 3999;

export function getDeliveryFee(subtotal) {
  return subtotal <= 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 150;
}
