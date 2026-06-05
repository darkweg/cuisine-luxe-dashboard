import mysql from "mysql2/promise";

const config = {
  host: "localhost",
  port: 3306,
  user: "root",
  password: "",
  multipleStatements: true,
};

async function tryConnect() {
  for (const pw of ["", "root", "password", "admin", "mysql", "P@ssw0rd", "1234", "test"]) {
    try {
      const conn = await mysql.createConnection({ ...config, password: pw });
      console.log(`Connected with password: "${pw}"`);
      await conn.end();
      return pw;
    } catch (e) {
      // try next
    }
  }
  console.log("Could not connect with any common password");
  return null;
}

const pw = await tryConnect();
console.log("Result:", pw);
