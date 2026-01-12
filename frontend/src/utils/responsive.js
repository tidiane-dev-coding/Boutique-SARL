// Classes CSS réutilisables pour la responsivité
export const responsiveClasses = {
  // Headers
  pageHeader: "text-2xl lg:text-3xl font-bold text-gray-800",
  sectionHeader: "text-lg lg:text-xl font-bold",
  
  // Containers
  pageContainer: "space-y-4 lg:space-y-6",
  cardContainer: "bg-white p-4 lg:p-6 rounded-lg shadow",
  
  // Buttons
  primaryButton: "bg-blue-600 text-white px-4 py-2 lg:px-6 lg:py-2 rounded-lg hover:bg-blue-700 text-sm lg:text-base w-full sm:w-auto",
  
  // Forms
  formGrid: "grid grid-cols-1 sm:grid-cols-2 gap-4",
  formInput: "w-full px-4 py-2 border rounded-lg text-sm",
  
  // Modals
  modalOverlay: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4",
  modalContent: "bg-white rounded-lg p-4 lg:p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto",
  modalContentSmall: "bg-white rounded-lg p-4 lg:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto",
  
  // Tables
  tableWrapper: "bg-white rounded-lg shadow overflow-hidden",
  tableScroll: "overflow-x-auto",
  table: "min-w-full divide-y divide-gray-200",
  
  // Stats cards
  statsGrid: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6",
  statsCard: "bg-white p-4 lg:p-6 rounded-lg shadow",
  statsTitle: "text-gray-500 text-xs lg:text-sm font-medium",
  statsValue: "text-2xl lg:text-3xl font-bold mt-2 break-words"
};

