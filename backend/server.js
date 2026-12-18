const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

// DB
const db = require("./db");

// Reactからのアクセスを許可
app.use(
    cors({
        origin: "http://localhost:5173",
    })
);

// 取得許可テーブル
const tables = {
  users: {
    tableName: "users",
    columns: ["name", "age", "department_id"],
    fields: {
      name: "name",
      age: "age",
      departmentId: "department_id"
    }
  },
  departments: {
    tableName: "departments",
    columns: ["name"],
    fields: {
      name: "name"
    }
  }
};

app.get("/api/:table", async (req, res) => {
  const config = tables[req.params.table];

  if (!config) {
    return res.status(404).json({
      message: "Table not found"
    });
  }

  const [rows] = await db.execute(
    `SELECT * FROM ${config.tableName}`
  );

  res.json(rows);
});

// DB登録
app.use(express.json());
app.post("/api/:table", async (req, res) => {
  const config = tables[req.params.table];

  if (!config) {
    return res.status(404).json({
      message: "Table not found"
    });
  }

  try {
    // リクエストに含まれ、許可された項目だけを抽出
    const entries = Object.entries(config.fields)
      .filter(([key]) =>
        Object.hasOwn(req.body, key)
      )
      .map(([key, column]) => ({
        column,
        value: req.body[key]
      }));

    if (entries.length === 0) {
      return res.status(400).json({
        message: "登録するデータがありません"
      });
    }

    const columns = entries.map(({ column }) => `\`${column}\``);
    const placeholders = entries.map(() => "?").join(", ");
    const values = entries.map(({ value }) => value);

    const sql = `
      INSERT INTO \`${config.tableName}\`
      (${columns.join(", ")})
      VALUES (${placeholders})
    `;

    const [result] = await db.execute(sql, values);

    res.status(201).json({
      id: result.insertId,
      message: "登録しました"
    });

  } catch (error) {
    console.error("登録エラー:", error);

    res.status(500).json({
      message: "登録に失敗しました"
    });
  }
});




app.listen(PORT, () => {
    console.log(`Server Start : http://localhost:${PORT}`);
});