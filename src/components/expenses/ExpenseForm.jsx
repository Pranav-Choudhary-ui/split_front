import { useState } from 'react';
import { EXPENSE_CATEGORIES, EXPENSE_TYPES } from '../../utils/constants';

export default function ExpenseForm({ groupMembers, initialData, onSubmit, loading }) {
  const [form, setForm] = useState({
    expenseName: '',
    expenseDescription: '',
    expenseAmount: '',
    expenseCategory: 'Others',
    expenseType: 'Cash',
    expenseOwner: '',
    expenseMembers: groupMembers || [],
    expenseDate: new Date().toISOString().split('T')[0],
    ...initialData,
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleMember = (member) => {
    setForm((prev) => ({
      ...prev,
      expenseMembers: prev.expenseMembers.includes(member)
        ? prev.expenseMembers.filter((m) => m !== member)
        : [...prev.expenseMembers, member],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      expenseAmount: Number(form.expenseAmount),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Expense Name *</label>
        <input
          name="expenseName"
          value={form.expenseName}
          onChange={handleChange}
          className="input-field"
          required
          placeholder="e.g. Dinner at restaurant"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
        <input
          name="expenseDescription"
          value={form.expenseDescription}
          onChange={handleChange}
          className="input-field"
          placeholder="Optional"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Amount *</label>
          <input
            name="expenseAmount"
            type="number"
            min="0.01"
            step="0.01"
            value={form.expenseAmount}
            onChange={handleChange}
            className="input-field"
            required
            placeholder="0.00"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Date *</label>
          <input
            name="expenseDate"
            type="date"
            value={form.expenseDate}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Category</label>
          <select name="expenseCategory" value={form.expenseCategory} onChange={handleChange} className="input-field">
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Type</label>
          <select name="expenseType" value={form.expenseType} onChange={handleChange} className="input-field">
            {EXPENSE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Paid by *</label>
        <select name="expenseOwner" value={form.expenseOwner} onChange={handleChange} className="input-field" required>
          <option value="">Select who paid</option>
          {groupMembers.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Split between</label>
        <div className="mt-1 flex flex-wrap gap-2">
          {groupMembers.map((member) => (
            <button
              key={member}
              type="button"
              onClick={() => toggleMember(member)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                form.expenseMembers.includes(member)
                  ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-300'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {member}
            </button>
          ))}
        </div>
      </div>

      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? 'Saving...' : initialData ? 'Update Expense' : 'Add Expense'}
      </button>
    </form>
  );
}
