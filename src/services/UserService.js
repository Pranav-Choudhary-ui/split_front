import ApiService from './ApiService';

/**
 * Handles all user-related API calls (profile, password, etc.).
 */
class UserService extends ApiService {
  constructor() {
    super('/users');
  }

  viewUser(userId) {
    return this.get(`/${encodeURIComponent(userId)}`);
  }

  editUser({ userId, firstName, lastName }) {
    return this.put(`/${encodeURIComponent(userId)}`, { firstName, lastName });
  }

  deleteUser(userId) {
    return this.delete(`/${encodeURIComponent(userId)}`);
  }

  updatePassword({ userId, oldPassword, newPassword }) {
    return this.patch(`/${encodeURIComponent(userId)}/password`, {
      oldPassword,
      newPassword,
    });
  }

  findMemberById(memberId) {
    return this.get(`/member/${encodeURIComponent(memberId)}`);
  }

  getEmailList() {
    return this.get('/emails');
  }
}

export default new UserService();
