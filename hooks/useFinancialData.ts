
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FinancialData, Transaction, Budget, SavingsGoal, Debt } from '../types';

const STORAGE_KEY = 'financial_data';

const initialData: FinancialData = {
  transactions: [],
  budgets: [],
  savingsGoals: [],
  debts: [],
  lastSyncDate: new Date().toISOString(),
};

export const useFinancialData = () => {
  const [data, setData] = useState<FinancialData>(initialData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const storedData = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedData) {
        setData(JSON.parse(storedData));
      }
    } catch (error) {
      console.log('Error loading financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveData = async (newData: FinancialData) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      setData(newData);
    } catch (error) {
      console.log('Error saving financial data:', error);
    }
  };

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const updatedData = {
      ...data,
      transactions: [...data.transactions, newTransaction],
      lastSyncDate: new Date().toISOString(),
    };

    await saveData(updatedData);
  };

  const addBudget = async (budget: Omit<Budget, 'id' | 'createdAt' | 'spent'>) => {
    const newBudget: Budget = {
      ...budget,
      id: Date.now().toString(),
      spent: 0,
      createdAt: new Date().toISOString(),
    };

    const updatedData = {
      ...data,
      budgets: [...data.budgets, newBudget],
      lastSyncDate: new Date().toISOString(),
    };

    await saveData(updatedData);
  };

  const addSavingsGoal = async (goal: Omit<SavingsGoal, 'id' | 'createdAt'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const updatedData = {
      ...data,
      savingsGoals: [...data.savingsGoals, newGoal],
      lastSyncDate: new Date().toISOString(),
    };

    await saveData(updatedData);
  };

  const addDebt = async (debt: Omit<Debt, 'id' | 'createdAt'>) => {
    const newDebt: Debt = {
      ...debt,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const updatedData = {
      ...data,
      debts: [...data.debts, newDebt],
      lastSyncDate: new Date().toISOString(),
    };

    await saveData(updatedData);
  };

  const updateSavingsGoal = async (goalId: string, amount: number) => {
    const updatedGoals = data.savingsGoals.map(goal =>
      goal.id === goalId
        ? { ...goal, currentAmount: Math.min(goal.targetAmount, goal.currentAmount + amount) }
        : goal
    );

    const updatedData = {
      ...data,
      savingsGoals: updatedGoals,
      lastSyncDate: new Date().toISOString(),
    };

    await saveData(updatedData);
  };

  const deleteTransaction = async (transactionId: string) => {
    const updatedTransactions = data.transactions.filter(t => t.id !== transactionId);
    const updatedData = {
      ...data,
      transactions: updatedTransactions,
      lastSyncDate: new Date().toISOString(),
    };

    await saveData(updatedData);
  };

  const getTotalIncome = () => {
    return data.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const getTotalExpenses = () => {
    return data.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const getTotalSavings = () => {
    return data.savingsGoals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  };

  const getTotalDebt = () => {
    return data.debts.reduce((sum, debt) => sum + debt.amount, 0);
  };

  const getBalance = () => {
    return getTotalIncome() - getTotalExpenses();
  };

  return {
    data,
    loading,
    addTransaction,
    addBudget,
    addSavingsGoal,
    addDebt,
    updateSavingsGoal,
    deleteTransaction,
    getTotalIncome,
    getTotalExpenses,
    getTotalSavings,
    getTotalDebt,
    getBalance,
  };
};
