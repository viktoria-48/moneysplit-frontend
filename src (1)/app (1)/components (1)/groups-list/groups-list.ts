import { Component, OnInit } from '@angular/core';
import { GroupService } from '../../services/group.service';
import { UserService } from '../../services/user.service';
import { Group } from '../../models/group';
import { User } from '../../models/user';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-groups-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './groups-list.html',
  styleUrl: './groups-list.css'
})
export class GroupsList implements OnInit {

  groups: Group[] = [];
  users: User[] = [];
  groupsLoaded = false;
  usersLoaded = false;
  successMessage = '';
  groupError: string | null = null;
  userError: string | null = null;

  newGroup = {
    groupName: '',
    memberIds: '' // comma-separated user IDs
  };

  selectedMembers: number[] = [];
  viewMode: 'list' | 'add' = 'list';
  editingGroup: Group | null = null;
  editingMemberIds = '';

  constructor(
    private groupService: GroupService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.groupsLoaded = false;
    this.usersLoaded = false;
    this.groupError = null;
    this.userError = null;
    this.viewMode = 'list';
    this.loadGroups();
    this.loadUsers();
  }

  loadGroups(): void {
    this.groupError = null;
    this.groupsLoaded = false;

    this.groupService.getGroups().subscribe({
      next: (data) => {
        this.groups = [...data];
        this.groupsLoaded = true;
      },
      error: () => {
        this.groupError = 'Failed to load groups. Check backend connection.';
        this.groupsLoaded = true;
      }
    });
  }

  loadUsers(): void {
    this.userError = null;
    this.usersLoaded = false;

    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users = [...data];
        this.usersLoaded = true;
      },
      error: () => {
        this.userError = 'Failed to load users. Check backend connection.';
        this.usersLoaded = true;
      }
    });
  }

  showAddGroup(): void {
    this.viewMode = 'add';
    this.editingGroup = null;
    this.newGroup = { groupName: '', memberIds: '' };
    this.selectedMembers = [];
  }

  showGroups(): void {
    this.viewMode = 'list';
    this.editingGroup = null;
    if (!this.groupsLoaded) {
      this.loadGroups();
    }
  }

  toggleMember(userId: number): void {
    const index = this.selectedMembers.indexOf(userId);
    if (index > -1) {
      this.selectedMembers.splice(index, 1);
    } else {
      this.selectedMembers.push(userId);
    }
  }

  isMemberSelected(userId: number): boolean {
    return this.selectedMembers.includes(userId);
  }

  addGroup(): void {
    if (!this.newGroup.groupName.trim()) {
      alert('Group name is required.');
      return;
    }

    const groupToAdd = {
      groupName: this.newGroup.groupName.trim(),
      memberIds: this.selectedMembers
    };

    this.groupService.addGroup(groupToAdd).subscribe({
      next: () => {
        this.successMessage = '✅ New group created successfully!';
        this.groupError = null;
        this.newGroup = { groupName: '', memberIds: '' };
        this.selectedMembers = [];
        this.loadGroups();
        this.viewMode = 'list';
      },
      error: () => {
        this.successMessage = '';
        this.groupError = 'Could not add group. Check backend connection.';
      }
    });
  }

  startEdit(group: Group): void {
    this.editingGroup = { ...group, memberIds: [...group.memberIds] };
    this.editingMemberIds = group.memberIds.join(', ');
    if (this.viewMode !== 'list') {
      this.viewMode = 'list';
    }
  }

  cancelEdit(): void {
    this.editingGroup = null;
    this.editingMemberIds = '';
  }

  saveEdit(): void {
    if (!this.editingGroup) {
      return;
    }

    if (!this.editingGroup.groupName.trim()) {
      alert('Group name is required.');
      return;
    }

    const memberIds = this.parseMemberIds(this.editingMemberIds);
    if (memberIds.length === 0) {
      alert('Please select at least one member.');
      return;
    }

    const updatedGroup = {
      groupName: this.editingGroup.groupName.trim(),
      memberIds: memberIds
    };

    this.groupService.updateGroup(this.editingGroup.groupId, updatedGroup).subscribe({
      next: () => {
        this.loadGroups();
        this.cancelEdit();
      },
      error: () => {
        alert('Could not update group. Check backend connection.');
      }
    });
  }

  deleteGroup(id: number): void {
    const confirmed = confirm('Are you sure you want to delete this group?');

    if (!confirmed) {
      return;
    }

    this.groupService.deleteGroup(id).subscribe({
      next: () => {
        this.cancelEdit();
        this.loadGroups();
      },
      error: () => {
        alert('Could not delete group. Check backend connection.');
      }
    });
  }

  parseMemberIds(value: string): number[] {
    return value
      .split(',')
      .map(id => parseInt(id.trim(), 10))
      .filter(id => !Number.isNaN(id) && id > 0);
  }

  getUserName(userId: number): string {
    const user = this.users.find(u => u.userId === userId);
    return user ? user.fullName : `User ${userId}`;
  }

  trackByUserId(index: number, user: User): number {
    return user.userId;
  }

  trackByGroupId(index: number, group: Group): number {
    return group.groupId;
  }
}
