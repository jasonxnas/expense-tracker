
import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { commonStyles, colors } from '../styles/commonStyles';
import { useStorage } from '../hooks/useStorage';
import DoughnutChart from '../components/DoughnutChart';
import { EXPENSE_CATEGORIES } from '../types';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen() {
  const { data } = useStorage();
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'year'>('month');

  const chartData = useMemo(() => {
    const now = new Date();
    let startDate: Date;
    let labels: string[] = [];
    
    switch (timeframe) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        for (let i = 6; i >= 0; i--) {
          const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
          labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        }
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const weeksInMonth = Math.ceil(daysInMonth / 7);
        for (let i = 1; i <= weeksInMonth; i++) {
          labels.push(`Week ${i}`);
        }
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        labels = months;
        break;
    }

    const filteredTransactions = data.transactions.filter(t => 
      new Date(t.date) >= startDate && new Date(t.date) <= now
    );

    const incomeData: number[] = [];
    const expenseData: number[] = [];

    labels.forEach((_, index) => {
      let periodStart: Date;
      let periodEnd: Date;

      switch (timeframe) {
        case 'week':
          periodStart = new Date(now.getTime() - (6 - index) * 24 * 60 * 60 * 1000);
          periodEnd = new Date(periodStart.getTime() + 24 * 60 * 60 * 1000);
          break;
        case 'month':
          periodStart = new Date(startDate.getTime() + index * 7 * 24 * 60 * 60 * 1000);
          periodEnd = new Date(periodStart.getTime() + 7 * 24 * 60 * 60 * 1000);
          break;
        case 'year':
          periodStart = new Date(now.getFullYear(), index, 1);
          periodEnd = new Date(now.getFullYear(), index + 1, 1);
          break;
      }

      const periodTransactions = filteredTransactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate >= periodStart && transactionDate < periodEnd;
      });

      const income = periodTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const expenses = periodTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      incomeData.push(income);
      expenseData.push(expenses);
    });

    return { labels, incomeData, expenseData };
  }, [data.transactions, timeframe]);

  const categoryData = useMemo(() => {
    const now = new Date();
    let startDate: Date;
    
    switch (timeframe) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    const filteredExpenses = data.transactions.filter(t => 
      t.type === 'expense' && 
      new Date(t.date) >= startDate && 
      new Date(t.date) <= now
    );

    const categoryTotals = filteredExpenses.reduce((acc, transaction) => {
      acc[transaction.category] = (acc[transaction.category] || 0) + transaction.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoryTotals)
      .map(([category, amount]) => {
        const categoryInfo = EXPENSE_CATEGORIES.find(cat => cat.name === category);
        return {
          name: category,
          value: amount,
          color: categoryInfo?.color || colors.textSecondary,
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [data.transactions, timeframe]);

  const stats = useMemo(() => {
    const totalIncome = chartData.incomeData.reduce((sum, val) => sum + val, 0);
    const totalExpenses = chartData.expenseData.reduce((sum, val) => sum + val, 0);
    const netIncome = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

    return {
      totalIncome,
      totalExpenses,
      netIncome,
      savingsRate,
    };
  }, [chartData]);

  const chartConfig = {
    backgroundColor: colors.card,
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(31, 41, 55, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: colors.primary,
    },
  };

  return (
    <SafeAreaView style={commonStyles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Analytics</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Timeframe Selector */}
        <View style={styles.timeframeSelector}>
          {(['week', 'month', 'year'] as const).map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.timeframeButton,
                timeframe === period && styles.timeframeButtonActive
              ]}
              onPress={() => setTimeframe(period)}
            >
              <Text style={[
                styles.timeframeButtonText,
                timeframe === period && styles.timeframeButtonTextActive
              ]}>
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats Overview */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Income</Text>
            <Text style={[styles.statValue, { color: colors.success }]}>
              ${stats.totalIncome.toFixed(2)}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Expenses</Text>
            <Text style={[styles.statValue, { color: colors.danger }]}>
              ${stats.totalExpenses.toFixed(2)}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Net Income</Text>
            <Text style={[
              styles.statValue,
              { color: stats.netIncome >= 0 ? colors.success : colors.danger }
            ]}>
              ${Math.abs(stats.netIncome).toFixed(2)}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Savings Rate</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {stats.savingsRate.toFixed(1)}%
            </Text>
          </View>
        </View>

        {/* Income vs Expenses Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Income vs Expenses</Text>
          {chartData.labels.length > 0 && (
            <LineChart
              data={{
                labels: chartData.labels,
                datasets: [
                  {
                    data: chartData.incomeData,
                    color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
                    strokeWidth: 3,
                  },
                  {
                    data: chartData.expenseData,
                    color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
                    strokeWidth: 3,
                  },
                ],
                legend: ['Income', 'Expenses'],
              }}
              width={screenWidth - 60}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          )}
        </View>

        {/* Expense Categories */}
        {categoryData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Spending by Category</Text>
            <View style={styles.categoryChart}>
              <DoughnutChart
                data={categoryData}
                size={200}
                centerText={`$${stats.totalExpenses.toFixed(0)}`}
                centerSubtext="Total spent"
              />
              <View style={styles.categoryLegend}>
                {categoryData.slice(0, 5).map((item, index) => (
                  <View key={index} style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: item.color }]} />
                    <Text style={styles.legendText}>{item.name}</Text>
                    <Text style={styles.legendAmount}>${item.value.toFixed(0)}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Category Bar Chart */}
        {categoryData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Top Spending Categories</Text>
            <BarChart
              data={{
                labels: categoryData.slice(0, 5).map(item => 
                  item.name.length > 8 ? item.name.substring(0, 8) + '...' : item.name
                ),
                datasets: [{
                  data: categoryData.slice(0, 5).map(item => item.value),
                }],
              }}
              width={screenWidth - 60}
              height={220}
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
              }}
              style={styles.chart}
              showValuesOnTopOfBars
            />
          </View>
        )}

        {/* Financial Health Insights */}
        <View style={styles.insightsCard}>
          <Text style={styles.chartTitle}>Financial Insights</Text>
          <View style={styles.insights}>
            {stats.savingsRate > 20 && (
              <View style={styles.insight}>
                <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                <Text style={styles.insightText}>
                  Great job! You&apos;re saving {stats.savingsRate.toFixed(1)}% of your income.
                </Text>
              </View>
            )}
            {stats.savingsRate < 10 && stats.savingsRate > 0 && (
              <View style={styles.insight}>
                <Ionicons name="warning" size={20} color={colors.warning} />
                <Text style={styles.insightText}>
                  Consider increasing your savings rate. Aim for at least 20%.
                </Text>
              </View>
            )}
            {stats.netIncome < 0 && (
              <View style={styles.insight}>
                <Ionicons name="alert-circle" size={20} color={colors.danger} />
                <Text style={styles.insightText}>
                  You&apos;re spending more than you earn. Review your expenses.
                </Text>
              </View>
            )}
            {categoryData.length > 0 && categoryData[0].value > stats.totalExpenses * 0.4 && (
              <View style={styles.insight}>
                <Ionicons name="information-circle" size={20} color={colors.primary} />
                <Text style={styles.insightText}>
                  {categoryData[0].name} accounts for {((categoryData[0].value / stats.totalExpenses) * 100).toFixed(0)}% of your spending.
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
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
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  timeframeSelector: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  timeframeButtonActive: {
    backgroundColor: colors.primary,
  },
  timeframeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  timeframeButtonTextActive: {
    color: colors.backgroundAlt,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    width: '48%',
    marginBottom: 8,
    marginHorizontal: '1%',
    boxShadow: `0px 2px 8px ${colors.shadow}`,
    elevation: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  chartCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    boxShadow: `0px 2px 8px ${colors.shadow}`,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  categoryChart: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryLegend: {
    flex: 1,
    marginLeft: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  legendAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  insightsCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    boxShadow: `0px 2px 8px ${colors.shadow}`,
    elevation: 2,
  },
  insights: {
    gap: 12,
  },
  insight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    lineHeight: 20,
  },
});
