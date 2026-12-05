import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-number-input>`. */
export class MuiNumberInputHarness extends ComponentHarness {
  static hostSelector = 'mui-number-input';

  private readonly _input = this.locatorFor('[part="input"]');
  private readonly _up = this.locatorFor('[part="increment"]');
  private readonly _down = this.locatorFor('[part="decrement"]');

  async getText(): Promise<string> {
    return (await this._input()).getProperty<string>('value');
  }

  async increment(): Promise<void> {
    await (await this._up()).click();
  }

  async decrement(): Promise<void> {
    await (await this._down()).click();
  }
}
