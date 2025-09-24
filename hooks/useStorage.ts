
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';
import { FinancialData, Transaction, Budget, SavingsGoal, Debt } from '../types';

const STORAGE_KEY = 'expense_tracker_data';

const defaultData: FinancialData = {
  transactions: [],
  budgets: [],
  savingsGoals: [],
  debts: [],
  lastSyncDate: new Date().toISOString(),
};

export const useStorage = () => {
  const [data, setData] = useState<FinancialData>(defaultData);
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
      console.log('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveData = async (newData: FinancialData) => {
    try {
      const dataToSave = {
        ...newData,
        lastSyncDate: new Date().toISOString(),
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      setData(dataToSave);
      console.log('Data saved successfully');
    } catch (error) {
      console.log('Error saving data:', error);
    }
  };

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const newData = {
      ...data,
      transactions: [...data.transactions, newTransaction],
    };

    await saveData(newData);
  };

  const addBudget = async (budget: Omit<Budget, 'id' | 'createdAt' | 'spent'>) => {
    const newBudget: Budget = {
      ...budget,
      id: Date.now().toString(),
      spent: 0,
      createdAt: new Date().toISOString(),
    };

    const newData = {
      ...data,
      budgets: [...data.budgets, newBudget],
    };

    await saveData(newData);
  };

  const addSavingsGoal = async (goal: Omit<SavingsGoal, 'id' | 'createdAt'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const newData = {
      ...data,
      savingsGoals: [...data.savingsGoals, newGoal],
    };

    await saveData(newData);
  };

  const addDebt = async (debt: Omit<Debt, 'id' | 'createdAt'>) => {
    const newDebt: Debt = {
      ...debt,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const newData = {
      ...data,
      debts: [...data.debts, newDebt],
    };

    await saveData(newData);
  };

  const deleteTransaction = async (id: string) => {
    const newData = {
      ...data,
      transactions: data.transactions.filter(t => t.id !== id),
    };
    await saveData(newData);
  };

  const clearAllData = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setData(defaultData);
      console.log('All data cleared');
    } catch (error) {
      console.log('Error clearing data:', error);
    }
  };

  return {
    data,
    loading,
    addTransaction,
    addBudget,
    addSavingsGoal,
    addDebt,
    deleteTransaction,
    clearAllData,
    saveData,
  };
};
