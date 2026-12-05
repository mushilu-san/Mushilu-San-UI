import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-page-header>`. */
export class MuiPageHeaderHarness extends ComponentHarness {
  static hostSelector = 'mui-page-header';

  async getText(): Promise<string> {
    return (await this.host()).text();
  }
}
