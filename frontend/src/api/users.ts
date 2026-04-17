import request from './request';

export function getUsersApi(params: { page: number; page_size: number; keyword?: string }) {
  return request.get('/users', { params });
}

export function createUserApi(data: { username: string; password: string; email?: string; status?: number }) {
  return request.post('/users', data);
}

export function updateUserApi(id: number, data: { username?: string; password?: string; email?: string; status?: number }) {
  return request.put(`/users/${id}`, data);
}

export function deleteUserApi(id: number) {
  return request.delete(`/users/${id}`);
}
