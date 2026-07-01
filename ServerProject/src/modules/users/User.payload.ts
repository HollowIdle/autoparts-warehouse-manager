export interface UserPayload {
  login: string,
  name: string,
  post: string,
  role: 'admin' | 'worker',
  surname: string,
  user_id: number
}