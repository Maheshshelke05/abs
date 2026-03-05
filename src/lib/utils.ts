import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const RESTAURANT_LOCATION = {
  lat: 19.2379137,
  lng: 73.041489
};

export const DELIVERY_RADIUS_KM = 5;
export const MIN_ORDER_AMOUNT = 250;
