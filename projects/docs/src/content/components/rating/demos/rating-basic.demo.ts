import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Rating } from '@mushilu-san/ui/forms';

@Component({
  selector: 'docs-rating-basic-demo',
  imports: [Rating],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-rating label="Your rating" half />`,
})
export class RatingBasicDemo {}
