
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { commonStyles, colors } from '../styles/commonStyles';

interface EducationModule {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  lessons: Lesson[];
  completed: boolean;
}

interface Lesson {
  id: string;
  title: string;
  content: string;
  completed: boolean;
}

const educationModules: EducationModule[] = [
  {
    id: '1',
    title: 'Budgeting Basics',
    description: 'Learn the fundamentals of creating and maintaining a budget',
    icon: 'pie-chart',
    color: colors.primary,
    completed: false,
    lessons: [
      {
        id: '1-1',
        title: 'What is a Budget?',
        content: 'A budget is a plan for how you will spend your money. It helps you track income and expenses, ensuring you live within your means and save for future goals.\n\nKey components of a budget:\n• Income: Money coming in\n• Fixed expenses: Rent, insurance, loan payments\n• Variable expenses: Food, entertainment, utilities\n• Savings: Money set aside for future goals\n\nThe 50/30/20 rule is a popular budgeting method:\n• 50% for needs (housing, food, utilities)\n• 30% for wants (entertainment, dining out)\n• 20% for savings and debt repayment',
        completed: false,
      },
      {
        id: '1-2',
        title: 'Creating Your First Budget',
        content: 'Follow these steps to create your first budget:\n\n1. Calculate your monthly income\n2. List all your expenses\n3. Categorize expenses as needs vs wants\n4. Set spending limits for each category\n5. Track your actual spending\n6. Adjust as needed\n\nTips for success:\n• Be realistic with your estimates\n• Include a buffer for unexpected expenses\n• Review and adjust monthly\n• Use budgeting apps to track spending\n• Don\'t be too restrictive - allow some fun money',
        completed: false,
      },
      {
        id: '1-3',
        title: 'Sticking to Your Budget',
        content: 'Common budgeting challenges and solutions:\n\n• Overspending: Use cash envelopes or spending apps\n• Irregular income: Budget based on lowest monthly income\n• Unexpected expenses: Build an emergency fund\n• Lack of motivation: Set specific financial goals\n\nBudgeting tools:\n• Spreadsheets (Excel, Google Sheets)\n• Budgeting apps (Mint, YNAB, EveryDollar)\n• Envelope method (cash-based)\n• Zero-based budgeting\n\nRemember: A budget is a living document that should evolve with your life circumstances.',
        completed: false,
      },
    ],
  },
  {
    id: '2',
    title: 'Emergency Fund',
    description: 'Build a financial safety net for unexpected expenses',
    icon: 'shield-checkmark',
    color: colors.success,
    completed: false,
    lessons: [
      {
        id: '2-1',
        title: 'Why You Need an Emergency Fund',
        content: 'An emergency fund is money set aside for unexpected expenses or financial emergencies. It provides financial security and peace of mind.\n\nCommon emergencies:\n• Job loss or reduced income\n• Medical expenses\n• Car repairs\n• Home repairs\n• Family emergencies\n\nBenefits of an emergency fund:\n• Avoid debt when emergencies occur\n• Reduce financial stress\n• Maintain your lifestyle during tough times\n• Avoid borrowing from retirement accounts\n• Sleep better at night knowing you\'re prepared',
        completed: false,
      },
      {
        id: '2-2',
        title: 'How Much to Save',
        content: 'Emergency fund guidelines:\n\n• Starter emergency fund: $1,000\n• Full emergency fund: 3-6 months of expenses\n• High-risk situations: 6-12 months of expenses\n\nFactors to consider:\n• Job stability and industry\n• Number of dependents\n• Health conditions\n• Home ownership vs renting\n• Available credit options\n\nStart small and build gradually:\n• Week 1-4: Save $25/week = $100\n• Month 2-3: Save $50/week = $400\n• Continue until you reach your goal',
        completed: false,
      },
      {
        id: '2-3',
        title: 'Where to Keep Your Emergency Fund',
        content: 'Best places for emergency funds:\n\n• High-yield savings account\n• Money market account\n• Short-term CDs (certificates of deposit)\n• Treasury bills\n\nKey characteristics:\n• Easy access (liquid)\n• FDIC insured\n• Separate from checking account\n• Earns some interest\n\nAvoid these for emergency funds:\n• Stocks or mutual funds\n• Long-term CDs\n• Retirement accounts\n• Cryptocurrency\n\nRemember: The goal is safety and accessibility, not maximum returns.',
        completed: false,
      },
    ],
  },
  {
    id: '3',
    title: 'Debt Management',
    description: 'Strategies to pay off debt and avoid future debt problems',
    icon: 'card',
    color: colors.warning,
    completed: false,
    lessons: [
      {
        id: '3-1',
        title: 'Understanding Different Types of Debt',
        content: 'Types of debt:\n\n• Good debt: Mortgages, student loans, business loans\n• Bad debt: Credit cards, payday loans, auto loans\n\nDebt characteristics:\n• Interest rates\n• Payment terms\n• Tax implications\n• Collateral requirements\n\nCredit card debt facts:\n• Average APR: 16-24%\n• Minimum payments mostly go to interest\n• Compound interest works against you\n• Can damage credit score if not managed\n\nWarning signs of debt problems:\n• Only making minimum payments\n• Using credit for basic needs\n• Maxed out credit cards\n• Missing payments\n• Borrowing to pay other debts',
        completed: false,
      },
      {
        id: '3-2',
        title: 'Debt Payoff Strategies',
        content: 'Popular debt payoff methods:\n\n1. Debt Snowball:\n• Pay minimums on all debts\n• Put extra money toward smallest balance\n• Provides psychological wins\n\n2. Debt Avalanche:\n• Pay minimums on all debts\n• Put extra money toward highest interest rate\n• Saves more money mathematically\n\n3. Debt Consolidation:\n• Combine multiple debts into one payment\n• Potentially lower interest rate\n• Simplified payment process\n\nChoose the method that fits your personality and situation. The best plan is the one you\'ll stick to consistently.',
        completed: false,
      },
      {
        id: '3-3',
        title: 'Avoiding Future Debt',
        content: 'Strategies to stay debt-free:\n\n• Build an emergency fund\n• Live below your means\n• Use cash or debit cards\n• Avoid lifestyle inflation\n• Plan for large purchases\n• Track your spending\n• Set up automatic savings\n\nCredit card best practices:\n• Pay full balance monthly\n• Keep utilization below 30%\n• Don\'t close old accounts\n• Monitor your credit report\n• Use rewards responsibly\n\nRemember: The goal is to use credit as a tool, not a crutch. Good financial habits prevent debt problems before they start.',
        completed: false,
      },
    ],
  },
  {
    id: '4',
    title: 'Investment Basics',
    description: 'Introduction to investing and building wealth',
    icon: 'trending-up',
    color: colors.accent,
    completed: false,
    lessons: [
      {
        id: '4-1',
        title: 'Why Invest?',
        content: 'Reasons to invest:\n\n• Beat inflation\n• Build wealth over time\n• Achieve financial goals\n• Create passive income\n• Retire comfortably\n\nThe power of compound interest:\n• Your money earns returns\n• Those returns earn returns\n• Time is your biggest advantage\n• Starting early makes a huge difference\n\nExample: $100/month for 30 years\n• At 0% return: $36,000\n• At 7% return: $121,997\n• At 10% return: $226,049\n\nRisk vs. Return:\n• Higher potential returns = higher risk\n• Diversification reduces risk\n• Time horizon affects risk tolerance\n• Never invest money you can\'t afford to lose',
        completed: false,
      },
      {
        id: '4-2',
        title: 'Types of Investments',
        content: 'Common investment types:\n\n• Stocks: Ownership in companies\n• Bonds: Loans to companies/governments\n• Mutual funds: Professionally managed portfolios\n• ETFs: Exchange-traded funds\n• Real estate: Property investments\n• Index funds: Track market indexes\n\nRisk levels (low to high):\n• Savings accounts, CDs\n• Government bonds\n• Corporate bonds\n• Dividend stocks\n• Growth stocks\n• Small-cap stocks\n• Cryptocurrency\n\nDiversification benefits:\n• Reduces overall risk\n• Smooths out returns\n• Protects against market volatility\n• Don\'t put all eggs in one basket',
        completed: false,
      },
      {
        id: '4-3',
        title: 'Getting Started with Investing',
        content: 'Steps to start investing:\n\n1. Pay off high-interest debt\n2. Build emergency fund\n3. Determine risk tolerance\n4. Set investment goals\n5. Choose investment accounts\n6. Start with simple investments\n7. Automate contributions\n8. Review and rebalance regularly\n\nAccount types:\n• 401(k): Employer retirement plan\n• IRA: Individual retirement account\n• Roth IRA: Tax-free growth\n• Taxable brokerage account\n\nBeginner-friendly investments:\n• Target-date funds\n• Index funds\n• ETFs\n• Robo-advisors\n\nRemember: Time in the market beats timing the market. Start small, be consistent, and keep learning.',
        completed: false,
      },
    ],
  },
];

const EducationScreen: React.FC = () => {
  const [selectedModule, setSelectedModule] = useState<EducationModule | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  const handleModulePress = (module: EducationModule) => {
    setSelectedModule(module);
    setSelectedLesson(null);
  };

  const handleLessonPress = (lesson: Lesson) => {
    setSelectedLesson(lesson);
  };

  const handleBackToModules = () => {
    setSelectedModule(null);
    setSelectedLesson(null);
  };

  const handleBackToLessons = () => {
    setSelectedLesson(null);
  };

  const renderModuleList = () => (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={commonStyles.title}>Financial Education</Text>
        <Text style={commonStyles.textSecondary}>
          Build your financial knowledge with interactive lessons
        </Text>
      </View>

      <View style={styles.moduleGrid}>
        {educationModules.map((module) => (
          <TouchableOpacity
            key={module.id}
            style={[styles.moduleCard, { borderLeftColor: module.color }]}
            onPress={() => handleModulePress(module)}
          >
            <View style={styles.moduleHeader}>
              <View style={[styles.iconContainer, { backgroundColor: module.color + '20' }]}>
                <Ionicons name={module.icon} size={24} color={module.color} />
              </View>
              {module.completed && (
                <View style={styles.completedBadge}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                </View>
              )}
            </View>
            <Text style={styles.moduleTitle}>{module.title}</Text>
            <Text style={styles.moduleDescription}>{module.description}</Text>
            <View style={styles.moduleFooter}>
              <Text style={styles.lessonCount}>
                {module.lessons.length} lessons
              </Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  const renderLessonList = () => (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBackToModules}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={commonStyles.title}>{selectedModule?.title}</Text>
        <Text style={commonStyles.textSecondary}>
          {selectedModule?.description}
        </Text>
      </View>

      <View style={styles.lessonList}>
        {selectedModule?.lessons.map((lesson, index) => (
          <TouchableOpacity
            key={lesson.id}
            style={styles.lessonCard}
            onPress={() => handleLessonPress(lesson)}
          >
            <View style={styles.lessonHeader}>
              <View style={styles.lessonNumber}>
                <Text style={styles.lessonNumberText}>{index + 1}</Text>
              </View>
              {lesson.completed && (
                <View style={styles.completedBadge}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                </View>
              )}
            </View>
            <Text style={styles.lessonTitle}>{lesson.title}</Text>
            <View style={styles.lessonFooter}>
              <Text style={styles.readTime}>5 min read</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  const renderLessonContent = () => (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBackToLessons}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={commonStyles.title}>{selectedLesson?.title}</Text>
      </View>

      <View style={styles.lessonContent}>
        <Text style={styles.contentText}>{selectedLesson?.content}</Text>
      </View>

      <View style={styles.lessonActions}>
        <TouchableOpacity style={styles.completeButton}>
          <Text style={styles.completeButtonText}>Mark as Complete</Text>
          <Ionicons name="checkmark" size={20} color={colors.backgroundAlt} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={commonStyles.container}>
      {selectedLesson ? renderLessonContent() : selectedModule ? renderLessonList() : renderModuleList()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    boxShadow: `0px 2px 8px ${colors.shadow}`,
    elevation: 2,
  },
  moduleGrid: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  moduleCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 4,
    boxShadow: `0px 2px 8px ${colors.shadow}`,
    elevation: 2,
  },
  moduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedBadge: {
    width: 24,
    height: 24,
  },
  moduleTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  moduleDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  moduleFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lessonCount: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  lessonList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  lessonCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    boxShadow: `0px 1px 4px ${colors.shadow}`,
    elevation: 1,
  },
  lessonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  lessonNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonNumberText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.backgroundAlt,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  lessonFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  readTime: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  lessonContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
  },
  lessonActions: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  completeButton: {
    backgroundColor: colors.success,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.backgroundAlt,
    marginRight: 8,
  },
});

export default EducationScreen;
