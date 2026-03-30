import ApiService from './ApiService';

/**
 * Handles all authentication-related API calls.
 * Single Responsibility: only auth concerns.
 */
class AuthService extends ApiService {
  constructor() {
    super('/users');
  }

  register({ firstName, lastName, emailId, password }) {
    return this.post('/register', { firstName, lastName, emailId, password });
  }

  login({ emailId, password }) {
    return this.post('/login', { emailId, password });
  }
}

export default new AuthService();
