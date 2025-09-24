
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { commonStyles, colors } from '../styles/commonStyles';
import { useStorage } from '../hooks/useStorage';
import SimpleBottomSheet from '../components/BottomSheet';
import DoughnutChart from '../components/DoughnutChart';

export default function SavingsScreen() {
  const { data, addSavingsGoal } = useStorage();
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '',
    targetDate: '',
  });

  const totalSavings = data.savingsGoals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const totalTargets = data.savingsGoals.reduce((sum, goal) => sum + goal.targetAmount, 0);

  const chartData = data.savingsGoals.map((goal, index) => ({
    name: goal.name,
    value: goal.currentAmount,
    color: ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444'][index % 5],
  }));

  const handleAddGoal = async () => {
    if (!newGoal.name || !newGoal.targetAmount || !newGoal.currentAmount || !newGoal.targetDate) {
      console.log('Please fill all fields');
      return;
    }

    const targetAmount = parseFloat(newGoal.targetAmount);
    const currentAmount = parseFloat(newGoal.currentAmount);

    if (isNaN(targetAmount) || isNaN(currentAmount) || targetAmount <= 0 || currentAmount < 0) {
      console.log('Please enter valid amounts');
      return;
    }

    await addSavingsGoal({
      name: newGoal.name,
      targetAmount,
      currentAmount,
      targetDate: newGoal.targetDate,
    });

    setNewGoal({ name: '', targetAmount: '', currentAmount: '', targetDate: '' });
    setShowAddSheet(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getDaysRemaining = (targetDate: string) => {
    const today = new Date();
    const target = new Date(targetDate);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <SafeAreaView style={commonStyles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Savings Goals</Text>
        <TouchableOpacity onPress={() => setShowAddSheet(true)} style={styles.addButton}>
          <Ionicons name="add" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Savings Overview */}
        <View style={styles.overviewCard}>
          <Text style={styles.overviewTitle}>Savings Overview</Text>
          <View style={styles.overviewStats}>
            <View style={styles.overviewStat}>
              <Text style={[styles.overviewAmount, { color: colors.success }]}>
                ${totalSavings.toFixed(2)}
              </Text>
              <Text style={styles.overviewLabel}>Total Saved</Text>
            </View>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewAmount}>${totalTargets.toFixed(2)}</Text>
              <Text style={styles.overviewLabel}>Total Goals</Text>
            </View>
            <View style={styles.overviewStat}>
              <Text style={[styles.overviewAmount, { color: colors.primary }]}>
                {totalTargets > 0 ? ((totalSavings / totalTargets) * 100).toFixed(0) : 0}%
              </Text>
              <Text style={styles.overviewLabel}>Progress</Text>
            </View>
          </View>
        </View>

        {/* Savings Chart */}
        {chartData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.cardTitle}>Savings Distribution</Text>
            <DoughnutChart
              data={chartData}
              size={200}
              centerText={`$${totalSavings.toFixed(0)}`}
              centerSubtext="Total saved"
            />
          </View>
        )}

        {/* Savings Goals */}
        <View style={styles.goalsList}>
          <Text style={styles.cardTitle}>Your Goals</Text>
          
          {data.savingsGoals.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="wallet-outline" size={64} color={colors.textSecondary} />
              <Text style={styles.emptyStateText}>No savings goals yet</Text>
              <Text style={styles.emptyStateSubtext}>Create your first savings goal to start building wealth</Text>
            </View>
          ) : (
            data.savingsGoals.map((goal, index) => {
              const progress = (goal.currentAmount / goal.targetAmount) * 100;
              const daysRemaining = getDaysRemaining(goal.targetDate);
              const isCompleted = goal.currentAmount >= goal.targetAmount;
              const isOverdue = daysRemaining < 0 && !isCompleted;
              
              return (
                <View key={goal.id} style={styles.goalItem}>
                  <View style={styles.goalHeader}>
                    <View style={styles.goalInfo}>
                      <View style={[styles.goalIcon, { backgroundColor: chartData[index]?.color + '20' }]}>
                        <Ionicons
                          name={isCompleted ? "checkmark-circle" : "wallet"}
                          size={24}
                          color={isCompleted ? colors.success : chartData[index]?.color}
                        />
                      </View>
                      <View style={styles.goalDetails}>
                        <Text style={styles.goalName}>{goal.name}</Text>
                        <Text style={styles.goalDate}>
                          Target: {formatDate(goal.targetDate)}
                        </Text>
                        {daysRemaining >= 0 && !isCompleted && (
                          <Text style={[styles.goalDays, { color: daysRemaining <= 30 ? colors.warning : colors.textSecondary }]}>
                            {daysRemaining} days remaining
                          </Text>
                        )}
                        {isOverdue && (
                          <Text style={[styles.goalDays, { color: colors.danger }]}>
                            {Math.abs(daysRemaining)} days overdue
                          </Text>
                        )}
                        {isCompleted && (
                          <Text style={[styles.goalDays, { color: colors.success }]}>
                            Goal completed! 🎉
                          </Text>
                        )}
                      </View>
                    </View>
                    <View style={styles.goalAmounts}>
                      <Text style={styles.goalCurrent}>
                        ${goal.currentAmount.toFixed(2)}
                      </Text>
                      <Text style={styles.goalTarget}>
                        / ${goal.targetAmount.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.min(100, progress)}%`,
                          backgroundColor: isCompleted ? colors.success : chartData[index]?.color,
                        }
                      ]}
                    />
                  </View>
                  
                  <View style={styles.goalFooter}>
                    <Text style={styles.goalRemaining}>
                      ${Math.max(0, goal.targetAmount - goal.currentAmount).toFixed(2)} remaining
                    </Text>
                    <Text style={styles.goalPercentage}>
                      {progress.toFixed(0)}%
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Goal Sheet */}
      <SimpleBottomSheet isVisible={showAddSheet} onClose={() => setShowAddSheet(false)}>
        <View style={styles.sheetContent}>
          <Text style={styles.sheetTitle}>Add Savings Goal</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Goal Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Emergency Fund, Vacation"
              value={newGoal.name}
              onChangeText={(text) => setNewGoal(prev => ({ ...prev, name: text }))}
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Target Amount</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              value={newGoal.targetAmount}
              onChangeText={(text) => setNewGoal(prev => ({ ...prev, targetAmount: text }))}
              keyboardType="numeric"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Current Amount</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              value={newGoal.currentAmount}
              onChangeText={(text) => setNewGoal(prev => ({ ...prev, currentAmount: text }))}
              keyboardType="numeric"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Target Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={newGoal.targetDate}
              onChangeText={(text) => setNewGoal(prev => ({ ...prev, targetDate: text }))}
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <TouchableOpacity style={styles.addGoalButton} onPress={handleAddGoal}>
            <Text style={styles.addGoalButtonText}>Add Goal</Text>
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
  goalsList: {
    marginBottom: 20,
  },
  goalItem: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    boxShadow: `0px 2px 8px ${colors.shadow}`,
    elevation: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  goalIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  goalDetails: {
    flex: 1,
  },
  goalName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  goalDate: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    marginBottom: 2,
  },
  goalDays: {
    fontSize: 12,
    fontWeight: '500',
  },
  goalAmounts: {
    alignItems: 'flex-end',
  },
  goalCurrent: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  goalTarget: {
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
  goalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalRemaining: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  goalPercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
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
  addGoalButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  addGoalButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.backgroundAlt,
  },
});
