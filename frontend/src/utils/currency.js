// Utility function for currency formatting
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '0 GNF';
  return `${parseFloat(amount).toFixed(2)} GNF`;
};

export const CURRENCY_SYMBOL = 'GNF';

