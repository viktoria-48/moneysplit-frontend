import { Routes } from '@angular/router';
import { UsersList } from './components/users-list/users-list';
import { GroupsList } from './components/groups-list/groups-list';
import { ExpenseList } from './components/expense-list/expense-list';
import { ExpenseForm } from './components/expense-form/expense-form';
import { GroupBalances } from './components/group-balances/group-balances';
import { SettlementForm } from './components/settlement-form/settlement-form';

export const routes: Routes = [
  // ✅ Remove automatic redirect
  { path: 'users', component: UsersList },
  { path: 'groups', component: GroupsList },
  { path: 'expenses', component: ExpenseList },
  { path: 'add-expense', component: ExpenseForm },
  { path: 'balances', component: GroupBalances },
  { path: 'settlements', component: SettlementForm },

  // ✅ Optional: fallback route
  { path: '**', redirectTo: 'users' }
];