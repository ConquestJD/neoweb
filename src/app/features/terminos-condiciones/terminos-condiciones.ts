import { Component } from '@angular/core';
import { LegalPageComponent } from '../legal/legal-page.component';
import { TERMS } from '../legal/legal.data';

@Component({
  selector: 'app-terminos-condiciones',
  standalone: true,
  imports: [LegalPageComponent],
  template: '<app-legal-page [doc]="doc" />'
})
export class TerminosCondiciones {
  readonly doc = TERMS;
}
