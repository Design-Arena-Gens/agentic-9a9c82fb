'use client'

import { useState, useEffect } from 'react'
import styles from './page.module.css'

interface Expense {
  id: string
  description: string
  amount: number
  category: string
  date: string
}

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Other']

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    const saved = localStorage.getItem('expenses')
    if (saved) {
      setExpenses(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses))
  }, [expenses])

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault()
    if (!description || !amount) return

    const newExpense: Expense = {
      id: Date.now().toString(),
      description,
      amount: parseFloat(amount),
      category,
      date: new Date().toISOString()
    }

    setExpenses([newExpense, ...expenses])
    setDescription('')
    setAmount('')
  }

  const deleteExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id))
  }

  const filteredExpenses = filter === 'All'
    ? expenses
    : expenses.filter(e => e.category === filter)

  const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0)

  const categoryTotals = CATEGORIES.map(cat => ({
    category: cat,
    total: expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0)
  })).filter(c => c.total > 0)

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Expense Tracker</h1>
        <div className={styles.total}>
          <span className={styles.totalLabel}>Total</span>
          <span className={styles.totalAmount}>${total.toFixed(2)}</span>
        </div>
      </header>

      <div className={styles.grid}>
        <div className={styles.card}>
          <h2>Add Expense</h2>
          <form onSubmit={addExpense} className={styles.form}>
            <input
              type="text"
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={styles.input}
              required
            />
            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              step="0.01"
              className={styles.input}
              required
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={styles.select}
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <button type="submit" className={styles.button}>Add Expense</button>
          </form>
        </div>

        {categoryTotals.length > 0 && (
          <div className={styles.card}>
            <h2>By Category</h2>
            <div className={styles.categoryGrid}>
              {categoryTotals.map(({ category, total }) => (
                <div key={category} className={styles.categoryItem}>
                  <span className={styles.categoryName}>{category}</span>
                  <span className={styles.categoryAmount}>${total.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={styles.card}>
        <div className={styles.filterBar}>
          <h2>Expenses</h2>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={styles.select}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {filteredExpenses.length === 0 ? (
          <p className={styles.empty}>No expenses yet. Add one above!</p>
        ) : (
          <div className={styles.expenseList}>
            {filteredExpenses.map(expense => (
              <div key={expense.id} className={styles.expenseItem}>
                <div className={styles.expenseInfo}>
                  <div className={styles.expenseHeader}>
                    <span className={styles.expenseDescription}>{expense.description}</span>
                    <span className={styles.expenseCategory}>{expense.category}</span>
                  </div>
                  <span className={styles.expenseDate}>
                    {new Date(expense.date).toLocaleDateString()}
                  </span>
                </div>
                <div className={styles.expenseRight}>
                  <span className={styles.expenseAmount}>${expense.amount.toFixed(2)}</span>
                  <button
                    onClick={() => deleteExpense(expense.id)}
                    className={styles.deleteButton}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
