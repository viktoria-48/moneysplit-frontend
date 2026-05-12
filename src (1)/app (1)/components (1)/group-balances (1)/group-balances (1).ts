import { Component, OnInit } from '@angular/core';
import { ExpenseService } from '../../services/expense.service';
import { GroupService } from '../../services/group.service';
import { Balance } from '../../models/balance';
import { Group } from '../../models/group';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-group-balances',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './group-balances.html',
  styleUrl: './group-balances.css'
})
export class GroupBalances implements OnInit {

  groups: Group[] = [];
  selectedGroupId: number = 0;

  balances: Balance[] = [];
  hasLoaded = false;

  constructor(
    private expenseService: ExpenseService,
    private groupService: GroupService
  ) {}

  ngOnInit(): void {
    this.loadGroups();
  }

  loadGroups(): void {
    this.groupService.getGroups().subscribe({
      next: (data) => {
        this.groups = data;
      },
      error: () => {
        alert('Could not load groups.');
      }
    });
  }

  loadBalances(): void {
    if (!this.selectedGroupId) {
      alert('Please select a group.');
      return;
    }

    this.expenseService.getGroupBalances(this.selectedGroupId).subscribe({
      next: (data) => {
        this.balances = data;
        this.hasLoaded = true;
      },
      error: () => {
        alert('Could not load balances.');
        this.hasLoaded = true;
      }
    });
  }
}