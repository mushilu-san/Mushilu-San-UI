import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FileUpload } from '@mushilu-san/ui/forms';

@Component({
  selector: 'docs-file-upload-basic-demo',
  imports: [FileUpload],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-file-upload multiple accept="image/*,.pdf" maxSize="5242880"
    >Images or PDF, up to 5 MB</mui-file-upload
  >`,
})
export class FileUploadBasicDemo {}
