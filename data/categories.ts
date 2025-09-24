
export const expenseCategories = [
  { name: 'Food & Dining', icon: 'restaurant', color: '#EF4444' },
  { name: 'Transportation', icon: 'car', color: '#3B82F6' },
  { name: 'Shopping', icon: 'bag', color: '#8B5CF6' },
  { name: 'Entertainment', icon: 'game-controller', color: '#F59E0B' },
  { name: 'Bills & Utilities', icon: 'receipt', color: '#6B7280' },
  { name: 'Healthcare', icon: 'medical', color: '#10B981' },
  { name: 'Education', icon: 'school', color: '#06B6D4' },
  { name: 'Travel', icon: 'airplane', color: '#EC4899' },
  { name: 'Other', icon: 'ellipsis-horizontal', color: '#64748B' },
];

export const incomeCategories = [
  { name: 'Salary', icon: 'briefcase', color: '#10B981' },
  { name: 'Freelance', icon: 'laptop', color: '#3B82F6' },
  { name: 'Investment', icon: 'trending-up', color: '#8B5CF6' },
  { name: 'Business', icon: 'storefront', color: '#F59E0B' },
  { name: 'Other', icon: 'cash', color: '#64748B' },
];

export const getCategoryIcon = (categoryName: string, type: 'income' | 'expense') => {
  const categories = type === 'income' ? incomeCategories : expenseCategories;
  const category = categories.find(cat => cat.name === categoryName);
  return category?.icon || 'cash';
};

export const getCategoryColor = (categoryName: string, type: 'income' | 'expense') => {
  const categories = type === 'income' ? incomeCategories : expenseCategories;
  const category = categories.find(cat => cat.name === categoryName);
  return category?.color || '#64748B';
};
