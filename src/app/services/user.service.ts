import {computed, inject, Injectable, signal} from '@angular/core';
import {catchError, finalize, take, tap} from 'rxjs/operators';
import {from, map, of, switchMap} from 'rxjs';
import {FirestoreService, UUID} from './firestore.service';

export interface UserProfile {
  id: UUID
  avatarUrl: string | null
  username: string
  createdAt: number
  updatedAt: number
}

export const defaultAvatarUrl = '/favicon.ico'

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private firestore = inject(FirestoreService)
  private collectionName = 'user-profiles'

  getDistinctUserProfilesByIds(ids: UUID[]) {
    return from(this.firestore.getItemsByFilters<UserProfile>(this.collectionName, [{
      field: 'id',
      operator: 'in',
      value: [...new Set(ids)]
    }])).pipe(
      take(1),
      tap(() => console.log('Пользователи для комментариев получены успешно')),
      catchError(error => {
        console.log(`Произошла ошибка при получении пользователей для комментариев: ${error.message}`);
        return of();
      })
    )
  }

  getUserProfileById(userId: UUID) {
    return from(this.firestore.getItemsByFilters<UserProfile>(this.collectionName, [{
      field: 'id',
      operator: '==',
      value: userId
    }])).pipe(
      take(1),
      map(profiles => profiles[0]),
      tap(() => console.log('Профиль пользователя был успешно получен')),
      catchError((error) => {
        console.log(`Произошла ошибка при получении информации о пользователе: ${error.message}`);
        return of();
      })
    )
  }

  createUserProfile(userProfile: UserProfile) {
    return from(this.firestore.addItem(this.collectionName, userProfile)).pipe(
      take(1),
      tap(() => console.log('Профиль текущего пользователя был успешно создан')),
      catchError((error) => {
        console.log(`Произошла ошибка при создании профиля текущего пользователя: ${error.message}`);
        return of();
      })
    )
  }

  updateUserProfile(userProfile: UserProfile) {
    return from(this.firestore.updateItem(this.collectionName, userProfile.id, {
      ...userProfile,
      updatedAt: Date.now().toLocaleString('ru')
    })).pipe(
      take(1),
      tap(() => console.log('Профиль текущего пользователя был успешно обновлен')),
      catchError((error) => {
        console.log(`Произошла ошибка при обновлении профиля текущего пользователя: ${error.message}`);
        return of();
      })
    )
  }
}
