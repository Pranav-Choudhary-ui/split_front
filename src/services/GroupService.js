import ApiService from './ApiService';

/**
 * Handles all group-related API calls.
 */
class GroupService extends ApiService {
  constructor() {
    super('/groups');
  }

  createGroup(data) {
    return this.post('/', data);
  }

  viewGroup(id) {
    return this.get(`/${id}`);
  }

  findUserGroups(userId) {
    return this.get(`/user/${encodeURIComponent(userId)}`);
  }

  editGroup(data) {
    const { id, ...payload } = data;
    return this.put(`/${id}`, payload);
  }

  deleteGroup(id) {
    return this.delete(`/${id}`);
  }

  makeFavourite(user, groupId) {
    return this.post(`/${groupId}/favourite`, { user });
  }

  removeFavourite(user, groupId) {
    return this.delete(`/${groupId}/favourite`, { user });
  }

  getBalanceSheet(id) {
    return this.get(`/${id}/settlement`);
  }

  makeSettlement(data) {
    const { groupId, ...payload } = data;
    return this.post(`/${groupId}/settlement`, payload);
  }
}

export default new GroupService();
