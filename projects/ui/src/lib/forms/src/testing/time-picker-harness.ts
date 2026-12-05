import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-time-picker>`. */
export class MuiTimePickerHarness extends ComponentHarness {
  static hostSelector = 'mui-time-picker';

  private readonly _hour = this.locatorFor('[part="hour"]');
  private readonly _minute = this.locatorFor('[part="minute"]');

  async getValue(): Promise<string> {
    const hour = await (await this._hour()).getProperty<string>('value');
    const minute = await (await this._minute()).getProperty<string>('value');
    return hour && minute ? `${hour}:${minute}` : '';
  }
}
