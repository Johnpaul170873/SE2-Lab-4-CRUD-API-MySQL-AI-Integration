import mysql from "mysql2/promise";

// Gamitin ang 'export' sa harap ng const
export const db = mysql.createPool({
  host: "localhost",
  user: "root",      // Palitan kung iba ang user mo
  password: "",      // Palitan kung may password ang MySQL mo
  database: "mood_tracker_db" // Siguraduhin na tama ang pangalan ng DB mo
});

console.log("Database pool created.");