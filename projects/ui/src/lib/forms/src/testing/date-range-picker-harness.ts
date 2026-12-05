import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-date-range-picker>`. */
export class MuiDateRangePickerHarness extends ComponentHarness {
  static hostSelector = 'mui-date-range-picker';

  private readonly _triggers = this.locatorForAll('mui-date-picker [part="trigger"]');

  async getTexts(): Promise<string[]> {
    return Promise.all((await this._triggers()).map(async (t) => (await t.text()).trim()));
  }

  async open(side: 'start' | 'end'): Promise<void> {
    const trigger = (await this._triggers())[side === 'start' ? 0 : 1];
    if (!trigger) throw new Error(`MuiDateRangePickerHarness: no ${side} trigger`);
    await trigger.click();
  }
}
