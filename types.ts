export interface Animal {
  name: string;
  thaiName: string;
}

export enum GameState {
  LOADING_IMAGE = 'LOADING_IMAGE',
  PLAYING = 'PLAYING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export enum FeedbackType {
  IDLE = 'IDLE',
  CORRECT = 'CORRECT',
  INCORRECT = 'INCORRECT',
}
