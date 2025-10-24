import {inject, Injectable, signal} from '@angular/core';
import {FirestoreService, UUID} from './firestore.service';
import {BehaviorSubject, from, of, take} from 'rxjs';
import {catchError, tap} from 'rxjs/operators';

export interface Tag {
  id: UUID
  name: string
}

@Injectable({
  providedIn: 'root'
})
export class TagService {

  private firestore = inject(FirestoreService)
  private collectionName = 'tags'

  tags = signal<Tag[]>([])
  selectedTags = signal<Tag[]>([])

  tagIdsFilter = new BehaviorSubject<UUID[]>([])

  getAllTags() {
    return from(this.firestore.getAllItems<Tag>(this.collectionName)).pipe(
      take(1),
      tap((tags) => {
        console.log('Все теги были успешно получены')
        this.tags.set(tags)
      }),
      catchError((error) => {
        console.log(`Произошла ошибка при получении тегов: ${error.message}`);
        return of();
      })
    )
  }

  createTag(tag: Tag) {
    return from(this.firestore.addItem(this.collectionName, tag)).pipe(
      take(1),
      tap(() => {
        console.log('Тег был успешно создан')
      }),
      catchError((error) => {
        console.log(`Произошла ошибка при создании тега: ${error.message}`);
        return of();
      })
    )
  }
}
