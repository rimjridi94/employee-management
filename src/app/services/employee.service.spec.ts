import { TestBed } from '@angular/core/testing';
import { EmployeeService } from './employee.service';
import { Employee } from '../models/employee.model';

describe('EmployeeService', () => {
  let service: EmployeeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmployeeService);
  });

  describe('Initialisation', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should have employees loaded', () => {
      expect(service.employees().length).toBeGreaterThan(0);
    });

    it('should not have a selected employee initially', () => {
      expect(service.selectedEmployee()).toBeNull();
    });
  });

  describe('getEmployeeAvatars()', () => {
    it('should return at most 5 employee avatars', () => {
      const avatars = service.getEmployeeAvatars();
      expect(avatars.length).toBeLessThanOrEqual(5);
    });

    it('should return avatars with correct structure', () => {
      const avatars = service.getEmployeeAvatars();
      if (avatars.length > 0) {
        expect(avatars[0].id).toBeDefined();
        expect(avatars[0].name).toBeDefined();
        expect(avatars[0].avatar).toBeDefined();
        expect(typeof avatars[0].id).toBe('number');
        expect(typeof avatars[0].name).toBe('string');
        expect(typeof avatars[0].avatar).toBe('string');
      }
    });

    it('should format employee name correctly', () => {
      const avatars = service.getEmployeeAvatars();
      if (avatars.length > 0) {
        const employee = service.employees()[0];
        expect(avatars[0].name).toBe(`${employee.firstName} ${employee.lastName}`);
      }
    });
  });

  describe('getEmployeeCount()', () => {
    it('should return correct number of employees', () => {
      const count = service.getEmployeeCount();
      const actualCount = service.employees().length;
      expect(count).toBe(actualCount);
    });

    it('should return a positive number', () => {
      const count = service.getEmployeeCount();
      expect(count).toBeGreaterThan(0);
    });
  });

  describe('selectEmployee()', () => {
    it('should select an employee', () => {
      const employee = service.employees()[0];
      service.selectEmployee(employee);
      expect(service.selectedEmployee()).toEqual(employee);
    });

    it('should update selected employee when called multiple times', () => {
      const employees = service.employees();
      if (employees.length >= 2) {
        service.selectEmployee(employees[0]);
        expect(service.selectedEmployee()).toEqual(employees[0]);

        service.selectEmployee(employees[1]);
        expect(service.selectedEmployee()).toEqual(employees[1]);
      }
    });
  });

  describe('getEmployeeById()', () => {
    it('should find existing employee by id', () => {
      const firstEmployee = service.employees()[0];
      const found = service.getEmployeeById(firstEmployee.id);
      expect(found).toEqual(firstEmployee);
    });

    it('should return undefined for non-existent id', () => {
      const found = service.getEmployeeById(999999);
      expect(found).toBeUndefined();
    });

    it('should return correct employee among multiple', () => {
      const employees = service.employees();
      if (employees.length >= 3) {
        const targetEmployee = employees[2];
        const found = service.getEmployeeById(targetEmployee.id);
        expect(found?.id).toBe(targetEmployee.id);
        expect(found?.firstName).toBe(targetEmployee.firstName);
        expect(found?.lastName).toBe(targetEmployee.lastName);
      }
    });
  });
});
