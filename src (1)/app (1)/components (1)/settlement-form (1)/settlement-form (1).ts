import { Component, OnInit } from '@angular/core';
import { SettlementService } from '../../services/settlement.service';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settlement-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settlement-form.html',
  styleUrl: './settlement-form.css'
})
export class SettlementForm implements OnInit {

  users: User[] = [];
  usersLoaded = false;
  userError: string | null = null;

  settlement = {
    paidBy: 1,
    paidTo: 2,
    amount: 0
  };

  detectedGroupId: number | null = null;
  groupParticipants: User[] = [];

  constructor(
    private settlementService: SettlementService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.usersLoaded = false;
    this.userError = null;
    this.loadUsers();
  }

  loadUsers(): void {
    this.usersLoaded = false;
    this.userError = null;

    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users = [...data];
        this.usersLoaded = true;
        // Auto-select first user and detect group
        if (this.users.length > 0) {
          this.settlement.paidBy = this.users[0].userId;
          this.updateGroupAndParticipants();
        }
      },
      error: () => {
        this.userError = 'Failed to load users. Check backend connection.';
        this.usersLoaded = true;
        this.groupParticipants = [];
        this.detectedGroupId = null;
        this.settlement.paidTo = 0;
      }
    });
  }

  onPaidByChange(): void {
    this.updateGroupAndParticipants();
  }

  updateGroupAndParticipants(): void {
    // Ensure paidBy is treated as a number
    const paidById = Number(this.settlement.paidBy);
    const selectedUser = this.users.find(u => u.userId === paidById);
    
    if (!selectedUser) {
      this.detectedGroupId = null;
      this.groupParticipants = [];
      this.settlement.paidTo = 0;
      return;
    }

    const groupIds = selectedUser.groupIds ?? [];
    
    // Use the first group if available
    if (groupIds.length > 0) {
      this.detectedGroupId = groupIds[0];
      this.loadGroupParticipants(this.detectedGroupId);
    } else {
      this.detectedGroupId = null;
      this.groupParticipants = [];
      this.settlement.paidTo = 0;
    }
  }

  loadGroupParticipants(groupId: number): void {
    // Filter users that belong to this group, excluding the paidBy user
    const paidById = Number(this.settlement.paidBy);
    this.groupParticipants = this.users.filter(
      user => user.groupIds?.includes(groupId) && user.userId !== paidById
    );
    // Auto-select first available payee
    if (this.groupParticipants.length > 0) {
      this.settlement.paidTo = this.groupParticipants[0].userId;
    } else {
      this.settlement.paidTo = 0;
    }
  }

  addSettlement(): void {
    if (this.settlement.paidBy <= 0 || this.settlement.paidTo <= 0) {
      alert('Payer and receiver are required.');
      return;
    }

    if (this.settlement.paidBy === this.settlement.paidTo) {
      alert('Payer and receiver cannot be the same user.');
      return;
    }

    if (!this.detectedGroupId) {
      alert('Payer has no group assigned.');
      return;
    }

    if (this.settlement.amount <= 0) {
      alert('Amount must be greater than 0.');
      return;
    }

    const requestBody = {
      groupId: this.detectedGroupId,
      paidBy: this.settlement.paidBy,
      paidTo: this.settlement.paidTo,
      amount: this.settlement.amount
    };

    this.settlementService.addSettlement(requestBody).subscribe({
      next: () => {
        alert('Settlement added successfully.');
        this.settlement.amount = 0;
      },
      error: () => {
        alert('Could not add settlement. Check backend connection.');
      }
    });
  }

  trackByUserId(index: number, user: User): number {
    return user.userId;
  }
}
