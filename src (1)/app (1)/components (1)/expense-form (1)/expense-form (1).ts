import { Component, OnInit } from '@angular/core';
import { ExpenseService } from '../../services/expense.service';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './expense-form.html',
  styleUrl: './expense-form.css'
})
export class ExpenseForm implements OnInit {

  users: User[] = [];
  usersLoaded = false;
  userError: string | null = null;
  
  expense = {
    paidBy: 0,
    title: '',
    amount: 0
  };

  selectedUserGroups: number[] = [];
  groupParticipants: User[] = [];

  selectedGroupId: number = 0; // 🔥 IMPORTANT (user must choose)

  constructor(
    private expenseService: ExpenseService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.usersLoaded = false;
    this.userError = null;

    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users = [...data];
        this.usersLoaded = true;
      },
      error: () => {
        this.userError = 'Failed to load users.';
        this.usersLoaded = true;
      }
    });
  }

  onPaidByChange(): void {
    const paidById = Number(this.expense.paidBy);
    const selectedUser = this.users.find(u => u.userId === paidById);

    this.selectedGroupId = 0; // reset selection
    this.groupParticipants = [];

    if (!selectedUser) {
      this.selectedUserGroups = [];
      return;
    }

    this.selectedUserGroups = selectedUser.groupIds ?? [];
  }

  onGroupChange(): void {
    if (this.selectedGroupId > 0) {
      this.loadGroupParticipants(this.selectedGroupId);
    } else {
      this.groupParticipants = [];
    }
  }

  loadGroupParticipants(groupId: number): void {
    this.groupParticipants = this.users.filter(
      user => user.groupIds?.includes(groupId)
    );
  }

  addExpense(): void {
    if (!this.expense.title || this.expense.amount <= 0) {
      alert('Title and positive amount are required.');
      return;
    }

    if (!this.selectedGroupId) {
      alert('Please select a group.');
      return;
    }

    const participantUserIds = this.groupParticipants.map(u => u.userId);

    const requestBody = {
      groupId: this.selectedGroupId, // 🔥 FIXED
      paidBy: this.expense.paidBy,
      title: this.expense.title,
      amount: this.expense.amount,
      participantUserIds: participantUserIds
    };

    this.expenseService.addExpense(requestBody).subscribe({
      next: () => {
        alert('Expense added successfully.');
        this.expense.title = '';
        this.expense.amount = 0;
      },
      error: () => {
        alert('Could not add expense.');
      }
    });
  }

  trackByUserId(index: number, user: User): number {
    return user.userId;
  }

  trackByParticipantId(index: number, participant: User): number {
    return participant.userId;
  }
}