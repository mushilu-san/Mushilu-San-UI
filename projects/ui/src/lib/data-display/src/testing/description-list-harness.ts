import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-description-list>`. */
export class MuiDescriptionListHarness extends ComponentHarness {
  static hostSelector = 'mui-description-list';

  async getText(): Promise<string> {
    return (await this.host()).text();
  }
}
