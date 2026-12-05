import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-timeline>`. */
export class MuiTimelineHarness extends ComponentHarness {
  static hostSelector = 'mui-timeline';

  async getText(): Promise<string> {
    return (await this.host()).text();
  }
}
