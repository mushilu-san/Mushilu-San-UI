import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-list>`. */
export class MuiListHarness extends ComponentHarness {
  static hostSelector = 'mui-list';

  async getText(): Promise<string> {
    return (await this.host()).text();
  }
}
