import request from './request';

export function getMenuTreeApi() {
  return request.get('/menus/tree');
}

export function getMenuListApi() {
  return request.get('/menus');
}

export function createMenuApi(data: {
  name: string; icon?: string; path?: string; component?: string;
  parent_id?: number; sort_order?: number; status?: number;
}) {
  return request.post('/menus', data);
}

export function updateMenuApi(id: number, data: {
  name?: string; icon?: string; path?: string; component?: string;
  parent_id?: number; sort_order?: number; status?: number;
}) {
  return request.put(`/menus/${id}`, data);
}

export function deleteMenuApi(id: number) {
  return request.delete(`/menus/${id}`);
}
