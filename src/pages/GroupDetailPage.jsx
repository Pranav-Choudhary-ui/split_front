import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GroupService from '../services/GroupService';
import ExpenseService from '../services/ExpenseService';
import ExpenseCard from '../components/expenses/ExpenseCard';
import ExpenseForm from '../components/expenses/ExpenseForm';
import GroupForm from '../components/groups/GroupForm';
import SettlementModal from '../components/groups/SettlementModal';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency } from '../utils/helpers';
import { MONTHS } from '../utils/constants';
import toast from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend);

const CHART_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#64748b'];

const buildPeriodKey = (entry) => `${entry.year}-${String(entry.month).padStart(2, '0')}`;

export default function GroupDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [balanceSheet, setBalanceSheet] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showEditGroup, setShowEditGroup] = useState(false);
  const [showSettlement, setShowSettlement] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('expenses');

  const loadGroup = useCallback(async () => {
    setLoading(true);
    try {
      const groupRes = await GroupService.viewGroup(id);
      setGroup(groupRes.group);

      const results = await Promise.allSettled([
        ExpenseService.viewGroupExpenses(id),
        GroupService.getBalanceSheet(id),
        ExpenseService.groupCategoryExpense(id),
        ExpenseService.groupMonthlyExpense(id),
      ]);

      if (results[0].status === 'fulfilled') {
        setExpenses(results[0].value.expense || []);
        setTotalAmount(results[0].value.total || 0);
      }
      if (results[1].status === 'fulfilled') setBalanceSheet(results[1].value.data || []);
      if (results[2].status === 'fulfilled') setCategoryData(results[2].value.data || []);
      if (results[3].status === 'fulfilled') setMonthlyData(results[3].value.data || []);
    } catch {
      toast.error('Failed to load group');
      navigate('/groups');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadGroup();
  }, [loadGroup]);

  const handleAddExpense = async (formData) => {
    setFormLoading(true);
    try {
      await ExpenseService.addExpense({ ...formData, groupId: id });
      toast.success('Expense added!');
      setShowExpenseForm(false);
      loadGroup();
    } catch (err) {
      toast.error(err.message || 'Failed to add expense');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditExpense = async (formData) => {
    setFormLoading(true);
    try {
      await ExpenseService.editExpense({
        ...formData,
        id: editingExpense._id,
        groupId: id,
      });
      toast.success('Expense updated!');
      setEditingExpense(null);
      loadGroup();
    } catch (err) {
      toast.error(err.message || 'Failed to update expense');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await ExpenseService.deleteExpense(expenseId);
      toast.success('Expense deleted');
      loadGroup();
    } catch (err) {
      toast.error(err.message || 'Failed to delete expense');
    }
  };

  const handleEditGroup = async (formData) => {
    setFormLoading(true);
    try {
      await GroupService.editGroup({ ...formData, id, groupOwner: group.groupOwner });
      toast.success('Group updated!');
      setShowEditGroup(false);
      loadGroup();
    } catch (err) {
      toast.error(err.message || 'Failed to update group');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm('Are you sure you want to delete this group? This action cannot be undone.')) return;
    try {
      await GroupService.deleteGroup(id);
      toast.success('Group deleted');
      navigate('/groups');
    } catch (err) {
      toast.error(err.message || 'Failed to delete group');
    }
  };

  const handleSettle = async (data) => {
    try {
      await GroupService.makeSettlement(data);
      toast.success('Settlement recorded!');
      loadGroup();
    } catch (err) {
      toast.error(err.message || 'Settlement failed');
    }
  };

  if (loading) return <LoadingSpinner className="mt-20" size="lg" />;
  if (!group) return null;

  const userSplit = group.split?.[0]?.[user.emailId] || 0;
  const hasMultipleCategoryCurrencies = new Set(categoryData.map((entry) => entry.currency)).size > 1;
  const monthlyKeys = [...new Set(monthlyData.map(buildPeriodKey))].sort();
  const monthlyLabels = monthlyKeys.map((key) => {
    const [year, month] = key.split('-');
    return `${MONTHS[Number(month) - 1]} ${year}`;
  });
  const monthlyCurrencies = [...new Set(monthlyData.map((entry) => entry.currency || group.groupCurrency))];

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
            (entry.currency || group.groupCurrency) === currency &&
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
            return `${entry.category}: ${formatCurrency(entry.amount, entry.currency || group.groupCurrency)}`;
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
          label: (context) => formatCurrency(context.raw, context.dataset.currency || group.groupCurrency),
        },
      },
    },
    scales: { y: { beginAtZero: true } },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <button onClick={() => navigate('/groups')} className="mb-2 text-sm text-gray-500 hover:text-gray-700">
            &larr; Back to Groups
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{group.groupName}</h1>
          {group.groupDescription && (
            <p className="mt-1 text-sm text-gray-500">{group.groupDescription}</p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
              {group.groupCategory}
            </span>
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
              {group.groupCurrency}
            </span>
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
              {group.groupMembers.length} members
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowEditGroup(true)} className="btn-secondary">
            Edit
          </button>
          <button onClick={handleDeleteGroup} className="btn-danger">
            Delete
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm font-medium text-gray-500">Total Expenses</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {formatCurrency(totalAmount, group.groupCurrency)}
          </p>
        </div>
        <div className="card">
          <p className="text-sm font-medium text-gray-500">Your Balance</p>
          <p className={`mt-1 text-2xl font-bold ${userSplit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {userSplit >= 0 ? '+' : ''}
            {formatCurrency(userSplit, group.groupCurrency)}
          </p>
        </div>
        <div className="card flex items-center justify-center">
          <button onClick={() => setShowSettlement(true)} className="btn-primary">
            Settle Up
          </button>
        </div>
      </div>

      {/* Members */}
      <div className="card">
        <h3 className="mb-3 font-semibold text-gray-900">Members &amp; Balances</h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {group.groupMembers.map((member) => {
            const balance = group.split?.[0]?.[member] || 0;
            return (
              <div key={member} className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">
                    {member.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm text-gray-700 truncate max-w-[150px]">{member}</span>
                </div>
                <span className={`text-sm font-semibold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {balance >= 0 ? '+' : ''}
                  {formatCurrency(balance, group.groupCurrency)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-gray-200">
        {['expenses', 'analytics'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'expenses' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setShowExpenseForm(true)} className="btn-primary">
              + Add Expense
            </button>
          </div>
          {expenses.length > 0 ? (
            <div className="space-y-2">
              {expenses.map((expense) => (
                <ExpenseCard
                  key={expense._id}
                  expense={expense}
                  currency={group.groupCurrency}
                  onEdit={(exp) => setEditingExpense(exp)}
                  onDelete={handleDeleteExpense}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No expenses yet"
              description="Add an expense to start tracking"
              action={
                <button onClick={() => setShowExpenseForm(true)} className="btn-primary">
                  Add Expense
                </button>
              }
            />
          )}
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {categoryData.length > 0 && (
            <div className="card">
              <h3 className="mb-4 font-semibold text-gray-900">By Category</h3>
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
              <h3 className="mb-4 font-semibold text-gray-900">Monthly Trend</h3>
              {monthlyChartData.datasets.length > 1 && (
                <p className="mb-4 text-xs text-gray-500">Bars are grouped by currency.</p>
              )}
              <Bar data={monthlyChartData} options={monthlyChartOptions} />
            </div>
          )}
          {categoryData.length === 0 && monthlyData.length === 0 && (
            <div className="col-span-2">
              <EmptyState title="No data yet" description="Add expenses to see analytics" />
            </div>
          )}
        </div>
      )}

      {/* Add Expense Modal */}
      <Modal isOpen={showExpenseForm} onClose={() => setShowExpenseForm(false)} title="Add Expense">
        <ExpenseForm
          groupMembers={group.groupMembers}
          onSubmit={handleAddExpense}
          loading={formLoading}
        />
      </Modal>

      {/* Edit Expense Modal */}
      <Modal
        isOpen={!!editingExpense}
        onClose={() => setEditingExpense(null)}
        title="Edit Expense"
      >
        {editingExpense && (
          <ExpenseForm
            groupMembers={group.groupMembers}
            initialData={{
              expenseName: editingExpense.expenseName,
              expenseDescription: editingExpense.expenseDescription || '',
              expenseAmount: editingExpense.expenseAmount,
              expenseCategory: editingExpense.expenseCategory,
              expenseType: editingExpense.expenseType,
              expenseOwner: editingExpense.expenseOwner,
              expenseMembers: editingExpense.expenseMembers,
              expenseDate: editingExpense.expenseDate?.split('T')[0] || '',
            }}
            onSubmit={handleEditExpense}
            loading={formLoading}
          />
        )}
      </Modal>

      {/* Edit Group Modal */}
      <Modal isOpen={showEditGroup} onClose={() => setShowEditGroup(false)} title="Edit Group">
        <GroupForm
          initialData={{
            groupName: group.groupName,
            groupDescription: group.groupDescription || '',
            groupCurrency: group.groupCurrency,
            groupCategory: group.groupCategory,
            groupMembers: group.groupMembers,
          }}
          onSubmit={handleEditGroup}
          loading={formLoading}
        />
      </Modal>

      {/* Settlement Modal */}
      <Modal isOpen={showSettlement} onClose={() => setShowSettlement(false)} title="Settlements" maxWidth="max-w-xl">
        <SettlementModal
          balanceSheet={balanceSheet}
          members={group.groupMembers}
          groupId={id}
          currency={group.groupCurrency}
          onSettle={handleSettle}
        />
      </Modal>
    </div>
  );
}
