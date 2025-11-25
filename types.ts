export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: number;
  isError?: boolean;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}

export enum TutorMode {
  General = 'General',
  Math = 'Math',
  Coding = 'Coding',
  Science = 'Science',
  History = 'History',
}