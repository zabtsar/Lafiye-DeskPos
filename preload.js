const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  getProducts: () =>
    ipcRenderer.invoke("get-products"),
   
  addProduct: (product) =>
    ipcRenderer.invoke("add-product", product),

  deleteProduct: (id) =>
    ipcRenderer.invoke("delete-product", id),
  
  updateProduct: (product) =>
    ipcRenderer.invoke("update-product", product),

  getTransactions: () =>
    ipcRenderer.invoke("get-transactions"),

  getTransactionDetails: (id) =>
    ipcRenderer.invoke("get-transaction-details", id),

  getDashboardStats: () =>
    ipcRenderer.invoke("get-dashboard-stats"),

  getSalesSummary: () =>
    ipcRenderer.invoke("get-sales-summary"),

  getTopProducts: () =>
    ipcRenderer.invoke("get-top-products"),

  addTransaction: (payload) =>
    ipcRenderer.invoke("add-transaction", payload)

  
});