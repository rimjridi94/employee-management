# Guide des Tests Unitaires - Employee Management

## Table des matières
1. [Introduction](#introduction)
2. [Configuration](#configuration)
3. [Lancer les tests](#lancer-les-tests)
4. [Structure d'un test](#structure-dun-test)
5. [Tester les Services](#tester-les-services)
6. [Tester les Composants](#tester-les-composants)
7. [Bonnes pratiques](#bonnes-pratiques)
8. [Exemples complets](#exemples-complets)

---

## Introduction

Ce projet utilise:
- **Jasmine** - Framework de test BDD (Behavior Driven Development)
- **Karma** - Test runner qui exécute les tests dans un navigateur
- **Angular Testing Utilities** - Outils fournis par Angular pour faciliter les tests

## Configuration

La configuration est déjà en place dans votre projet:
- `karma.conf.js` - Configuration de Karma
- `package.json` - Script `npm test` configuré
- Fichiers `.spec.ts` - Fichiers de test à côté de chaque composant/service

## Lancer les tests

### Lancer tous les tests
```bash
npm test
# ou
ng test
```

### Lancer les tests en mode headless (CI/CD)
```bash
ng test --browsers=ChromeHeadless --watch=false
```

### Lancer les tests avec couverture de code
```bash
ng test --code-coverage
```
Les résultats seront dans le dossier `coverage/`

---

## Structure d'un test

### Anatomie d'un fichier de test

```typescript
import { TestBed } from '@angular/core/testing';
import { MonService } from './mon-service';

// Suite de tests (groupe de tests liés)
describe('MonService', () => {
  let service: MonService;

  // Configuration avant chaque test
  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MonService);
  });

  // Cas de test individuel
  it('devrait créer le service', () => {
    expect(service).toBeTruthy();
  });

  // Autre cas de test
  it('devrait retourner le bon résultat', () => {
    const result = service.maMethode();
    expect(result).toBe('valeur attendue');
  });
});
```

### Matchers Jasmine courants

```typescript
expect(value).toBe(expected);           // ===
expect(value).toEqual(expected);        // Comparaison profonde
expect(value).toBeTruthy();             // Vérifie que c'est vrai
expect(value).toBeFalsy();              // Vérifie que c'est faux
expect(value).toBeNull();               // Vérifie null
expect(value).toBeUndefined();          // Vérifie undefined
expect(value).toBeDefined();            // Vérifie défini
expect(array).toContain(item);          // Vérifie présence dans tableau
expect(value).toBeGreaterThan(n);       // >
expect(value).toBeLessThan(n);          // <
expect(fn).toThrow();                   // Vérifie qu'une erreur est lancée
expect(fn).toHaveBeenCalled();          // Vérifie qu'un spy a été appelé
```

---

## Tester les Services

### Exemple basique - EmployeeService

```typescript
import { TestBed } from '@angular/core/testing';
import { EmployeeService } from './employee.service';
import { Employee } from '../models/employee.model';

describe('EmployeeService', () => {
  let service: EmployeeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmployeeService);
  });

  it('devrait être créé', () => {
    expect(service).toBeTruthy();
  });

  it('devrait retourner le nombre d\'employés', () => {
    const count = service.getEmployeeCount();
    expect(count).toBeGreaterThan(0);
  });

  it('devrait retourner les avatars des 5 premiers employés', () => {
    const avatars = service.getEmployeeAvatars();
    expect(avatars.length).toBeLessThanOrEqual(5);
    expect(avatars[0].id).toBeDefined();
    expect(avatars[0].name).toBeDefined();
    expect(avatars[0].avatar).toBeDefined();
  });

  it('devrait sélectionner un employé', () => {
    const mockEmployee: Employee = {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      position: 'Developer',
      avatar: 'avatar.jpg',
      birthDate: '1990-01-01',
      city: 'Paris',
      postalCode: '75001',
      country: 'France',
      gender: 'Homme',
      disability: false,
      matricules: [],
      authorizations: [],
      coordinates: [],
      diplomas: []
    };

    service.selectEmployee(mockEmployee);
    expect(service.selectedEmployee()).toEqual(mockEmployee);
  });

  it('devrait trouver un employé par ID', () => {
    const employees = service.employees();
    if (employees.length > 0) {
      const firstEmployee = employees[0];
      const found = service.getEmployeeById(firstEmployee.id);
      expect(found).toEqual(firstEmployee);
    }
  });

  it('devrait retourner undefined pour un ID inexistant', () => {
    const found = service.getEmployeeById(99999);
    expect(found).toBeUndefined();
  });
});
```

### Tester un service avec dépendances

```typescript
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MonService } from './mon-service';

describe('MonService avec HttpClient', () => {
  let service: MonService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [MonService]
    });
    service = TestBed.inject(MonService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Vérifie qu'il n'y a pas de requêtes en attente
  });

  it('devrait récupérer les données via HTTP', () => {
    const mockData = [{ id: 1, name: 'Test' }];

    service.getData().subscribe(data => {
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne('/api/data');
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });
});
```

---

## Tester les Composants

### Composant basique

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmployeeListComponent } from './employee-list.component';
import { EmployeeService } from '../../services/employee.service';

describe('EmployeeListComponent', () => {
  let component: EmployeeListComponent;
  let fixture: ComponentFixture<EmployeeListComponent>;
  let service: EmployeeService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeListComponent] // Composant standalone
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeListComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(EmployeeService);
    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  it('devrait afficher la liste des employés', () => {
    const compiled = fixture.nativeElement;
    const employeeElements = compiled.querySelectorAll('.employee-item');
    expect(employeeElements.length).toBeGreaterThan(0);
  });

  it('devrait appeler le service lors de la sélection', () => {
    spyOn(service, 'selectEmployee');
    const mockEmployee = service.employees()[0];

    component.onSelectEmployee(mockEmployee);

    expect(service.selectEmployee).toHaveBeenCalledWith(mockEmployee);
  });
});
```

### Tester les interactions utilisateur

```typescript
it('devrait gérer le clic sur un bouton', () => {
  const button = fixture.nativeElement.querySelector('button');
  spyOn(component, 'handleClick');

  button.click();

  expect(component.handleClick).toHaveBeenCalled();
});

it('devrait mettre à jour le champ de recherche', () => {
  const input = fixture.nativeElement.querySelector('input');

  input.value = 'Jean';
  input.dispatchEvent(new Event('input'));
  fixture.detectChanges();

  expect(component.searchTerm()).toBe('Jean');
});
```

### Mocker un service

```typescript
describe('Composant avec service mocké', () => {
  let mockEmployeeService: jasmine.SpyObj<EmployeeService>;

  beforeEach(async () => {
    // Créer un mock du service
    mockEmployeeService = jasmine.createSpyObj('EmployeeService', [
      'getEmployeeCount',
      'selectEmployee',
      'getEmployeeById'
    ]);

    // Configurer les valeurs de retour
    mockEmployeeService.getEmployeeCount.and.returnValue(10);

    await TestBed.configureTestingModule({
      imports: [MonComposant],
      providers: [
        { provide: EmployeeService, useValue: mockEmployeeService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MonComposant);
    component = fixture.componentInstance;
  });

  it('devrait utiliser le service mocké', () => {
    component.loadData();
    expect(mockEmployeeService.getEmployeeCount).toHaveBeenCalled();
  });
});
```

---

## Bonnes pratiques

### 1. Organisation des tests
- Un fichier `.spec.ts` par fichier source
- Grouper les tests liés avec `describe`
- Nommer clairement les tests avec `it('devrait...')`

### 2. Tests indépendants
```typescript
// Chaque test doit être indépendant
beforeEach(() => {
  // Réinitialiser l'état avant chaque test
});

afterEach(() => {
  // Nettoyer après chaque test si nécessaire
});
```

### 3. Tester un comportement, pas l'implémentation
```typescript
// Mauvais - teste l'implémentation
it('devrait appeler la méthode privée', () => {
  // Ne testez pas les méthodes privées
});

// Bon - teste le comportement
it('devrait retourner les employés filtrés par nom', () => {
  const result = service.filterByName('Jean');
  expect(result[0].firstName).toBe('Jean');
});
```

### 4. Utiliser AAA (Arrange-Act-Assert)
```typescript
it('devrait calculer correctement', () => {
  // Arrange - Préparer
  const input = 5;

  // Act - Agir
  const result = service.calculate(input);

  // Assert - Vérifier
  expect(result).toBe(25);
});
```

### 5. Tester les cas limites
```typescript
it('devrait gérer un tableau vide', () => {
  const result = service.process([]);
  expect(result).toEqual([]);
});

it('devrait gérer les valeurs null', () => {
  const result = service.process(null);
  expect(result).toBeNull();
});
```

---

## Exemples complets

### Test complet d'un service avec Signals

```typescript
import { TestBed } from '@angular/core/testing';
import { EmployeeService } from './employee.service';
import { Employee } from '../models/employee.model';

describe('EmployeeService - Tests complets', () => {
  let service: EmployeeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmployeeService);
  });

  describe('Initialisation', () => {
    it('devrait être créé', () => {
      expect(service).toBeTruthy();
    });

    it('devrait avoir des employés au démarrage', () => {
      expect(service.employees().length).toBeGreaterThan(0);
    });

    it('ne devrait pas avoir d\'employé sélectionné au démarrage', () => {
      expect(service.selectedEmployee()).toBeNull();
    });
  });

  describe('getEmployeeAvatars()', () => {
    it('devrait retourner au maximum 5 avatars', () => {
      const avatars = service.getEmployeeAvatars();
      expect(avatars.length).toBeLessThanOrEqual(5);
    });

    it('chaque avatar devrait avoir les propriétés requises', () => {
      const avatars = service.getEmployeeAvatars();
      avatars.forEach(avatar => {
        expect(avatar.id).toBeDefined();
        expect(avatar.name).toBeDefined();
        expect(avatar.avatar).toBeDefined();
        expect(typeof avatar.id).toBe('number');
        expect(typeof avatar.name).toBe('string');
        expect(typeof avatar.avatar).toBe('string');
      });
    });
  });

  describe('getEmployeeCount()', () => {
    it('devrait retourner le nombre correct d\'employés', () => {
      const count = service.getEmployeeCount();
      const actualCount = service.employees().length;
      expect(count).toBe(actualCount);
    });
  });

  describe('selectEmployee()', () => {
    it('devrait sélectionner un employé', () => {
      const employee = service.employees()[0];
      service.selectEmployee(employee);
      expect(service.selectedEmployee()).toEqual(employee);
    });

    it('devrait permettre de changer l\'employé sélectionné', () => {
      const employees = service.employees();
      service.selectEmployee(employees[0]);
      expect(service.selectedEmployee()).toEqual(employees[0]);

      service.selectEmployee(employees[1]);
      expect(service.selectedEmployee()).toEqual(employees[1]);
    });
  });

  describe('getEmployeeById()', () => {
    it('devrait trouver un employé existant', () => {
      const firstEmployee = service.employees()[0];
      const found = service.getEmployeeById(firstEmployee.id);
      expect(found).toEqual(firstEmployee);
    });

    it('devrait retourner undefined pour un ID inexistant', () => {
      const found = service.getEmployeeById(999999);
      expect(found).toBeUndefined();
    });

    it('devrait retourner le bon employé parmi plusieurs', () => {
      const employees = service.employees();
      if (employees.length >= 3) {
        const thirdEmployee = employees[2];
        const found = service.getEmployeeById(thirdEmployee.id);
        expect(found?.id).toBe(thirdEmployee.id);
        expect(found?.firstName).toBe(thirdEmployee.firstName);
      }
    });
  });
});
```

### Test complet d'un composant

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmployeeListComponent } from './employee-list.component';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.model';

describe('EmployeeListComponent - Tests complets', () => {
  let component: EmployeeListComponent;
  let fixture: ComponentFixture<EmployeeListComponent>;
  let service: EmployeeService;
  let compiled: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeListComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeListComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(EmployeeService);
    compiled = fixture.nativeElement;
    fixture.detectChanges();
  });

  describe('Initialisation', () => {
    it('devrait créer le composant', () => {
      expect(component).toBeTruthy();
    });

    it('devrait charger les employés du service', () => {
      expect(component.employees).toBeDefined();
    });
  });

  describe('Affichage', () => {
    it('devrait afficher le titre', () => {
      const title = compiled.querySelector('h2');
      expect(title?.textContent).toContain('Employés');
    });

    it('devrait afficher la liste des employés', () => {
      const employeeElements = compiled.querySelectorAll('.employee-item');
      expect(employeeElements.length).toBeGreaterThan(0);
    });
  });

  describe('Interactions', () => {
    it('devrait sélectionner un employé au clic', () => {
      spyOn(service, 'selectEmployee');
      const employee = service.employees()[0];

      component.onSelectEmployee(employee);

      expect(service.selectEmployee).toHaveBeenCalledWith(employee);
    });
  });
});
```

---

## Commandes utiles

```bash
# Lancer les tests
npm test

# Lancer les tests avec couverture
ng test --code-coverage

# Lancer les tests une seule fois (sans watch)
ng test --watch=false

# Lancer en mode headless
ng test --browsers=ChromeHeadless

# Voir la couverture dans le navigateur
ng test --code-coverage
# Puis ouvrir coverage/index.html
```

---

## Objectifs de couverture

Visez une couverture de code d'au moins:
- 80% pour les lignes de code
- 70% pour les branches
- 80% pour les fonctions

Vérifiez le rapport dans `coverage/index.html` après avoir lancé les tests avec `--code-coverage`.

---

## Ressources

- [Documentation Angular Testing](https://angular.io/guide/testing)
- [Documentation Jasmine](https://jasmine.github.io/)
- [Documentation Karma](https://karma-runner.github.io/)
