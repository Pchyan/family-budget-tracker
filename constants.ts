
import { Category } from './types';

export const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: '餐飲', icon: 'pizza' },
  { name: '交通', icon: 'bus' },
  { name: '購物', icon: 'shopping-cart' },
  { name: '娛樂', icon: 'gamepad-2' },
  { name: '居住', icon: 'home' },
  { name: '薪資', icon: 'briefcase' },
  { name: '投資', icon: 'trending-up' },
  { name: '其他', icon: 'more-horizontal' },
];
