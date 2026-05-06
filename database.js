const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const dbPath = path.join(
  __dirname,
  "../../database/kasir.db"
);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.log("Database error:", err.message);
  } else {
    console.log("Connected to SQLite database 🔥");
  }
});

function getDashboardStats() {
  return new Promise((resolve, reject) => {
    db.get(
      `
      SELECT
        (SELECT COUNT(*) FROM products) AS total_produk,

        (SELECT IFNULL(SUM(stok), 0)
         FROM products) AS total_stok,

        (SELECT COUNT(*)
         FROM products
         WHERE stok <= 5) AS hampir_habis,

        (
          SELECT IFNULL(SUM(total_bayar), 0)
          FROM transactions
          WHERE date(tanggal) = date('now')
        ) AS penjualan_hari_ini
      `,
      [],
      (err, row) => {
        if (err) {
          console.log("DASHBOARD ERROR:", err.message);
          reject(err);
        } else {
          console.log("Dashboard Stats:", row);
          resolve(row);
        }
      }
    );
  });
}

/*
========================================
GET PRODUCTS
========================================
*/

function getProducts() {
  return new Promise((resolve, reject) => {
    db.all(
      `
      SELECT
        id,
        kode_barang,
        nama_barang,
        stok,
        harga_jual
      FROM products
      ORDER BY id DESC
      `,
      [],
      (err, rows) => {
        if (err) {
          console.log("GET PRODUCTS ERROR:", err.message);
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}

function addProduct(product) {
  return new Promise((resolve, reject) => {
    db.run(
      `
      INSERT INTO products
      (
        kode_barang,
        nama_barang,
        stok,
        harga_jual
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        product.kode_barang,
        product.nama_barang,
        product.stok,
        product.harga_jual
      ],
      function (err) {
        if (err) {
          console.log("ADD PRODUCT ERROR:", err.message);
          reject(err);
        } else {
          resolve({
            id: this.lastID,
            message: "Produk berhasil ditambahkan 🔥"
          });
        }
      }
    );
  });
}

function updateProduct(product) {
  return new Promise((resolve, reject) => {
    db.run(
      `
      UPDATE products
      SET
        kode_barang = ?,
        nama_barang = ?,
        stok = ?,
        harga_jual = ?
      WHERE id = ?
      `,
      [
        product.kode_barang,
        product.nama_barang,
        product.stok,
        product.harga_jual,
        product.id
      ],
      function (err) {
        if (err) reject(err);
        else resolve({
          message: "Produk berhasil diupdate"
        });
      }
    );
  });
}

function deleteProduct(id) {
  return new Promise((resolve, reject) => {
    db.run(
      `
      DELETE FROM products
      WHERE id = ?
      `,
      [id],
      function (err) {
        if (err) {
          console.log("DELETE PRODUCT ERROR:", err.message);
          reject(err);
        } else {
          resolve({
            message: "Produk berhasil dihapus 🔥"
          });
        }
      }
    );
  });
}
/*
========================================
GET TRANSACTIONS (HISTORY)
========================================
*/

function getTransactions() {
  return new Promise((resolve, reject) => {
    db.all(
      `
      SELECT
        *
      FROM transactions
      ORDER BY id DESC
      `,
      [],
      (err, rows) => {
        if (err) {
          console.log("GET TRANSACTIONS ERROR:", err.message);
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}

function getTransactionDetails(id) {
  return new Promise((resolve, reject) => {
    db.all(
      `
      SELECT
        td.id,
        td.qty,
        td.harga_satuan,
        td.subtotal,
        p.nama_barang
      FROM transaction_details td
      JOIN products p
        ON td.id_product = p.id
      WHERE td.id_transaction = ?
      ORDER BY td.id DESC
      `,
      [id],
      (err, rows) => {
        if (err) {
          console.log("DETAIL ERROR:", err.message);
          reject(err);
        } else {
          console.log("DETAIL TRANSACTION:", rows);
          resolve(rows);
        }
      }
    );
  });
}

function getSalesSummary() {
  return new Promise((resolve, reject) => {
    db.all(
      `
      SELECT
        date(tanggal) AS tanggal,
        SUM(total_harga) AS total
      FROM transactions
      GROUP BY date(tanggal)
      ORDER BY date(tanggal) ASC
      `,
      [],
      (err, rows) => {
        if (err) {
          console.log("SALES SUMMARY ERROR:", err.message);
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}

function getTopProducts() {
  return new Promise((resolve, reject) => {
    db.all(
      `
      SELECT
        p.nama_barang,
        SUM(td.qty) AS total_qty
      FROM transaction_details td
      JOIN products p
        ON td.id_product = p.id
      GROUP BY td.id_product
      ORDER BY total_qty DESC
      LIMIT 5
      `,
      [],
      (err, rows) => {
        if (err) {
          console.log("TOP PRODUCTS ERROR:", err.message);
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}
/*
========================================
ADD TRANSACTION
SAVE HISTORY
SAVE DETAIL
REDUCE STOCK
========================================
*/

function addTransaction(payload) {
  return new Promise((resolve, reject) => {
    const {
      cart,
      total_harga,
      total_diskon,
      total_bayar,
      bayar,
      kembalian,
      metode_pembayaran
    } = payload;

    const no_invoice = `INV-${Date.now()}`;
    const tanggal = new Date().toISOString();

    db.serialize(() => {
      db.run("BEGIN TRANSACTION");

      /*
      ========================================
      INSERT INTO transactions
      ========================================
      */

      db.run(
        `
        INSERT INTO transactions (
          no_invoice,
          tanggal,
          total_harga,
          total_diskon,
          total_bayar,
          bayar,
          kembalian,
          metode_pembayaran
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          no_invoice,
          tanggal,
          total_harga,
          total_diskon,
          total_bayar,
          bayar,
          kembalian,
          metode_pembayaran
        ],
        function (err) {
          if (err) {
            console.log("TRANSACTION ERROR:", err.message);
            db.run("ROLLBACK");
            reject(err);
            return;
          }

          const transactionId = this.lastID;
          let hasError = false;

          /*
          ========================================
          INSERT DETAIL + UPDATE STOCK
          ========================================
          */

          cart.forEach((item) => {
            // simpan detail transaksi
            db.run(
              `
              INSERT INTO transaction_details (
                id_transaction,
                id_product,
                qty,
                harga_satuan,
                diskon,
                subtotal
              )
              VALUES (?, ?, ?, ?, ?, ?)
              `,
              [
                transactionId,
                item.id,
                item.qty,
                item.harga_jual,
                0,
                item.qty * item.harga_jual
              ],
              (err) => {
                if (err) {
                  hasError = true;
                  console.log(
                    "DETAIL TRANSACTION ERROR:",
                    err.message
                  );
                }
              }
            );

            // kurangi stok barang
            db.run(
              `
              UPDATE products
              SET stok = stok - ?
              WHERE id = ?
              `,
              [
                item.qty,
                item.id
              ],
              (err) => {
                if (err) {
                  hasError = true;
                  console.log(
                    "UPDATE STOCK ERROR:",
                    err.message
                  );
                }
              }
            );
          });

          /*
          ========================================
          COMMIT / ROLLBACK
          ========================================
          */

          setTimeout(() => {
            if (hasError) {
              db.run("ROLLBACK");
              reject(
                new Error(
                  "Gagal menyimpan transaksi"
                )
              );
            } else {
              db.run("COMMIT");

              resolve({
                success: true,
                no_invoice,
                message: "Transaksi berhasil 🔥"
              });
            }
          }, 300);
        }
      );
    });
  });
}

/*
========================================
EXPORT MODULE
========================================
*/

module.exports = {
  getProducts,
  addProduct,
  deleteProduct,
  updateProduct,
  getTransactions,
  addTransaction,
  getDashboardStats,
  getSalesSummary,
  getTopProducts,
  getTransactionDetails
};