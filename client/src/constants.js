export const EXPENSE_CATS = ['Food', 'Rent', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Education', 'Other'];
export const INCOME_CATS = ['Salary', 'Freelance', 'Gift', 'Investment', 'Other'];
export const ALL_CATS = [...new Set([...EXPENSE_CATS, ...INCOME_CATS])];
export const money = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n || 0);
export const today = () => new Date().toISOString().slice(0, 10);
export const thisMonth = () => new Date().toISOString().slice(0, 7);
