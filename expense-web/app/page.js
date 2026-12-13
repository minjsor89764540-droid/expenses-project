
"use client";

import { useEffect, useState } from "react";

const API = "http://localhost:4000/expenses";

const categories = [
  { value: "all", label: "Бүгд" },
  { value: "food", label: "Хоол" },
  { value: "transport", label: "Унаа" },
  { value: "fun", label: "Зугаа" },
  { value: "school", label: "Сургууль" },
];

export default function Home() {
  const [expenses, setExpenses] = useState([]);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("food");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  
  const getExpenses = async () => {
    try {
      const response = await fetch(API);
      const data = await response.json();

      if (!response.ok) {
        throw new Error("Зардал татахад алдаа гарлаа");
      }

      setExpenses(data);
    } catch (err) {
      setError("Server-тэй холбогдож чадсангүй");
    }
  };

  useEffect(() => {
    getExpenses();
  }, []);


  const addExpense = async () => {
    setError("");

    if (!name.trim()) {
      setError("Юунд зарцуулснаа бичнэ үү");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setError("Дүнгээ бичнэ үү");
      return;
    }

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          amount: Number(amount),
          category,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message || data.error || "Зардал нэмэхэд алдаа гарлаа"
        );
        return;
      }

      setName("");
      setAmount("");
      setCategory("food");

      await getExpenses();
    } catch (err) {
      setError("Server-тэй холбогдож чадсангүй");
    }
  };


  const deleteExpense = async (id) => {
    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Устгахад алдаа гарлаа");
        return;
      }

      await getExpenses();
    } catch (err) {
      setError("Server-тэй холбогдож чадсангүй");
    }
  };

  
  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  
  const filteredExpenses =
    filter === "all"
      ? expenses
      : expenses.filter((expense) => expense.category === filter);

  return (
    <main className="min-h-screen bg-gray-100 p-4 sm:p-8 text-gray-900">
      <div className="max-w-2xl mx-auto">

      
        <h1 className="text-3xl font-bold mb-6">
          💰 Зардлын дэвтэр
        </h1>

        
        <div className="bg-blue-600 text-white p-6 rounded-2xl mb-6 shadow">
          <p className="text-sm opacity-80">Нийт зарлага</p>
          <h2 className="text-3xl font-bold mt-2">
            {total.toLocaleString()}₮
          </h2>
        </div>

        
        <div className="bg-white p-6 rounded-2xl shadow space-y-4">
          <h2 className="text-xl font-bold">
            ➕ Шинэ зардал нэмэх
          </h2>

          <input
            type="text"
            placeholder="Юунд зарцуулсан бэ?"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-lg outline-none focus:border-blue-500"
          />

          <input
            type="number"
            placeholder="Мөнгөн дүн"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-lg outline-none focus:border-blue-500"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-lg"
          >
            <option value="food">Хоол</option>
            <option value="transport">Унаа</option>
            <option value="fun">Зугаа</option>
            <option value="school">Сургууль</option>
          </select>

          <button
            onClick={addExpense}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold transition"
          >
            Зардал нэмэх
          </button>

          {error && (
            <p className="text-red-500 text-sm">
              {error}
            </p>
          )}
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">
            📋 Миний зардлууд
          </h2>

          <div className="flex flex-wrap gap-2 mb-5">
            {categories.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  filter === item.value
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 border"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

        
          <div className="space-y-3">
            {filteredExpenses.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                Зардал олдсонгүй.
              </p>
            ) : (
              filteredExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold">
                      {expense.name}
                    </p>

                    <p className="text-sm text-gray-500">
                      {categories.find(
                        (item) => item.value === expense.category
                      )?.label || expense.category}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold">
                      {Number(expense.amount).toLocaleString()}₮
                    </span>

                    <button
                      onClick={() => deleteExpense(expense.id)}
                      className="text-red-500 hover:bg-red-50 rounded-lg px-3 py-2"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}