export interface MenuItem {
  id: number;
  name: string;
  icon: string | null;
  path: string | null;
  component: string | null;
  parent_id: number;
  sort_order: number;
  status: number;
  children?: MenuItem[] | null;
}
