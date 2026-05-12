import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users-list.html',
  styleUrl: './users-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UsersList implements OnInit {

  users: User[] = [];

  newUser = {
    fullName: '',
    email: '',
    groupIds: ''
  };

  showList: boolean = false;

  viewMode: 'none' | 'add' | 'list' = 'none';

  editingUser: User | null = null;
  editUserGroupIds = '';

  constructor(private userService: UserService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  toggleList(): void {
    this.showList = !this.showList;
    this.cdr.markForCheck();
  }

  // Load users from backend
  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users = [...data]; // ensures Angular updates UI properly
        this.cdr.markForCheck();
      },
      error: () => {
        alert('Failed to load users. Check backend connection.');
      }
    });
  }

  showAddUser(): void {
    this.viewMode = 'add';
    this.editingUser = null;
  }

  showCurrentUsers(): void {
    this.viewMode = 'list';
    this.editingUser = null;
    this.loadUsers();
  }

  startEdit(user: User): void {
    this.editingUser = { ...user, groupIds: user.groupIds ? [...user.groupIds] : [] };
    this.editUserGroupIds = this.editingUser.groupIds?.join(', ') ?? '';
    if (this.viewMode !== 'list') {
      this.viewMode = 'list';
    }
  }

  cancelEdit(): void {
    this.editingUser = null;
    this.editUserGroupIds = '';
  }

  saveEdit(): void {
    if (!this.editingUser) {
      return;
    }

    if (!this.editingUser.fullName.trim() || !this.editingUser.email.trim()) {
      alert('Full name and email are required.');
      return;
    }

    const updatedUser = {
      fullName: this.editingUser.fullName.trim(),
      email: this.editingUser.email.trim(),
      groupIds: this.parseGroupIds(this.editUserGroupIds)
    };

    this.userService.updateUser(this.editingUser.userId, updatedUser).subscribe({
      next: () => {
        this.users = this.users.map((user) =>
          user.userId === this.editingUser?.userId
            ? { ...user, ...updatedUser }
            : user
        );
        this.loadUsers();
        this.cancelEdit();
      },
      error: (err) => {
        console.error(err);
        alert('Could not update user. Check backend connection.');
      }
    });
  }

  parseGroupIds(value: string): number[] {
    return value
      .split(',')
      .map(id => parseInt(id.trim(), 10))
      .filter(id => !Number.isNaN(id) && id > 0);
  }

  addUser(form?: NgForm): void {
    if (!this.newUser.fullName.trim() || !this.newUser.email.trim()) {
      alert('Full name and email are required.');
      return;
    }

    const userToAdd = {
      fullName: this.newUser.fullName.trim(),
      email: this.newUser.email.trim(),
      groupIds: this.parseGroupIds(this.newUser.groupIds)
    };

    this.userService.addUser(userToAdd).subscribe({
      next: () => {
        alert('User successfully added');
        // ✅ Reload from DB to get REAL ID
        this.loadUsers();

        // Reset form
        this.newUser = {
          fullName: '',
          email: '',
          groupIds: ''
        };

        if (form) {
          form.resetForm();
        }
      },
      error: (err) => {
        console.error(err);
        alert('Could not add user. Check if email already exists or backend is running.');
      }
    });
  }

  deleteUser(id: number): void {
    const confirmed = confirm('Are you sure you want to delete this user?');

    if (!confirmed) {
      return;
    }

    this.userService.deleteUser(id).subscribe({
      next: () => {
        // ✅ Close edit panel immediately
        this.cancelEdit();
        // ✅ Reload users from backend to ensure UI is in sync
        this.loadUsers();
      },
      error: (err) => {
        console.error(err);
        alert('Could not delete user. This user may be connected to other data.');
      }
    });
  }

  trackByUserId(index: number, user: User): number {
    return user.userId;
  }
}


