export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  description: string;
  teaser: string;
  color: string;
  chars_count: number;
  likes_count?: number;
}

export interface Chapter {
  id: number;
  chapter_num: number;
  title: string;
  content_html: string;
}

export interface ChatMsg {
  id?: number;
  sender: string;
  text: string;
  is_author?: boolean;
  reaction?: string;
}
