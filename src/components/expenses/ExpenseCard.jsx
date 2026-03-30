import { formatCurrency, formatDate } from '../../utils/helpers';

const CATEGORY_COLORS = {
  'Food & Drink': 'bg-orange-50 text-orange-700',
  Shopping: 'bg-pink-50 text-pink-700',
  Entertainment: 'bg-purple-50 text-purple-700',
  Transport: 'bg-blue-50 text-blue-700',
  Rent: 'bg-green-50 text-green-700',
  Utilities: 'bg-yellow-50 text-yellow-700',
  Health: 'bg-red-50 text-red-700',
  Education: 'bg-indigo-50 text-indigo-700',
  Others: 'bg-gray-50 text-gray-700',
};

export default function ExpenseCard({ expense, currency, onEdit, onDelete }) {
  const colorClass = CATEGORY_COLORS[expense.expenseCategory] || CATEGORY_COLORS.Others;

  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-4 transition-shadow hover:shadow-sm">
      <div className="flex items-center gap-4">
        <div className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${colorClass}`}>
          {expense.expenseCategory}
        </div>
        <div>
          <h4 className="font-medium text-gray-900">{expense.expenseName}</h4>
          <p className="text-xs text-gray-500">
            Paid by <span className="font-medium">{expense.expenseOwner}</span> &middot; {formatDate(expense.expenseDate)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <p className="text-sm font-semibold text-gray-900">
          {formatCurrency(expense.expenseAmount, currency)}
        </p>
        {(onEdit || onDelete) && (
          <div className="flex gap-1">
            {onEdit && (
              <button
                onClick={() => onEdit(expense)}
                className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                title="Edit"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(expense._id)}
                className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                title="Delete"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
