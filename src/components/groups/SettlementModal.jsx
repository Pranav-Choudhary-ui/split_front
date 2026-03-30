import { useState } from 'react';
import { formatCurrency } from '../../utils/helpers';

export default function SettlementModal({ balanceSheet, members, groupId, currency, onSettle }) {
  const [settleFrom, setSettleFrom] = useState('');
  const [settleTo, setSettleTo] = useState('');
  const [settleAmount, setSettleAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSettle({
        groupId,
        settleFrom,
        settleTo,
        settleAmount: Number(settleAmount),
        settleDate: new Date().toISOString().split('T')[0],
      });
      setSettleFrom('');
      setSettleTo('');
      setSettleAmount('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Simplified debts */}
      {balanceSheet && balanceSheet.length > 0 ? (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Simplified Debts</h4>
          {balanceSheet.map((entry, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-red-600">{entry[0]}</span>
                <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
                <span className="font-medium text-green-600">{entry[1]}</span>
              </div>
              <span className="font-semibold text-gray-900">{formatCurrency(entry[2], currency)}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-sm text-gray-500">All settled up! No debts remaining.</p>
      )}

      {/* Settlement form */}
      <form onSubmit={handleSubmit} className="space-y-3 border-t border-gray-200 pt-4">
        <h4 className="text-sm font-medium text-gray-700">Record a Settlement</h4>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-gray-500">From</label>
            <select value={settleFrom} onChange={(e) => setSettleFrom(e.target.value)} className="input-field" required>
              <option value="">Select payer</option>
              {members.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-500">To</label>
            <select value={settleTo} onChange={(e) => setSettleTo(e.target.value)} className="input-field" required>
              <option value="">Select receiver</option>
              {members.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-500">Amount</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={settleAmount}
            onChange={(e) => setSettleAmount(e.target.value)}
            className="input-field"
            required
            placeholder="0.00"
          />
        </div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Recording...' : 'Record Settlement'}
        </button>
      </form>
    </div>
  );
}
