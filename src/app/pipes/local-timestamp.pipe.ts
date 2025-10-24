import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,
  name: 'localTimestamp'
})
export class LocalTimestampPipe implements PipeTransform {

  transform(milliseconds: number): string {
    return new Date(milliseconds).toLocaleString();
  }

}
