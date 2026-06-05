const sqlite = require('node:sqlite');
const db = new sqlite.DatabaseSync(':memory:');
db.exec('CREATE TABLE test (id INTEGER PRIMARY KEY, val TEXT)');
db.exec("INSERT INTO test VALUES (1, 'hello')");
const rows = db.prepare('SELECT * FROM test').all();
console.log(JSON.stringify(rows));
