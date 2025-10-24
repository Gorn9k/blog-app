import {inject, Injectable, signal} from '@angular/core';
import {Router} from '@angular/router';
import {Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut} from '@angular/fire/auth';
import {from, map, of, take} from 'rxjs';
import {catchError, tap} from 'rxjs/operators';
import {FirestoreService, UUID} from './firestore.service';

export interface UserInfo {
  id: UUID
  username: string
  avatarUrl: string | null
}

interface RegistrationInfo {
  id: UUID
  uid: string
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private auth = inject(Auth);
  private firestore = inject(FirestoreService)
  private router = inject(Router);

  private collectionName = 'authIds-userIds'

  info = signal<UserInfo | null>(null)

  createAuthInfo(authInfo: RegistrationInfo) {
    return from(this.firestore.addItem(this.collectionName, authInfo)).pipe(
      take(1),
      tap(() => console.log('Сохранение информации о регистрации прошло успешно')),
      catchError(error => {
        console.log(`Произошла ошибка при завершении регистрации: ${error.message}`)
        localStorage.removeItem('uid')
        this.router.navigate(['login']);
        return of();
      })
    )
  }

  getRegistrationInfoByUID(uid: string) {
    return from(this.firestore.getItemsByFilters<RegistrationInfo>(this.collectionName, [{
      field: 'uid',
      operator: '==',
      value: uid
    }])).pipe(
      take(1),
      map(infos => infos[0]),
      tap(() => console.log('Информация о регистрации успешно получена')),
      catchError(error => {
        console.log(`Произошла ошибка при получении информации о регистрации: ${error.message}`)
        localStorage.removeItem('uid')
        this.router.navigate(['login']);
        return of();
      })
    )
  }

  login(email: string, password: string) {
    return from(signInWithEmailAndPassword(this.auth, email, password)).pipe(
      take(1),
      tap((userCredential) => {
        console.log('Пользователь успешно авторизован')
        localStorage.setItem('uid', userCredential.user.uid);
      }),
      map(userCredential => userCredential.user.uid),
      catchError((error) => {
        console.log(`Произошла ошибка при авторизации пользователя: ${error.message}`)
        this.router.navigate(['login']);
        return of();
      })
    )
  }

  register(email: string, password: string) {
    return from(createUserWithEmailAndPassword(this.auth, email, password)).pipe(
      take(1),
      tap(() => {
        console.log('Пользователь успешно зарегистрирован')
      }),
      map(userCredential => userCredential.user.uid),
      catchError((error) => {
        console.log(`Произошла ошибка при регистрации пользователя: ${error.message}`)
        this.router.navigate(['registration']);
        return of();
      })
    )
  }

  logout() {
    return from(signOut(this.auth)).pipe(
      take(1),
      tap(() => {
        console.log('Вы успешно вышли из профиля')
        localStorage.removeItem('uid');
        this.info.set(null)
        this.router.navigate(['login']);
      }),
      catchError((error) => {
        console.log(`При выходе из профиля произошла ошибка: ${error.message}`)
        return of();
      }))
  }
}
