export interface Project {
  id: string;
  name: string;
  progress: number;
  status: 'online' | 'offline';
  logo: string;
  chatgpt_api_key?: string | null;
}