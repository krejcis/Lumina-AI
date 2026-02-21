export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface DesignStyle {
  id: string;
  name: string;
  prompt: string;
  previewColor: string;
}

export enum AppState {
  UPLOAD = 'UPLOAD',
  DESIGN = 'DESIGN',
}
