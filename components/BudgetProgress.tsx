
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, commonStyles } from '../styles/commonStyles';
import { Budget } from '../types';

interface BudgetProgressProps {
  budget: Budget;
}

export default function BudgetProgress({ budget }: BudgetProgressProps) {
  const percentage = Math.min((budget.spent / budget.amount) * 100, 100);
  const remaining = Math.max(budget.amount - budget.spent, 0);
  
  const getProgressColor = () => {
    if (percentage >= 90) return colors.danger;
    if (percentage >= 75) return colors.warning;
    return colors.success;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.category}>{budget.category}</Text>
        <Text style={styles.amount}>
          ${budget.spent.toFixed(0)} / ${budget.amount.toFixed(0)}
        </Text>
      </View>
      
      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <View 
            style={[
              styles.progressFill,
              { 
                width: `${percentage}%`,
                backgroundColor: getProgressColor()
              }
            ]} 
          />
        </View>
        <Text style={styles.percentage}>{percentage.toFixed(0)}%</Text>
      </View>
      
      <Text style={styles.remaining}>
        ${remaining.toFixed(0)} remaining this {budget.period}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...commonStyles.smallCard,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  category: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  amount: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressBackground: {
    flex: 1,
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  percentage: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    minWidth: 35,
    textAlign: 'right',
  },
  remaining: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
