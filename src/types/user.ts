export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string | null;
  rank: string;
  verified: boolean;
}