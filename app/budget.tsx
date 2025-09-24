
import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { commonStyles, colors } from '../styles/commonStyles';
import { useStorage } from '../hooks/useStorage';
import SimpleBottomSheet from '../components/BottomSheet';
import DoughnutChart from '../components/DoughnutChart';
import { EXPENSE_CATEGORIES } from '../types';

export default function BudgetScreen() {
  const { data, addBudget } = useStorage();
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [newBudget, setNewBudget] = useState({
    category: '',
    amount: '',
    period: 'monthly' as 'monthly' | 'weekly' | 'yearly',
  });

  const budgetData = useMemo(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return data.budgets.map(budget => {
      // Calculate spent amount for this budget category
      const spent = data.transactions
        .filter(t => {
          const transactionDate = new Date(t.date);
          return t.type === 'expense' && 
                 t.category === budget.category &&
                 transactionDate.getMonth() === currentMonth &&
                 transactionDate.getFullYear() === currentYear;
        })
        .reduce((sum, t) => sum + t.amount, 0);

      const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
      const remaining = Math.max(0, budget.amount - spent);
      
      return {
        ...budget,
        spent,
        percentage,
        remaining,
        isOverBudget: spent > budget.amount,
      };
    });
  }, [data]);

  const totalBudget = budgetData.reduce((sum, budget) => sum + budget.amount, 0);
  const totalSpent = budgetData.reduce((sum, budget) => sum + budget.spent, 0);

  const chartData = budgetData.map(budget => {
    const category = EXPENSE_CATEGORIES.find(cat => cat.name === budget.category);
    return {
      name: budget.category,
      value: budget.spent,
      color: category?.color || colors.textSecondary,
    };
  });

  const handleAddBudget = async () => {
    if (!newBudget.category || !newBudget.amount) {
      console.log('Please fill all fields');
      return;
    }

    const amount = parseFloat(newBudget.amount);
    if (isNaN(amount) || amount <= 0) {
      console.log('Please enter a valid amount');
      return;
    }

    await addBudget({
      category: newBudget.category,
      amount,
      period: newBudget.period,
    });

    setNewBudget({ category: '', amount: '', period: 'monthly' });
    setShowAddSheet(false);
  };

  return (
    <SafeAreaView style={commonStyles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Budget</Text>
        <TouchableOpacity onPress={() => setShowAddSheet(true)} style={styles.addButton}>
          <Ionicons name="add" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Budget Overview */}
        <View style={styles.overviewCard}>
          <Text style={styles.overviewTitle}>Monthly Budget Overview</Text>
          <View style={styles.overviewStats}>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewAmount}>${totalBudget.toFixed(2)}</Text>
              <Text style={styles.overviewLabel}>Total Budget</Text>
            </View>
            <View style={styles.overviewStat}>
              <Text style={[styles.overviewAmount, { color: colors.danger }]}>
                ${totalSpent.toFixed(2)}
              </Text>
              <Text style={styles.overviewLabel}>Total Spent</Text>
            </View>
            <View style={styles.overviewStat}>
              <Text style={[styles.overviewAmount, { color: colors.success }]}>
                ${Math.max(0, totalBudget - totalSpent).toFixed(2)}
              </Text>
              <Text style={styles.overviewLabel}>Remaining</Text>
            </View>
          </View>
        </View>

        {/* Budget Chart */}
        {chartData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.cardTitle}>Spending by Category</Text>
            <DoughnutChart
              data={chartData}
              size={200}
              centerText={`${totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(0) : 0}%`}
              centerSubtext="of budget used"
            />
          </View>
        )}

        {/* Budget Items */}
        <View style={styles.budgetList}>
          <Text style={styles.cardTitle}>Budget Categories</Text>
          
          {budgetData.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="pie-chart-outline" size={64} color={colors.textSecondary} />
              <Text style={styles.emptyStateText}>No budgets set</Text>
              <Text style={styles.emptyStateSubtext}>Create your first budget to start tracking</Text>
            </View>
          ) : (
            budgetData.map((budget) => {
              const category = EXPENSE_CATEGORIES.find(cat => cat.name === budget.category);
              return (
                <View key={budget.id} style={styles.budgetItem}>
                  <View style={styles.budgetHeader}>
                    <View style={styles.budgetInfo}>
                      <Ionicons
                        name={category?.icon as any || 'help-circle'}
                        size={24}
                        color={category?.color || colors.textSecondary}
                      />
                      <View style={styles.budgetDetails}>
                        <Text style={styles.budgetCategory}>{budget.category}</Text>
                        <Text style={styles.budgetPeriod}>{budget.period}</Text>
                      </View>
                    </View>
                    <View style={styles.budgetAmounts}>
                      <Text style={[
                        styles.budgetSpent,
                        { color: budget.isOverBudget ? colors.danger : colors.text }
                      ]}>
                        ${budget.spent.toFixed(2)}
                      </Text>
                      <Text style={styles.budgetTotal}>/ ${budget.amount.toFixed(2)}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.min(100, budget.percentage)}%`,
                          backgroundColor: budget.isOverBudget ? colors.danger : colors.primary,
                        }
                      ]}
                    />
                  </View>
                  
                  <View style={styles.budgetFooter}>
                    <Text style={[
                      styles.budgetRemaining,
                      { color: budget.isOverBudget ? colors.danger : colors.success }
                    ]}>
                      {budget.isOverBudget 
                        ? `Over budget by $${(budget.spent - budget.amount).toFixed(2)}`
                        : `$${budget.remaining.toFixed(2)} remaining`
                      }
                    </Text>
                    <Text style={styles.budgetPercentage}>
                      {budget.percentage.toFixed(0)}%
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Budget Sheet */}
      <SimpleBottomSheet isVisible={showAddSheet} onClose={() => setShowAddSheet(false)}>
        <View style={styles.sheetContent}>
          <Text style={styles.sheetTitle}>Add Budget</Text>
          
          {/* Category Selection */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {EXPENSE_CATEGORIES.map((category) => (
                <TouchableOpacity
                  key={category.name}
                  style={[
                    styles.categoryButton,
                    newBudget.category === category.name && styles.categoryButtonActive,
                    { borderColor: category.color }
                  ]}
                  onPress={() => setNewBudget(prev => ({ ...prev, category: category.name }))}
                >
                  <Ionicons
                    name={category.icon as any}
                    size={20}
                    color={newBudget.category === category.name ? colors.backgroundAlt : category.color}
                  />
                  <Text style={[
                    styles.categoryButtonText,
                    newBudget.category === category.name && styles.categoryButtonTextActive
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Amount Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Budget Amount</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              value={newBudget.amount}
              onChangeText={(text) => setNewBudget(prev => ({ ...prev, amount: text }))}
              keyboardType="numeric"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {/* Period Selection */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Period</Text>
            <View style={styles.periodSelector}>
              {(['weekly', 'monthly', 'yearly'] as const).map((period) => (
                <TouchableOpacity
                  key={period}
                  style={[
                    styles.periodButton,
                    newBudget.period === period && styles.periodButtonActive
                  ]}
                  onPress={() => setNewBudget(prev => ({ ...prev, period }))}
                >
                  <Text style={[
                    styles.periodButtonText,
                    newBudget.period === period && styles.periodButtonTextActive
                  ]}>
                    {period.charAt(0).toUpperCase() + period.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.addBudgetButton} onPress={handleAddBudget}>
            <Text style={styles.addBudgetButtonText}>Add Budget</Text>
          </TouchableOpacity>
        </View>
      </SimpleBottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  addButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  overviewCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    boxShadow: `0px 2px 8px ${colors.shadow}`,
    elevation: 2,
  },
  overviewTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  overviewStat: {
    alignItems: 'center',
  },
  overviewAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  overviewLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  chartCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    boxShadow: `0px 2px 8px ${colors.shadow}`,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  budgetList: {
    marginBottom: 20,
  },
  budgetItem: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    boxShadow: `0px 2px 8px ${colors.shadow}`,
    elevation: 2,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  budgetInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetDetails: {
    marginLeft: 12,
  },
  budgetCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  budgetPeriod: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  budgetAmounts: {
    alignItems: 'flex-end',
  },
  budgetSpent: {
    fontSize: 18,
    fontWeight: '700',
  },
  budgetTotal: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.background,
    borderRadius: 4,
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  budgetFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetRemaining: {
    fontSize: 14,
    fontWeight: '500',
  },
  budgetPercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginTop: 20,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  sheetContent: {
    padding: 20,
  },
  sheetTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  categoryScroll: {
    marginTop: 8,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    marginRight: 12,
    backgroundColor: colors.backgroundAlt,
  },
  categoryButtonActive: {
    backgroundColor: colors.primary,
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginLeft: 8,
  },
  categoryButtonTextActive: {
    color: colors.backgroundAlt,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: colors.primary,
  },
  periodButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  periodButtonTextActive: {
    color: colors.backgroundAlt,
  },
  addBudgetButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  addBudgetButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.backgroundAlt,
  },
});
