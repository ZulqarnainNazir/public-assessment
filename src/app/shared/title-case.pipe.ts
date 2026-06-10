import { Pipe, PipeTransform } from '@angular/core';

/** Converts 'in_maintenance' → 'In Maintenance' */
@Pipe({ name: 'titleCase', standalone: true, pure: true })
export class TitleCasePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '';
    return value
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}
