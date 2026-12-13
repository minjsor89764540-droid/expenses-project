
import express from "express";
import cors from "cors";
import fs from "node:fs/promises";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 4000;

// Бүх зардлыг авах
app.get("/expenses", async (req, res) => {
  try {
    const data = await fs.readFile("expenses.json", "utf-8");
    const expenses = JSON.parse(data);

    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: "Зардал татахад алдаа гарлаа" });
  }
});

// Шинэ зардал нэмэх
app.post("/expenses", async (req, res) => {
  try {
    const { name, amount, category } = req.body;

    if (!name || !amount || Number(amount) <= 0 || !category) {
      return res.status(400).json({
        message: "Нэр, дүн, ангиллаа зөв оруулна уу",
      });
    }

    const data = await fs.readFile("expenses.json", "utf-8");
    const expenses = JSON.parse(data);

    const newExpense = {
      id: Date.now(),
      name,
      amount: Number(amount),
      category,
    };

    expenses.push(newExpense);

    await fs.writeFile(
      "expenses.json",
      JSON.stringify(expenses, null, 2)
    );

    res.status(201).json(newExpense);
  } catch (error) {
    res.status(500).json({ message: "Зардал хадгалахад алдаа гарлаа" });
  }
});

// Зардал устгах
app.delete("/expenses/:id", async (req, res) => {
  try {
    const data = await fs.readFile("expenses.json", "utf-8");
    const expenses = JSON.parse(data);

    const id = Number(req.params.id);

    const updatedExpenses = expenses.filter(
      (expense) => expense.id !== id
    );

    if (updatedExpenses.length === expenses.length) {
      return res.status(404).json({
        message: "Зардал олдсонгүй",
      });
    }

    await fs.writeFile(
      "expenses.json",
      JSON.stringify(updatedExpenses, null, 2)
    );

    res.json({ message: "Зардал устгагдлаа" });
  } catch (error) {
    res.status(500).json({ message: "Устгахад алдаа гарлаа" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
