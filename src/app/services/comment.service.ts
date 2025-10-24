import {inject, Injectable} from '@angular/core';
import {FirestoreService, UUID} from './firestore.service';
import {from, of, take} from 'rxjs';
import {catchError, tap} from 'rxjs/operators';

export interface Comment {
  id: UUID
  content: string
  userId: UUID
  postId: UUID
  createdAt: number
  updatedAt: number
}

@Injectable({
  providedIn: 'root'
})
export class CommentService {

  private firestore = inject(FirestoreService)
  private collectionName = 'comments'

  getCommentsByPostId(postId: UUID) {
    return from(this.firestore.getItemsByFilters<Comment>(this.collectionName, [
      {
        field: 'postId',
        operator: '==',
        value: postId
      }
    ])).pipe(
      take(1),
      tap((comments) => {
        console.log('Комментарии к посту успешно получены')
      }),
      catchError((error) => {
        console.log(`Произошла ошибка при получении комментариев к посту: ${error.message}`);
        return of();
      }),
    )
  }

  createComment(comment: Comment) {
    return from(this.firestore.addItem(this.collectionName, comment)).pipe(
      take(1),
      tap(() => {
        console.log('Комментарий к посту успешно создан')
      }),
      catchError((error) => {
        console.log(`Произошла ошибка при создании комментария к посту: ${error.message}`);
        return of();
      })
    )
  }

  // updateComment(comment: Comment) {
  //   from(this.firestore.updateItem(this.collectionName, comment.id, comment)).pipe(
  //     take(1),
  //     tap(() => {
  //       console.log('Комментарий к посту успешно обновлен')
  //
  //     }),
  //     catchError((error) => {
  //       console.log(`Произошла ошибка при обновлении комментария к посту: ${error}`);
  //       return of();
  //     })
  //   ).subscribe(_ =>
  //     this.comments.update(comments =>
  //       this.sortComments([...comments.filter(value => value.id !== comment.id), comment])))
  // }
  //
  // deleteComment(comment: Comment) {
  //   from(this.firestore.deleteItem(this.collectionName, comment.id)).pipe(
  //     take(1),
  //     tap(() => console.log('Комментарий к посту был успешно удален')),
  //     catchError((error) => {
  //       console.log(`Произошла ошибка при удалении комментария к посту: ${error}`);
  //       return of();
  //     })
  //   ).subscribe()
  // }
}
