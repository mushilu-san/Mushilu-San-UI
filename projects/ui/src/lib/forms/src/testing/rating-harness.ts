import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-rating>`. */
export class MuiRatingHarness extends ComponentHarness {
  static hostSelector = 'mui-rating';

  private readonly _stars = this.locatorForAll('[part="star"]');

  async getValue(): Promise<number> {
    return Number(await (await this.host()).getAttribute('aria-valuenow'));
  }

  async clickStar(index: number): Promise<void> {
    const star = (await this._stars())[index];
    if (!star) throw new Error(`MuiRatingHarness: no star ${index}`);
    await star.click();
  }
}
