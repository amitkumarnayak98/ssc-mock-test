import { TestBed } from '@angular/core/testing';

import { AuthBff } from './auth-bff';

describe('AuthBff', () => {
  let service: AuthBff;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthBff);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
