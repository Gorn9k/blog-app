import {inject, Injectable, signal} from '@angular/core';
import {FirestoreService, UUID} from './firestore.service';
import {from, of, take} from 'rxjs';
import {catchError, tap} from 'rxjs/operators';
import {FullPost} from '../components/user-posts-container/user-posts-container.component';

export interface Post {
  id: UUID
  title: string
  content: string
  likeUserIds: UUID[]
  userId: UUID
  tagIds: UUID[]
  createdAt: number
  updatedAt: number
}

@Injectable({
  providedIn: 'root'
})
export class PostService {

  private firestore = inject(FirestoreService)
  private collectionName = 'posts'

  posts = signal<FullPost[] | null>(null)

  getAllPosts() {
    return from(this.firestore.getAllItems<Post>(this.collectionName)).pipe(
      take(1),
      tap((posts) => {
        console.log('Все посты были успешно получены')
      }),
      catchError((error) => {
        console.log(`Произошла ошибка при получении постов: ${error.message}`);
        return of();
      })
    )
  }

  getPostsByUserId(userId: UUID) {
    return from(this.firestore.getItemsByFilters<Post>(this.collectionName,
      [
        {
          field: 'userId',
          operator: '==',
          value: userId
        }
      ])).pipe(
      take(1),
      tap((posts) => {
        console.log('Посты пользователя были успешно получены')
      }),
      catchError((error) => {
        console.log(`Произошла ошибка при получении постов пользователя: ${error.message}`);
        return of();
      })
    )
  }

  getPostsByTags(tagIds: UUID[]) {
    if (!tagIds.length)
      return this.getAllPosts()
    return from(this.firestore.getItemsByFilters<Post>(this.collectionName,
      [
        {
          field: 'tagIds',
          operator: 'array-contains-any',
          value: tagIds
        }
      ])).pipe(
      tap((posts) => {
        console.log('Посты по тегам были успешно получены')
      }),
      catchError((error) => {
        console.log(`Произошла ошибка при получении постов по тегам: ${error.message}`);
        return of();
      }))
  }


  createPost(post: Post) {
    return from(this.firestore.addItem(this.collectionName, post)).pipe(
      take(1),
      tap(() => {
        console.log('Пост был успешно создан')
      }),
      catchError((error) => {
        console.log(`Произошла ошибка при создании поста: ${error.message}`);
        return of();
      })
    )
  }

  updatePost(post: Post) {
    return from(this.firestore.updateItem(this.collectionName, post.id, post)).pipe(
      take(1),
      tap(() => {
        console.log('Пост был успешно обновлен')
      }),
      catchError((error) => {
        console.log(`Произошла ошибка при обновлении поста: ${error.message}`);
        return of();
      })
    )
  }

  // deletePost(id: UUID) {
  //   from(this.firestore.deleteItem(this.collectionName, id)).pipe(
  //     take(1),
  //     tap(() => console.log('Пост был успешно удален')),
  //     catchError((error) => {
  //       console.log(`Произошла ошибка при удалении поста: ${error}`);
  //       return of();
  //     })
  //   ).subscribe(_ => this.posts.update(posts =>
  //     this.sortPosts(posts.filter(value => value.id !== id))))
  // }
}
