import { Component, OnInit } from '@angular/core';
import { ExpenseService } from '../../services/expense.service';
import { UserService } from '../../services/user.service';
import { Expense } from '../../models/expense';
import { User } from '../../models/user';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './expense-list.html',
  styleUrl: './expense-list.css'
})
export class ExpenseList implements OnInit {

  expenses: Expense[] = [];
  users: User[] = [];

  loading = true;
  error: string | null = null;

  constructor(
    private expenseService: ExpenseService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadExpenses();
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
      },
      error: (err) => {
        console.error('Error loading users:', err);
      }
    });
  }

  loadExpenses(): void {
    this.loading = true;
    this.error = null;

    this.expenseService.getExpenses().subscribe({
      next: (data) => {
        this.expenses = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading expenses:', err);
        this.loading = false;

        if (err.status === 0) {
          this.error = 'Cannot connect to backend server. Make sure your backend is running at http://localhost:5114';
        } else if (err.status === 404) {
          this.error = 'Expenses endpoint not found. Check your backend API.';
        } else {
          this.error = `Failed to load expenses: ${err.message || err.statusText}`;
        }
      }
    });
  }

  getUserName(userId: number): string {
    const user = this.users.find(u => u.userId === userId);
    return user ? user.fullName : `User ${userId}`;
  }

  deleteExpense(id: number): void {
    const confirmed = confirm('Are you sure you want to delete this expense?');

    if (!confirmed) {
      return;
    }

    this.expenseService.deleteExpense(id).subscribe({
      next: () => {
        this.expenses = this.expenses.filter(expense => expense.expenseId !== id);
      },
      error: (err) => {
        console.error('Error deleting expense:', err);
        alert('Could not delete expense. Please try again.');
        this.loadExpenses();
      }
    });
  }
}
