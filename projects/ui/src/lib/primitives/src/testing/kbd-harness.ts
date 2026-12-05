import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<kbd[muiKbd]>`. */
export class MuiKbdHarness extends ComponentHarness {
  static hostSelector = 'kbd[muiKbd]';

  async getText(): Promise<string> {
    return (await this.host()).text();
  }
}
