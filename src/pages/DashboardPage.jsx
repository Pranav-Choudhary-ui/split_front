import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ExpenseService from '../services/ExpenseService';
import GroupService from '../services/GroupService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency, formatDate } from '../utils/helpers';
import { MONTHS } from '../utils/constants';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const CHART_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#64748b'];

const buildPeriodKey = (entry) => `${entry.year}-${String(entry.month).padStart(2, '0')}`;

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [groups, setGroups] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    const results = await Promise.allSettled([
      ExpenseService.viewUserTransactions(user.userId),
      GroupService.findUserGroups(user.userId),
      ExpenseService.userCategoryExpense(user.userId),
      ExpenseService.userMonthlyExpense(user.userId),
    ]);

    if (results[0].status === 'fulfilled') setTransactions(results[0].value.transactions || []);
    if (results[1].status === 'fulfilled') setGroups(results[1].value.groups || []);
    if (results[2].status === 'fulfilled') setCategoryData(results[2].value.data || []);
    if (results[3].status === 'fulfilled') setMonthlyData(results[3].value.data || []);

    setLoading(false);
  }, [user.userId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <LoadingSpinner className="mt-20" size="lg" />;

  const totalGroups = groups.length;
  const totalOwed = groups.reduce((summary, group) => {
    const value = group.split?.[0]?.[user.emailId];
    if (typeof value === 'number' && value < 0) {
      const currency = group.groupCurrency || 'INR';
      summary[currency] = (summary[currency] || 0) + Math.abs(value);
    }
    return summary;
  }, {});
  const totalOwedToYou = groups.reduce((summary, group) => {
    const value = group.split?.[0]?.[user.emailId];
    if (typeof value === 'number' && value > 0) {
      const currency = group.groupCurrency || 'INR';
      summary[currency] = (summary[currency] || 0) + value;
    }
    return summary;
  }, {});

  const renderBalanceSummary = (summary, toneClass) => {
    const entries = Object.entries(summary);

    if (entries.length === 0) {
      return <p className={`mt-1 text-2xl font-bold ${toneClass}`}>{formatCurrency(0)}</p>;
    }

    if (entries.length === 1) {
      const [currency, amount] = entries[0];
      return <p className={`mt-1 text-2xl font-bold ${toneClass}`}>{formatCurrency(amount, currency)}</p>;
    }

    return (
      <div className="mt-2 space-y-1">
        {entries.map(([currency, amount]) => (
          <p key={currency} className={`text-sm font-semibold ${toneClass}`}>
            {formatCurrency(amount, currency)}
          </p>
        ))}
      </div>
    );
  };

  const hasMultipleCategoryCurrencies = new Set(categoryData.map((entry) => entry.currency)).size > 1;
  const monthlyKeys = [...new Set(monthlyData.map(buildPeriodKey))].sort();
  const monthlyLabels = monthlyKeys.map((key) => {
    const [year, month] = key.split('-');
    return `${MONTHS[Number(month) - 1]} ${year}`;
  });
  const monthlyCurrencies = [...new Set(monthlyData.map((entry) => entry.currency))];

  const categoryChartData = {
    labels: categoryData.map((entry) =>
      hasMultipleCategoryCurrencies ? `${entry.category} (${entry.currency})` : entry.category
    ),
    datasets: [
      {
        data: categoryData.map((entry) => entry.amount),
        backgroundColor: categoryData.map((_, index) => CHART_COLORS[index % CHART_COLORS.length]),
        borderWidth: 0,
      },
    ],
  };

  const monthlyChartData = {
    labels: monthlyLabels,
    datasets: monthlyCurrencies.map((currency, index) => ({
      label: `Expense (${currency})`,
      currency,
      data: monthlyKeys.map((key) => {
        const [year, month] = key.split('-');
        const match = monthlyData.find(
          (entry) =>
            entry.currency === currency &&
            entry.year === Number(year) &&
            entry.month === Number(month)
        );
        return match?.amount || 0;
      }),
      backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
      borderRadius: 6,
    })),
  };

  const categoryChartOptions = {
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: (context) => {
            const entry = categoryData[context.dataIndex];
            return `${entry.category}: ${formatCurrency(entry.amount, entry.currency)}`;
          },
        },
      },
    },
  };

  const monthlyChartOptions = {
    plugins: {
      legend: { display: monthlyChartData.datasets.length > 1, position: 'bottom' },
      tooltip: {
        callbacks: {
          label: (context) => formatCurrency(context.raw, context.dataset.currency),
        },
      },
    },
    scales: { y: { beginAtZero: true } },
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm font-medium text-gray-500">Total Groups</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{totalGroups}</p>
        </div>
        <div className="card">
          <p className="text-sm font-medium text-gray-500">You Owe</p>
          {renderBalanceSummary(totalOwed, 'text-red-600')}
        </div>
        <div className="card">
          <p className="text-sm font-medium text-gray-500">Owed to You</p>
          {renderBalanceSummary(totalOwedToYou, 'text-green-600')}
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {categoryData.length > 0 && (
          <div className="card">
            <h3 className="mb-4 font-semibold text-gray-900">Spending by Category</h3>
            {hasMultipleCategoryCurrencies && (
              <p className="mb-4 text-xs text-gray-500">Slices are split by currency to avoid mixing totals.</p>
            )}
            <div className="mx-auto max-w-xs">
              <Doughnut data={categoryChartData} options={categoryChartOptions} />
            </div>
          </div>
        )}
        {monthlyData.length > 0 && (
          <div className="card">
            <h3 className="mb-4 font-semibold text-gray-900">Monthly Expenses</h3>
            {monthlyChartData.datasets.length > 1 && (
              <p className="mb-4 text-xs text-gray-500">Bars are grouped by currency.</p>
            )}
            <Bar data={monthlyChartData} options={monthlyChartOptions} />
          </div>
        )}
      </div>

      {/* Groups overview */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Your Groups</h3>
          <button onClick={() => navigate('/groups')} className="text-sm font-medium text-primary-600 hover:text-primary-500">
            View all
          </button>
        </div>
        {groups.length > 0 ? (
          <div className="space-y-2">
            {groups.slice(0, 5).map((group) => (
              <div
                key={group._id}
                onClick={() => navigate(`/groups/${group._id}`)}
                className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-gray-50"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{group.groupName}</p>
                  <p className="text-xs text-gray-500">{group.groupMembers.length} members</p>
                </div>
                <p className="text-sm font-semibold text-gray-700">
                  {formatCurrency(group.groupTotal || 0, group.groupCurrency)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No groups yet"
            description="Create a group and start splitting expenses"
            action={
              <button onClick={() => navigate('/groups')} className="btn-primary">
                Create Group
              </button>
            }
          />
        )}
      </div>

      {/* All Transactions */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">All Transactions</h3>
          <span className="text-xs font-medium text-gray-500">{transactions.length} total</span>
        </div>
        {transactions.length > 0 ? (
          <div className="max-h-[28rem] space-y-3 overflow-y-auto pr-1">
            {transactions.map((transaction) => {
              const amountTone =
                transaction.direction === 'incoming'
                  ? 'text-green-600'
                  : transaction.direction === 'outgoing'
                    ? 'text-red-600'
                    : transaction.direction === 'paid'
                      ? 'text-primary-700'
                      : 'text-gray-900';

              const amountPrefix = transaction.direction === 'incoming' ? '+' : transaction.direction === 'outgoing' ? '-' : '';

              return (
                <div
                  key={`${transaction.transactionType}-${transaction._id}`}
                  className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-gray-900">{transaction.title}</p>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-gray-500">
                        {transaction.transactionType === 'expense' ? 'Expense' : 'Settlement'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {transaction.groupName} &middot; {formatDate(transaction.transactionDate)}
                    </p>
                    <p className="text-xs text-gray-500">{transaction.subtitle}</p>
                  </div>
                  <div className="ml-4 text-right">
                    <p className={`text-sm font-semibold ${amountTone}`}>
                      {amountPrefix}
                      {formatCurrency(transaction.amount, transaction.currency)}
                    </p>
                    {transaction.transactionType === 'expense' && transaction.direction === 'share' && (
                      <p className="text-xs text-gray-500">Your share</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No transactions yet" description="Add expenses or record settlements to populate your activity." />
        )}
      </div>
    </div>
  );
}
