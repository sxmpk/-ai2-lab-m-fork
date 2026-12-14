export interface Task {
  id: number;
  title: string;
  deadline?: string;
  completed: boolean;
  archived: boolean;
}
