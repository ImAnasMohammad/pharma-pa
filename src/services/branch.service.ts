import { BranchRepository, Branch } from '@/repositories/branch.repository';
import { AuditService } from './audit.service';

export const BranchService = {
  async getAllBranches() {
    return await BranchRepository.findAll();
  },

  async getBranchById(id: number) {
    return await BranchRepository.findById(id);
  },

  async createBranch(userId: number, branchData: Partial<Branch>) {
    const branchId = await BranchRepository.create(branchData);
    await AuditService.log(userId, 'CREATE', 'branch', branchId);
    return branchId;
  },

  async updateBranch(userId: number, id: number, branchData: Partial<Branch>) {
    await BranchRepository.update(id, branchData);
    await AuditService.log(userId, 'UPDATE', 'branch', id);
  },

  async deleteBranch(userId: number, id: number) {
    await BranchRepository.delete(id);
    await AuditService.log(userId, 'DELETE', 'branch', id);
  }
};
