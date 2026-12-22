import { css, html, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { BaroniStep } from '../../atoms/baroni-step/step.js';

/**
 * `<baroni-stepper>` shows the steps of a multi-step flow (checkout, sign-up, setup) and where the person is in it.
 * It shows progress only: the page moves between steps and updates `current`.
 *
 * @summary Ordered list of baroni-step items with numbered indicators; steps before `current` are complete, the current one has aria-current=step.
 *
 * @attr current - Number of the current step, from 1. Steps before it are complete; 0 means none started, a number past the last step means all are complete. Default 1.
 * @attr orientation - `horizontal` (default) or `vertical`. Use vertical on narrow screens or with long descriptions.
 * @attr label - Accessible name of the list, such as "Checkout progress". Default "Progress" (translate it).
 * @attr step-label - Read before each step's label; `{n}` and `{total}` are replaced. Default "Step {n} of {total}" (translate it).
 * @attr completed-label - Read after the label of a completed step. Default "Completed" (translate it).
 * @attr error-label - Read after the label of a step with `error`. Default "Error" (translate it).
 *
 * @slot - `baroni-step` elements, in order.
 *
 * @csspart list - The ordered list.
 */
export class BaroniStepper extends BaroniElement {
  static override properties = {
    current: { type: Number, reflect: true },
    orientation: { reflect: true },
    label: {},
    stepLabel: { attribute: 'step-label' },
    completedLabel: { attribute: 'completed-label' },
    errorLabel: { attribute: 'error-label' },
  };

  declare current: number;
  declare orientation: 'horizontal' | 'vertical';
  declare label: string;
  declare stepLabel: string;
  declare completedLabel: string;
  declare errorLabel: string;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
      }
      [part='list'] {
        display: flex;
        align-items: flex-start;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      :host([orientation='vertical']) [part='list'] {
        flex-direction: column;
        align-items: stretch;
      }
    `,
  ];

  constructor() {
    super();
    this.current = 1;
    this.orientation = 'horizontal';
    this.label = 'Progress';
    this.stepLabel = 'Step {n} of {total}';
    this.completedLabel = 'Completed';
    this.errorLabel = 'Error';
  }

  override updated(changed: PropertyValues<this>) {
    if (['current', 'orientation', 'stepLabel', 'completedLabel', 'errorLabel'].some((k) => changed.has(k as keyof BaroniStepper))) this.#sync();
  }

  /** The steps, in order. */
  get steps(): BaroniStep[] {
    return [...this.children].filter((c): c is BaroniStep => c instanceof BaroniStep);
  }

  #sync = () => {
    const steps = this.steps;
    const current = Math.floor(Number(this.current) || 0);
    steps.forEach((step, i) => {
      const n = i + 1;
      step.state = step.error ? 'error' : n < current ? 'complete' : n === current ? 'current' : 'upcoming';
      step._index = n;
      step._total = steps.length;
      step._stepLabel = this.stepLabel;
      step._completedLabel = this.completedLabel;
      step._errorLabel = this.errorLabel;
      step.toggleAttribute('data-orientation', false);
      if (this.orientation === 'vertical') step.setAttribute('data-orientation', 'vertical');
    });
  };

  #observer = new MutationObserver(() => this.#sync());

  override connectedCallback() {
    super.connectedCallback();
    // A step's error attribute changes its state.
    this.#observer.observe(this, { subtree: true, attributes: true, attributeFilter: ['error'] });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#observer.disconnect();
  }

  override render() {
    return html`<ol part="list" role="list" aria-label=${this.label}><slot @slotchange=${this.#sync}></slot></ol>`;
  }
}

defineElement('baroni-stepper', BaroniStepper);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-stepper': BaroniStepper;
  }
}
