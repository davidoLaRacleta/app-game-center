import { TestBed } from '@angular/core/testing';
import { createFakeGame } from '../testing';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  let service: ProfileService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(ProfileService);
  });

  it('creates an active player with a clean name', () => {
    service.create('  Maximilienne-Rose ', 'owl');
    expect(service.active()).toEqual({ id: '1', name: 'Maximilienne', avatarId: 'owl', stars: {} });
  });

  it('refuses an empty name', () => {
    service.create('   ', 'owl');
    expect(service.profiles()).toEqual([]);
    expect(service.active()).toBeUndefined();
  });

  it('gives unique ids, even to players with the same name', () => {
    for (let i = 0; i < 12; i++) {
      service.create('Zoé', 'cat');
    }
    expect(new Set(service.profiles().map(({ id }) => id)).size).toBe(12);
  });

  it('finds players again after reopening, but asks who is playing', () => {
    service.create('Zoé', 'cat');
    service.recordStars('fake', 'first', 'easy', 2);
    TestBed.resetTestingModule();
    service = TestBed.inject(ProfileService);
    expect(service.active()).toBeUndefined();
    service.select('1');
    expect(service.stars('fake', 'first', 'easy')).toBe(2);
  });

  it('keeps the best result of each level', () => {
    service.create('Zoé', 'cat');
    service.recordStars('fake', 'first', 'easy', 2);
    service.recordStars('fake', 'first', 'easy', 1);
    expect(service.stars('fake', 'first', 'easy')).toBe(2);
    service.recordStars('fake', 'first', 'easy', 3);
    expect(service.stars('fake', 'first', 'easy')).toBe(3);
    expect(service.stars('fake', 'first', 'medium')).toBe(0);
  });

  it('adds up the modes and levels of one game', () => {
    service.create('Zoé', 'cat');
    service.recordStars('fake', 'first', 'easy', 3);
    service.recordStars('fake', 'second', 'medium', 2);
    service.recordStars('other', 'first', 'easy', 3);
    expect(service.totalStars(createFakeGame().definition)).toBe(5);
  });

  it('separates the stars of each player', () => {
    service.create('Zoé', 'cat');
    service.recordStars('fake', 'first', 'easy', 3);
    service.create('Tom', 'dog');
    expect(service.stars('fake', 'first', 'easy')).toBe(0);
    service.recordStars('fake', 'first', 'easy', 1);
    service.select('1');
    expect(service.stars('fake', 'first', 'easy')).toBe(3);
  });
});
