import { Component } from '@angular/core';
import { LegalPageComponent } from '../legal/legal-page.component';
import { PRIVACY } from '../legal/legal.data';

@Component({
  selector: 'app-politica-privacidad',
  standalone: true,
  imports: [LegalPageComponent],
  template: '<app-legal-page [doc]="doc" />'
})
export class PoliticaPrivacidad {
  readonly doc = PRIVACY;
}
