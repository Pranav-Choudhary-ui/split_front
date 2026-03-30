import ApiService from './ApiService';

/**
 * Handles all expense-related API calls.
 */
class ExpenseService extends ApiService {
  constructor() {
    super('/expenses');
  }

  addExpense(data) {
    return this.post('/', data);
  }

  editExpense(data) {
    const { id, ...payload } = data;
    return this.put(`/${id}`, payload);
  }

  deleteExpense(id) {
    return this.delete(`/${id}`);
  }

  viewExpense(id) {
    return this.get(`/${id}`);
  }

  viewGroupExpenses(id) {
    return this.get(`/group/${id}`);
  }

  viewUserExpenses(userId) {
    return this.get(`/user/${encodeURIComponent(userId)}`);
  }

  recentUserExpenses(userId) {
    return this.get(`/user/${encodeURIComponent(userId)}/recent`);
  }

  viewUserTransactions(userId) {
    return this.get(`/user/${encodeURIComponent(userId)}/transactions`);
  }

  groupCategoryExpense(id) {
    return this.get(`/group/${id}/analytics/category`);
  }

  userCategoryExpense(userId) {
    return this.get(`/user/${encodeURIComponent(userId)}/analytics/category`);
  }

  groupMonthlyExpense(id) {
    return this.get(`/group/${id}/analytics/monthly`);
  }

  groupDailyExpense(id) {
    return this.get(`/group/${id}/analytics/daily`);
  }

  userMonthlyExpense(userId) {
    return this.get(`/user/${encodeURIComponent(userId)}/analytics/monthly`);
  }

  userDailyExpense(userId) {
    return this.get(`/user/${encodeURIComponent(userId)}/analytics/daily`);
  }
}

export default new ExpenseService();
