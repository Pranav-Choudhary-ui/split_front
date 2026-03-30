import { useState } from 'react';
import { CURRENCIES, GROUP_CATEGORIES } from '../../utils/constants';
import UserService from '../../services/UserService';
import toast from 'react-hot-toast';

export default function GroupForm({ initialData, onSubmit, loading }) {
  const [form, setForm] = useState({
    groupName: '',
    groupDescription: '',
    groupCurrency: 'INR',
    groupCategory: 'Others',
    groupMembers: [],
    ...initialData,
  });
  const [memberInput, setMemberInput] = useState('');
  const [memberLookupLoading, setMemberLookupLoading] = useState(false);
  const [memberDirectory, setMemberDirectory] = useState(() =>
    Object.fromEntries(
      (initialData?.groupMembers || []).map((member) => [
        member,
        {
          emailId: member,
          memberId: member,
        },
      ])
    )
  );

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const getMemberLabel = (member) => {
    const details = memberDirectory[member];
    if (!details) {
      return member;
    }

    const fullName = [details.firstName, details.lastName].filter(Boolean).join(' ');
    if (fullName && details.memberId) {
      return `${fullName} (${details.memberId})`;
    }

    return details.memberId || fullName || member;
  };

  const addMember = async () => {
    const memberId = memberInput.trim().toLowerCase();
    if (!memberId) {
      return;
    }

    setMemberLookupLoading(true);
    try {
      const response = await UserService.findMemberById(memberId);
      const member = response.user;

      if (!member?.emailId) {
        toast.error('Member not found');
        return;
      }

      if (form.groupMembers.includes(member.emailId)) {
        toast.error('Member already added');
        return;
      }

      setForm((prev) => ({
        ...prev,
        groupMembers: [...prev.groupMembers, member.emailId],
      }));
      setMemberDirectory((prev) => ({
        ...prev,
        [member.emailId]: member,
      }));
      setMemberInput('');
    } catch (err) {
      toast.error(err.message || 'Member not found');
    } finally {
      setMemberLookupLoading(false);
    }
  };

  const removeMember = (email) => {
    setForm((prev) => ({
      ...prev,
      groupMembers: prev.groupMembers.filter((m) => m !== email),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Group Name *</label>
        <input
          name="groupName"
          value={form.groupName}
          onChange={handleChange}
          className="input-field"
          required
          placeholder="e.g. Weekend Trip"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
        <textarea
          name="groupDescription"
          value={form.groupDescription}
          onChange={handleChange}
          className="input-field"
          rows={2}
          placeholder="Optional description"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Currency</label>
          <select name="groupCurrency" value={form.groupCurrency} onChange={handleChange} className="input-field">
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Category</label>
          <select name="groupCategory" value={form.groupCategory} onChange={handleChange} className="input-field">
            {GROUP_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Members</label>
        <div className="flex gap-2">
          <input
            value={memberInput}
            onChange={(e) => setMemberInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void addMember();
              }
            }}
            className="input-field"
            placeholder="Enter member ID to add someone"
          />
          <button type="button" onClick={() => void addMember()} className="btn-secondary whitespace-nowrap" disabled={memberLookupLoading}>
            {memberLookupLoading ? 'Adding...' : 'Add'}
          </button>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Enter the friend&apos;s unique member ID. Email suggestions are hidden now.
        </p>
        {form.groupMembers.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {form.groupMembers.map((member) => (
              <span
                key={member}
                className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700"
              >
                {getMemberLabel(member)}
                <button type="button" onClick={() => removeMember(member)} className="hover:text-red-600">
                  &times;
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? 'Saving...' : initialData ? 'Update Group' : 'Create Group'}
      </button>
    </form>
  );
}
