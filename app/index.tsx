
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, commonStyles } from '../styles/commonStyles';
import { useFinancialData } from '../hooks/useFinancialData';
import StatCard from '../components/StatCard';
import TransactionItem from '../components/TransactionItem';
import DoughnutChart from '../components/DoughnutChart';
import Icon from '../components/Icon';
import SimpleBottomSheet from '../components/BottomSheet';

export default function HomeScreen() {
  const router = useRouter();
  const { data, getTotalIncome, getTotalExpenses, getBalance, getTotalSavings, getTotalDebt } = useFinancialData();
  const [showAddSheet, setShowAddSheet] = useState(false);

  const recentTransactions = data.transactions
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const expensesByCategory = data.transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, transaction) => {
      const existing = acc.find(item => item.name === transaction.category);
      if (existing) {
        existing.value += transaction.amount;
      } else {
        acc.push({
          name: transaction.category,
          value: transaction.amount,
          color: `hsl(${Math.random() * 360}, 70%, 50%)`,
        });
      }
      return acc;
    }, [] as { name: string; value: number; color: string }[]);

  const balance = getBalance();
  const totalIncome = getTotalIncome();
  const totalExpenses = getTotalExpenses();
  const totalSavings = getTotalSavings();
  const totalDebt = getTotalDebt();

  return (
    <SafeAreaView style={commonStyles.container}>
      <ScrollView style={commonStyles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={commonStyles.title}>Financial Overview</Text>
            <Text style={commonStyles.textSecondary}>
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => router.push('/profile')}
          >
            <Icon name="person-circle" size={32} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Balance Card */}
        <View style={[commonStyles.card, styles.balanceCard]}>
          <Text style={styles.balanceLabel}>Current Balance</Text>
          <Text style={[styles.balanceAmount, { color: balance >= 0 ? colors.success : colors.danger }]}>
            ${Math.abs(balance).toFixed(2)}
          </Text>
          {balance < 0 && <Text style={styles.negativeBalance}>Negative Balance</Text>}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Income"
            value={`$${totalIncome.toFixed(0)}`}
            icon="trending-up"
            color={colors.success}
            onPress={() => router.push('/transactions')}
          />
          <StatCard
            title="Expenses"
            value={`$${totalExpenses.toFixed(0)}`}
            icon="trending-down"
            color={colors.danger}
            onPress={() => router.push('/transactions')}
          />
        </View>

        <View style={styles.statsGrid}>
          <StatCard
            title="Savings"
            value={`$${totalSavings.toFixed(0)}`}
            icon="wallet"
            color={colors.primary}
            onPress={() => router.push('/savings')}
          />
          <StatCard
            title="Debt"
            value={`$${totalDebt.toFixed(0)}`}
            icon="card"
            color={colors.warning}
            onPress={() => router.push('/debt')}
          />
        </View>

        {/* Spending Chart */}
        {expensesByCategory.length > 0 && (
          <View style={commonStyles.card}>
            <Text style={commonStyles.subtitle}>Spending by Category</Text>
            <DoughnutChart
              data={expensesByCategory}
              size={180}
              centerText={`$${totalExpenses.toFixed(0)}`}
              centerSubtext="Total Spent"
            />
          </View>
        )}

        {/* Recent Transactions */}
        <View style={commonStyles.card}>
          <View style={styles.sectionHeader}>
            <Text style={commonStyles.subtitle}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => router.push('/transactions')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {recentTransactions.length > 0 ? (
            recentTransactions.map(transaction => (
              <TransactionItem
                key={transaction.id}
                transaction={transaction}
                onPress={() => router.push(`/transaction/${transaction.id}`)}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Icon name="receipt-outline" size={48} color={colors.textSecondary} />
              <Text style={styles.emptyText}>No transactions yet</Text>
              <Text style={styles.emptySubtext}>Add your first transaction to get started</Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => router.push('/budgets')}
          >
            <Icon name="pie-chart" size={24} color={colors.primary} />
            <Text style={styles.quickActionText}>Budgets</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => router.push('/analytics')}
          >
            <Icon name="bar-chart" size={24} color={colors.primary} />
            <Text style={styles.quickActionText}>Analytics</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => router.push('/education')}
          >
            <Icon name="school" size={24} color={colors.primary} />
            <Text style={styles.quickActionText}>Learn</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setShowAddSheet(true)}
      >
        <Icon name="add" size={28} color={colors.backgroundAlt} />
      </TouchableOpacity>

      {/* Add Transaction Bottom Sheet */}
      <SimpleBottomSheet
        isVisible={showAddSheet}
        onClose={() => setShowAddSheet(false)}
      >
        <View style={styles.addSheetContent}>
          <Text style={commonStyles.subtitle}>Add New</Text>
          
          <TouchableOpacity 
            style={styles.addOption}
            onPress={() => {
              setShowAddSheet(false);
              router.push('/add-transaction?type=expense');
            }}
          >
            <Icon name="remove-circle" size={24} color={colors.danger} />
            <Text style={styles.addOptionText}>Add Expense</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.addOption}
            onPress={() => {
              setShowAddSheet(false);
              router.push('/add-transaction?type=income');
            }}
          >
            <Icon name="add-circle" size={24} color={colors.success} />
            <Text style={styles.addOptionText}>Add Income</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.addOption}
            onPress={() => {
              setShowAddSheet(false);
              router.push('/add-budget');
            }}
          >
            <Icon name="pie-chart" size={24} color={colors.primary} />
            <Text style={styles.addOptionText}>Add Budget</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.addOption}
            onPress={() => {
              setShowAddSheet(false);
              router.push('/add-savings');
            }}
          >
            <Icon name="wallet" size={24} color={colors.primary} />
            <Text style={styles.addOptionText}>Add Savings Goal</Text>
          </TouchableOpacity>
        </View>
      </SimpleBottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  profileButton: {
    padding: 4,
  },
  balanceCard: {
    alignItems: 'center',
    marginBottom: 24,
  },
  balanceLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: '800',
  },
  negativeBalance: {
    fontSize: 14,
    color: colors.danger,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 24,
  },
  quickActionButton: {
    alignItems: 'center',
    padding: 16,
  },
  quickActionText: {
    fontSize: 12,
    color: colors.text,
    marginTop: 8,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 4px 12px ${colors.shadow}`,
    elevation: 8,
  },
  addSheetContent: {
    padding: 20,
  },
  addOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginVertical: 4,
  },
  addOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 16,
  },
});
