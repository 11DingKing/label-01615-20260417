import request from './request';

export function getStatsApi() {
  return request.get('/stats');
}
