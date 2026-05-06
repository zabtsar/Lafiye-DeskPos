const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const db = require("./database");

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

const isDev = !app.isPackaged;

if (isDev) {
  win.loadURL("http://localhost:5173");
} else {
  win.loadFile(
    path.join(__dirname, "dist/index.html")
  );
}}

/*
========================================
IPC HANDLERS
========================================
*/
ipcMain.handle("get-dashboard-stats", async () => {
  return await db.getDashboardStats();
});

ipcMain.handle("get-products", async () => {
  return await db.getProducts();
});

ipcMain.handle("add-product", async (event, product) => {
  return await db.addProduct(product);
});

ipcMain.handle("delete-product", async (event, id) => {
  return await db.deleteProduct(id);
});

ipcMain.handle("update-product", async (event, product) => {
  return await db.updateProduct(product);
});

ipcMain.handle("get-transactions", async () => {
  return await db.getTransactions();
});

ipcMain.handle("get-transaction-details", async (event, id) => {
  return await db.getTransactionDetails(id);
});

ipcMain.handle("add-transaction", async (event, payload) => {
  return await db.addTransaction(payload);
});

ipcMain.handle("get-sales-summary", async () => {
  return await db.getSalesSummary();
});

ipcMain.handle("get-top-products", async () => {
  return await db.getTopProducts();
});

app.whenReady().then(() => {
  createWindow();
});